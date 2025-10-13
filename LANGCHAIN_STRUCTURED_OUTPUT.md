# LangChain withStructuredOutput 使用指南

## 🎯 什麼是 withStructuredOutput？

`withStructuredOutput` 是 LangChain-JS 提供的一個強大功能，它允許您將 LLM 的輸出綁定到特定的結構化格式，使用 Zod schema 來確保輸出的類型和格式正確。

## 🔧 實現方式

### 1. 定義 Zod Schema

```javascript
import { z } from 'zod'

const GithubSummarySchema = z.object({
  summary: z.string().describe('A concise but complete summary of the GitHub repository (120-250 words)'),
  coolFacts: z.array(z.string()).describe('3-7 short, specific interesting facts about the repository (no trailing punctuation)')
})
```

### 2. 綁定到模型

```javascript
import { ChatOpenAI } from '@langchain/openai'

const llm = new ChatOpenAI({
  model: 'gpt-4o-mini',
  apiKey: process.env.OPENAI_API_KEY,
  temperature: 0.3
})

// 使用 withStructuredOutput 綁定 schema
const structuredLlm = llm.withStructuredOutput(GithubSummarySchema)
```

### 3. 創建 Chain

```javascript
import { ChatPromptTemplate } from '@langchain/core/prompts'

const prompt = ChatPromptTemplate.fromMessages([
  ['system', 'You are an expert technical writer...'],
  ['human', 'Task: summary this github repository from this readme file content.\n\nREADME content:\n{readmeContent}']
])

// 簡潔的 chain：prompt → structured llm
const chain = prompt.pipe(structuredLlm)
```

## ✅ 優勢對比

### 傳統方式（使用 JsonOutputParser）
```javascript
// 需要手動處理 JSON 解析
const parser = new JsonOutputParser()
const chain = prompt.pipe(llm).pipe(parser)

// 可能出現解析錯誤
try {
  const result = await chain.invoke({ readmeContent })
} catch (error) {
  // 需要處理 JSON 解析錯誤
}
```

### 使用 withStructuredOutput
```javascript
// 自動處理結構化輸出
const structuredLlm = llm.withStructuredOutput(GithubSummarySchema)
const chain = prompt.pipe(structuredLlm)

// 自動驗證和類型安全
const result = await chain.invoke({ readmeContent })
// result 自動符合 GithubSummarySchema 的類型
```

## 🎨 實際使用示例

### API 端點中的使用

```javascript
// 在 GitHub Summarizer API 中
if (useLangChain && readmeContent) {
  try {
    const { ChatOpenAI } = await import('@langchain/openai')
    const { summarizeReadme } = await import('@/lib/githubReadmeSummarizerChain')
    
    const llm = new ChatOpenAI({
      model: 'gpt-4o-mini',
      apiKey: process.env.OPENAI_API_KEY,
      temperature: 0.3
    })

    // 直接獲取結構化結果
    const langchainResult = await summarizeReadme(llm, readmeContent)
    
    // langchainResult 自動符合 { summary: string, coolFacts: string[] } 格式
    summary = `# AI 生成的倉庫摘要\n\n## 摘要\n${langchainResult.summary}\n\n## 有趣的事實\n${langchainResult.coolFacts.map(fact => `- ${fact}`).join('\n')}`
  } catch (error) {
    console.error('LangChain 處理失敗:', error)
    // 回退到傳統摘要
  }
}
```

## 🚀 主要優勢

1. **類型安全**: 使用 TypeScript 和 Zod 確保輸出格式
2. **自動驗證**: LangChain 自動驗證輸出是否符合 schema
3. **更好的錯誤處理**: 明確的錯誤信息，而不是 JSON 解析錯誤
4. **開發體驗**: IDE 提供完整的類型提示和自動完成
5. **代碼簡潔**: 不需要手動處理 JSON 解析和驗證
6. **可靠性**: 減少因格式錯誤導致的問題

## 📊 性能對比

| 特性 | 傳統方式 | withStructuredOutput |
|------|----------|---------------------|
| 類型安全 | ❌ | ✅ |
| 自動驗證 | ❌ | ✅ |
| 錯誤處理 | 手動 | 自動 |
| 代碼複雜度 | 高 | 低 |
| 開發體驗 | 一般 | 優秀 |
| 可靠性 | 中等 | 高 |

## 🎯 總結

`withStructuredOutput` 是 LangChain-JS 中處理結構化輸出的最佳實踐，它提供了類型安全、自動驗證和更好的開發體驗。在我們的 GitHub Summarizer API 中，它確保了 AI 生成的摘要始終符合預期的格式，提供了更可靠的服務。
