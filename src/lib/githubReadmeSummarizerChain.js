import { ChatPromptTemplate } from '@langchain/core/prompts'
import { z } from 'zod'

// 定義輸出結構的 schema
const GithubSummarySchema = z.object({
  summary: z.string().describe('A concise but complete summary of the GitHub repository (120-250 words)'),
  coolFacts: z.array(z.string()).describe('3-7 short, specific interesting facts about the repository (no trailing punctuation)')
})

// 建立一個可重用的 Chain：
// 輸入：readmeContent (string)
// 輸出：{ summary: string, coolFacts: string[] }
export function createGithubReadmeSummarizerChain(llm) {
  const prompt = ChatPromptTemplate.fromMessages([
    [
      'system',
      [
        'You are an expert technical writer who summarizes GitHub repositories from README content.',
        'Analyze the README content and provide:',
        '1. A comprehensive summary of what the repository does',
        '2. Interesting facts about the technology, features, or project details'
      ].join('\n')
    ],
    [
      'human',
      [
        'Task: summary this github repository from this readme file content.',
        '',
        'README content:',
        '{readmeContent}'
      ].join('\n')
    ]
  ])

  // 使用 withStructuredOutput 綁定模型
  const structuredLlm = llm.withStructuredOutput(GithubSummarySchema)

  // prompt → structured llm
  return prompt.pipe(structuredLlm)
}

// 便捷方法：直接呼叫並取得結果
export async function summarizeReadme(llm, readmeContent) {
  const chain = createGithubReadmeSummarizerChain(llm)
  return chain.invoke({ readmeContent })
}


