# GitHub Summarizer API 文檔

## 端點
`POST /api/github-summarizer`

## 功能描述
此 API 端點提供 GitHub 倉庫的智能摘要功能，支持三種不同類型的摘要：概覽、技術和詳細摘要。

## 請求參數

### Headers
```
Content-Type: application/json
```

### Body 參數
| 參數名 | 類型 | 必填 | 描述 |
|--------|------|------|------|
| `apiKey` | string | ✅ | 有效的 API 金鑰 |
| `repositoryUrl` | string | ✅ | GitHub 倉庫的完整 URL |
| `useLangChain` | boolean | ❌ | 是否使用 LangChain AI 摘要，默認為 false |

### useLangChain 選項
- `false` - 使用傳統摘要方法（默認）
- `true` - 使用 LangChain AI 生成結構化摘要

## 請求示例

### 傳統摘要（默認）
```bash
curl -X POST http://localhost:3000/api/github-summarizer \
  -H "Content-Type: application/json" \
  -d '{
    "apiKey": "tvly-ksk6q06yezp",
    "repositoryUrl": "https://github.com/wellyisback/cursor-test",
    "useLangChain": false
  }'
```

### LangChain AI 摘要
```bash
curl -X POST http://localhost:3000/api/github-summarizer \
  -H "Content-Type: application/json" \
  -d '{
    "apiKey": "tvly-ksk6q06yezp",
    "repositoryUrl": "https://github.com/wellyisback/cursor-test",
    "useLangChain": true
  }'
```

## 響應格式

### 成功響應 (200)
```json
{
  "success": true,
  "data": {
    "repository": {
      "name": "next.js",
      "fullName": "vercel/next.js",
      "description": "The React Framework",
      "url": "https://github.com/vercel/next.js",
      "language": "JavaScript",
      "stars": 134983,
      "forks": 28765,
      "watchers": 134983,
      "openIssues": 1234,
      "createdAt": "2016-09-15T17:58:38Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "license": "MIT",
      "topics": ["react", "nextjs", "framework"]
    },
    "summary": {
      "type": "traditional",
      "content": "# cursor-test 倉庫摘要\n\n## 基本信息\n...",
      "generatedAt": "2024-01-15T10:30:00.000Z"
    },
    "langchain": {
      "summary": "This is a Next.js test project...",
      "coolFacts": [
        "Built with create-next-app",
        "Uses modern React framework",
        "Supports multiple package managers"
      ]
    },
    "apiKey": {
      "name": "my new live app",
      "usage": 6,
      "limit": 1000
    }
  }
}
```

### 錯誤響應

#### 缺少 API Key (400)
```json
{
  "error": "缺少 API 金鑰",
  "code": "MISSING_API_KEY"
}
```

#### 無效的 API Key (401)
```json
{
  "error": "API 金鑰不存在",
  "code": "INVALID_API_KEY"
}
```

#### API Key 使用限制 (401)
```json
{
  "error": "API 金鑰已達到月度使用限制",
  "code": "INVALID_API_KEY"
}
```

#### 缺少倉庫 URL (400)
```json
{
  "error": "缺少 GitHub 倉庫 URL",
  "code": "MISSING_REPOSITORY_URL"
}
```

#### 無效的倉庫 URL (400)
```json
{
  "error": "無效的 GitHub 倉庫 URL 格式",
  "code": "INVALID_REPOSITORY_URL"
}
```

#### 倉庫不存在 (404)
```json
{
  "error": "GitHub 倉庫不存在或無法訪問",
  "code": "REPOSITORY_NOT_FOUND"
}
```

#### GitHub API 錯誤 (500)
```json
{
  "error": "無法獲取 GitHub 倉庫信息",
  "code": "GITHUB_API_ERROR"
}
```

#### 內部服務器錯誤 (500)
```json
{
  "error": "內部服務器錯誤",
  "code": "INTERNAL_SERVER_ERROR"
}
```

## 功能特點

### 1. API Key 驗證
- 驗證 API Key 的有效性
- 檢查使用限制
- 自動更新使用次數和最後使用時間

### 2. GitHub 倉庫信息獲取
- 獲取倉庫基本信息和統計數據
- 自動獲取 README 文件內容
- 支持公開倉庫的訪問

### 3. 智能摘要生成
- **傳統摘要**: 基於規則的摘要生成，包含基本信息和項目描述
- **LangChain AI 摘要**: 使用 `withStructuredOutput` 和 Zod schema 生成結構化摘要，包含：
  - `summary`: 智能生成的項目摘要（120-250字）
  - `coolFacts`: 3-7個有趣的事實列表

### 4. 錯誤處理
- 完整的錯誤代碼和描述
- 友好的中文錯誤信息
- 詳細的日誌記錄

## 使用限制
- 每個 API Key 有月度使用限制
- 請求頻率受 GitHub API 限制影響
- 僅支持公開的 GitHub 倉庫

## 注意事項
- 確保使用有效的 API Key
- GitHub 倉庫 URL 必須是完整的 HTTPS 格式
- 大型倉庫的 README 文件可能會被截斷以保持響應速度
