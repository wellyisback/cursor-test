#!/usr/bin/env node

// GitHub Summarizer API 美化測試腳本
const API_BASE_URL = 'http://localhost:3000'
const API_KEY = 'tvly-ksk6q06yezp'
const REPO_URL = 'https://github.com/wellyisback/cursor-test'

async function beautifyResponse(data) {
  if (data.success) {
    const repo = data.data.repository
    const summary = data.data.summary
    const apiKey = data.data.apiKey
    
    console.log('✅ 請求成功！')
    console.log('='.repeat(50))
    console.log(`📦 倉庫名稱: ${repo.name}`)
    console.log(`📝 描述: ${repo.description}`)
    console.log(`💻 語言: ${repo.language}`)
    console.log(`⭐ 星標數: ${repo.stars}`)
    console.log(`🍴 分支數: ${repo.forks}`)
    console.log(`📅 創建時間: ${new Date(repo.createdAt).toLocaleDateString('zh-TW')}`)
    console.log(`🔄 最後更新: ${new Date(repo.updatedAt).toLocaleDateString('zh-TW')}`)
    console.log('')
    
    console.log('📄 摘要信息:')
    console.log(`   類型: ${summary.type}`)
    console.log(`   長度: ${summary.content.length} 字符`)
    console.log('')
    
    if (data.data.langchain) {
      const langchain = data.data.langchain
      console.log('🤖 AI 摘要:')
      console.log(`   ${langchain.summary}`)
      console.log('')
      console.log('✨ 有趣的事實:')
      langchain.coolFacts.forEach((fact, index) => {
        console.log(`   ${index + 1}. ${fact}`)
      })
      console.log('')
    }
    
    console.log('🔑 API Key 信息:')
    console.log(`   名稱: ${apiKey.name}`)
    console.log(`   使用次數: ${apiKey.usage}`)
    console.log(`   限制: ${apiKey.limit}`)
    
  } else {
    console.log('❌ 請求失敗:')
    console.log(`   錯誤: ${data.error || '未知錯誤'}`)
    console.log(`   代碼: ${data.code || 'N/A'}`)
  }
}

async function testAPI() {
  console.log('🚀 GitHub Summarizer API 測試')
  console.log('='.repeat(50))
  
  try {
    // 測試 LangChain 摘要
    console.log('📋 測試: LangChain AI 摘要')
    console.log('-'.repeat(30))
    
    const response = await fetch(`${API_BASE_URL}/api/github-summarizer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apiKey: API_KEY,
        repositoryUrl: REPO_URL,
        useLangChain: true
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      await beautifyResponse(data)
    } else {
      console.log(`❌ HTTP 錯誤: ${response.status}`)
      const text = await response.text()
      console.log(text)
    }
    
  } catch (error) {
    console.log(`❌ 請求失敗: ${error.message}`)
  }
}

testAPI()
