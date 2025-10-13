import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// API Key 驗證函數
async function validateApiKey(apiKey) {
  try {
    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .select('id, name, description, key, permissions, monthly_limit, usage, last_used')
      .eq('key', apiKey)

    if (error) {
      console.error('Supabase query error:', error)
      return { isValid: false, error: error.message }
    }

    if (!data || data.length === 0) {
      return { isValid: false, error: 'API 金鑰不存在' }
    }

    const apiKeyData = data[0]

    // 檢查使用限制
    if (apiKeyData.monthly_limit && apiKeyData.usage >= apiKeyData.monthly_limit) {
      return { 
        isValid: false, 
        error: 'API 金鑰已達到月度使用限制',
        apiKeyData: apiKeyData 
      }
    }

    // 更新最後使用時間和使用次數
    const { error: updateError } = await supabaseAdmin
      .from('api_keys')
      .update({ 
        last_used: new Date().toISOString(),
        usage: apiKeyData.usage + 1
      })
      .eq('id', apiKeyData.id)

    if (updateError) {
      console.error('Failed to update API key usage:', updateError)
      // 即使更新失敗，API key 仍然是有效的
    }

    return { 
      isValid: true, 
      apiKeyData: apiKeyData 
    }

  } catch (error) {
    console.error('API key validation error:', error)
    return { 
      isValid: false, 
      error: '驗證過程中發生錯誤' 
    }
  }
}

// POST - GitHub 倉庫摘要
export async function POST(request) {
  try {
    const body = await request.json()
    const { apiKey, repositoryUrl, useLangChain = false } = body

    // 驗證 API Key
    if (!apiKey) {
      return NextResponse.json({ 
        error: '缺少 API 金鑰',
        code: 'MISSING_API_KEY' 
      }, { status: 400 })
    }

    const validationResult = await validateApiKey(apiKey)
    if (!validationResult.isValid) {
      return NextResponse.json({ 
        error: validationResult.error,
        code: 'INVALID_API_KEY' 
      }, { status: 401 })
    }

    // 驗證 GitHub 倉庫 URL
    if (!repositoryUrl) {
      return NextResponse.json({ 
        error: '缺少 GitHub 倉庫 URL',
        code: 'MISSING_REPOSITORY_URL' 
      }, { status: 400 })
    }

    // 驗證 URL 格式
    const githubUrlPattern = /^https:\/\/github\.com\/[^\/]+\/[^\/]+/
    if (!githubUrlPattern.test(repositoryUrl)) {
      return NextResponse.json({ 
        error: '無效的 GitHub 倉庫 URL 格式',
        code: 'INVALID_REPOSITORY_URL' 
      }, { status: 400 })
    }

    // 提取倉庫信息
    const urlParts = repositoryUrl.replace('https://github.com/', '').split('/')
    const owner = urlParts[0]
    const repo = urlParts[1]

    // 獲取 GitHub 倉庫信息
    const githubResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}`)
    
    if (!githubResponse.ok) {
      if (githubResponse.status === 404) {
        return NextResponse.json({ 
          error: 'GitHub 倉庫不存在或無法訪問',
          code: 'REPOSITORY_NOT_FOUND' 
        }, { status: 404 })
      }
      return NextResponse.json({ 
        error: '無法獲取 GitHub 倉庫信息',
        code: 'GITHUB_API_ERROR' 
      }, { status: 500 })
    }

    const repoData = await githubResponse.json()

    // 獲取 README 文件
    let readmeContent = ''
    try {
      const readmeResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`)
      if (readmeResponse.ok) {
        const readmeData = await readmeResponse.json()
        const readmeText = Buffer.from(readmeData.content, 'base64').toString('utf-8')
        readmeContent = readmeText
      }
    } catch (error) {
      console.log('無法獲取 README 文件:', error.message)
    }

    // 生成摘要
    let summary = ''
    let langchainResult = null

    if (useLangChain && readmeContent) {
      try {
        // 動態導入 LangChain 模塊
        const { ChatOpenAI } = await import('@langchain/openai')
        const { summarizeReadme } = await import('@/lib/githubReadmeSummarizerChain')
        
        // 使用 LangChain 生成結構化摘要
        const llm = new ChatOpenAI({
          model: 'gpt-4o-mini',
          apiKey: process.env.OPENAI_API_KEY,
          temperature: 0.3
        })

        langchainResult = await summarizeReadme(llm, readmeContent)
        summary = `# AI 生成的倉庫摘要\n\n## 摘要\n${langchainResult.summary}\n\n## 有趣的事實\n${langchainResult.coolFacts.map(fact => `- ${fact}`).join('\n')}`
      } catch (error) {
        console.error('LangChain 處理失敗:', error)
        // 如果 LangChain 失敗，回退到傳統摘要
        summary = generateOverviewSummary(repoData, readmeContent)
      }
    } else {
      // 使用傳統摘要方法
      summary = generateOverviewSummary(repoData, readmeContent)
    }

    return NextResponse.json({
      success: true,
      data: {
        repository: {
          name: repoData.name,
          fullName: repoData.full_name,
          description: repoData.description,
          url: repoData.html_url,
          language: repoData.language,
          stars: repoData.stargazers_count,
          forks: repoData.forks_count,
          watchers: repoData.watchers_count,
          openIssues: repoData.open_issues_count,
          createdAt: repoData.created_at,
          updatedAt: repoData.updated_at,
          license: repoData.license?.name,
          topics: repoData.topics || []
        },
        summary: {
          type: useLangChain ? 'langchain' : 'traditional',
          content: summary,
          generatedAt: new Date().toISOString()
        },
        langchain: langchainResult ? {
          summary: langchainResult.summary,
          coolFacts: langchainResult.coolFacts
        } : null,
        apiKey: {
          name: validationResult.apiKeyData.name,
          usage: validationResult.apiKeyData.usage + 1,
          limit: validationResult.apiKeyData.monthly_limit
        }
      }
    })

  } catch (error) {
    console.error('GitHub summarizer error:', error)
    return NextResponse.json({ 
      error: '內部服務器錯誤',
      code: 'INTERNAL_SERVER_ERROR' 
    }, { status: 500 })
  }
}

// 生成概覽摘要
function generateOverviewSummary(repoData, readmeContent) {
  const summary = `
# ${repoData.name} 倉庫摘要

## 基本信息
- **倉庫名稱**: ${repoData.full_name}
- **描述**: ${repoData.description || '無描述'}
- **主要語言**: ${repoData.language || '未知'}
- **星標數**: ${repoData.stargazers_count}
- **分支數**: ${repoData.forks_count}
- **關注者**: ${repoData.watchers_count}
- **開放問題**: ${repoData.open_issues_count}

## 倉庫狀態
- **創建時間**: ${new Date(repoData.created_at).toLocaleDateString('zh-TW')}
- **最後更新**: ${new Date(repoData.updated_at).toLocaleDateString('zh-TW')}
- **許可證**: ${repoData.license?.name || '無許可證'}

## 主題標籤
${repoData.topics && repoData.topics.length > 0 ? repoData.topics.map(topic => `- ${topic}`).join('\n') : '- 無主題標籤'}

## 項目描述
${repoData.description || '此倉庫沒有提供描述信息。'}

${readmeContent ? `## README 預覽
\`\`\`
${readmeContent.substring(0, 500)}${readmeContent.length > 500 ? '...' : ''}
\`\`\`` : ''}
  `.trim()

  return summary
}

// 生成技術摘要
function generateTechnicalSummary(repoData, readmeContent) {
  const summary = `
# ${repoData.name} 技術摘要

## 技術棧
- **主要語言**: ${repoData.language || '未知'}
- **許可證**: ${repoData.license?.name || '無許可證'}

## 開發統計
- **總提交數**: 無法獲取（需要額外 API 調用）
- **貢獻者數**: 無法獲取（需要額外 API 調用）
- **分支數**: ${repoData.forks_count}
- **開放問題**: ${repoData.open_issues_count}

## 項目活躍度
- **創建時間**: ${new Date(repoData.created_at).toLocaleDateString('zh-TW')}
- **最後更新**: ${new Date(repoData.updated_at).toLocaleDateString('zh-TW')}
- **更新頻率**: ${getUpdateFrequency(repoData.created_at, repoData.updated_at)}

## 技術特徵
${repoData.topics && repoData.topics.length > 0 ? 
  `- 技術標籤: ${repoData.topics.join(', ')}` : 
  '- 無技術標籤'}

${readmeContent ? `## 技術文檔
\`\`\`
${extractTechnicalContent(readmeContent)}
\`\`\`` : ''}
  `.trim()

  return summary
}

// 生成詳細摘要
function generateDetailedSummary(repoData, readmeContent) {
  const summary = `
# ${repoData.name} 詳細摘要

## 完整項目信息
- **倉庫名稱**: ${repoData.full_name}
- **完整描述**: ${repoData.description || '此倉庫沒有提供描述信息'}
- **主要語言**: ${repoData.language || '未知'}
- **許可證**: ${repoData.license?.name || '無許可證'}

## 統計數據
- **星標數**: ${repoData.stargazers_count}
- **分支數**: ${repoData.forks_count}
- **關注者**: ${repoData.watchers_count}
- **開放問題**: ${repoData.open_issues_count}

## 時間線
- **創建時間**: ${new Date(repoData.created_at).toLocaleString('zh-TW')}
- **最後更新**: ${new Date(repoData.updated_at).toLocaleString('zh-TW')}
- **項目年齡**: ${getProjectAge(repoData.created_at)}
- **更新頻率**: ${getUpdateFrequency(repoData.created_at, repoData.updated_at)}

## 主題和標籤
${repoData.topics && repoData.topics.length > 0 ? 
  repoData.topics.map(topic => `- ${topic}`).join('\n') : 
  '- 無主題標籤'}

## 項目分析
- **受歡迎程度**: ${getPopularityLevel(repoData.stargazers_count)}
- **活躍程度**: ${getActivityLevel(repoData.updated_at)}
- **社區參與度**: ${getCommunityLevel(repoData.forks_count, repoData.open_issues_count)}

${readmeContent ? `## 完整 README
\`\`\`
${readmeContent}
\`\`\`` : ''}
  `.trim()

  return summary
}

// 輔助函數
function getUpdateFrequency(createdAt, updatedAt) {
  const created = new Date(createdAt)
  const updated = new Date(updatedAt)
  const daysDiff = Math.floor((updated - created) / (1000 * 60 * 60 * 24))
  
  if (daysDiff < 7) return '非常活躍'
  if (daysDiff < 30) return '活躍'
  if (daysDiff < 90) return '中等活躍'
  if (daysDiff < 365) return '低活躍'
  return '不活躍'
}

function getProjectAge(createdAt) {
  const created = new Date(createdAt)
  const now = new Date()
  const years = Math.floor((now - created) / (1000 * 60 * 60 * 24 * 365))
  const months = Math.floor(((now - created) % (1000 * 60 * 60 * 24 * 365)) / (1000 * 60 * 60 * 24 * 30))
  
  if (years > 0) return `${years} 年 ${months} 個月`
  return `${months} 個月`
}

function getPopularityLevel(stars) {
  if (stars >= 10000) return '非常受歡迎'
  if (stars >= 1000) return '受歡迎'
  if (stars >= 100) return '中等受歡迎'
  if (stars >= 10) return '小眾'
  return '新興'
}

function getActivityLevel(updatedAt) {
  const updated = new Date(updatedAt)
  const now = new Date()
  const daysDiff = Math.floor((now - updated) / (1000 * 60 * 60 * 24))
  
  if (daysDiff <= 7) return '非常活躍'
  if (daysDiff <= 30) return '活躍'
  if (daysDiff <= 90) return '中等活躍'
  return '不活躍'
}

function getCommunityLevel(forks, issues) {
  const total = forks + issues
  if (total >= 100) return '高參與度'
  if (total >= 20) return '中等參與度'
  if (total >= 5) return '低參與度'
  return '無參與度'
}

function extractTechnicalContent(readme) {
  // 提取 README 中的技術相關內容
  const lines = readme.split('\n')
  const technicalLines = lines.filter(line => 
    line.includes('##') || 
    line.includes('###') || 
    line.includes('```') ||
    line.includes('安裝') ||
    line.includes('使用') ||
    line.includes('API') ||
    line.includes('配置')
  )
  
  return technicalLines.slice(0, 20).join('\n')
}
