# API Keys 管理 - cURL 使用指南

## 🚀 API 端點概覽

- **基礎 URL**: `http://localhost:3000/api/api-keys`
- **支援的 HTTP 方法**: GET, POST, PUT, DELETE

## 📝 1. 新增 API Key (POST)

### 基本語法
```bash
curl -X POST http://localhost:3000/api/api-keys \
  -H "Content-Type: application/json" \
  -d '{
    "name": "API Key 名稱",
    "description": "API Key 描述",
    "permissions": ["read", "write"],
    "monthly_limit": 1000
  }'
```

### 完整範例
```bash
curl -X POST http://localhost:3000/api/api-keys \
  -H "Content-Type: application/json" \
  -d '{
    "name": "測試 API 金鑰",
    "description": "用於測試的 API 金鑰",
    "permissions": ["read", "write"],
    "monthly_limit": 1000
  }'
```

### 簡化版本（只提供必要欄位）
```bash
curl -X POST http://localhost:3000/api/api-keys \
  -H "Content-Type: application/json" \
  -d '{
    "name": "簡化 API 金鑰"
  }'
```

### 預期回應
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "測試 API 金鑰",
  "description": "用於測試的 API 金鑰",
  "key": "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",
  "permissions": ["read", "write"],
  "monthly_limit": 1000,
  "usage": 0,
  "last_used": null,
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

## 📋 2. 獲取所有 API Keys (GET)

```bash
curl -X GET http://localhost:3000/api/api-keys
```

### 預期回應
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "測試 API 金鑰",
    "description": "用於測試的 API 金鑰",
    "key": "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",
    "permissions": ["read", "write"],
    "monthly_limit": 1000,
    "usage": 0,
    "last_used": null,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
]
```

## 🔍 3. 獲取特定 API Key (GET)

```bash
curl -X GET http://localhost:3000/api/api-keys/{id}
```

### 範例
```bash
curl -X GET http://localhost:3000/api/api-keys/123e4567-e89b-12d3-a456-426614174000
```

## ✏️ 4. 更新 API Key (PUT)

```bash
curl -X PUT http://localhost:3000/api/api-keys/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "更新後的 API 金鑰名稱",
    "description": "更新後的描述",
    "permissions": ["read"],
    "monthly_limit": 2000
  }'
```

### 範例
```bash
curl -X PUT http://localhost:3000/api/api-keys/123e4567-e89b-12d3-a456-426614174000 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "更新後的測試 API 金鑰",
    "monthly_limit": 2000
  }'
```

## 🗑️ 5. 刪除 API Key (DELETE)

```bash
curl -X DELETE http://localhost:3000/api/api-keys/{id}
```

### 範例
```bash
curl -X DELETE http://localhost:3000/api/api-keys/123e4567-e89b-12d3-a456-426614174000
```

### 預期回應
```json
{
  "message": "API key deleted successfully"
}
```

## 🛠️ 實用技巧

### 1. 美化 JSON 輸出
```bash
curl -X GET http://localhost:3000/api/api-keys | jq
```

### 2. 保存回應到檔案
```bash
curl -X POST http://localhost:3000/api/api-keys \
  -H "Content-Type: application/json" \
  -d '{"name": "測試 API 金鑰"}' \
  -o response.json
```

### 3. 顯示詳細的 HTTP 狀態
```bash
curl -X POST http://localhost:3000/api/api-keys \
  -H "Content-Type: application/json" \
  -d '{"name": "測試 API 金鑰"}' \
  -v
```

### 4. 使用變數
```bash
API_KEY_ID="123e4567-e89b-12d3-a456-426614174000"
curl -X GET http://localhost:3000/api/api-keys/$API_KEY_ID
```

## 📊 欄位說明

| 欄位 | 類型 | 必填 | 說明 |
|------|------|------|------|
| `name` | string | ✅ | API 金鑰名稱 |
| `description` | string | ❌ | API 金鑰描述 |
| `permissions` | array | ❌ | 權限列表 (預設: []) |
| `monthly_limit` | number | ❌ | 月度使用限制 (預設: 1000) |

### 權限選項
- `read`: 讀取權限
- `write`: 寫入權限
- `admin`: 管理員權限

## ⚠️ 注意事項

1. **API Key 格式**: 系統會自動生成 `tvly-` 前綴的隨機金鑰
2. **唯一性**: API Key 在資料庫中必須唯一
3. **權限**: 目前所有操作都需要 Supabase admin 權限
4. **環境變數**: 確保已正確設置 Supabase 環境變數

## 🧪 測試腳本

創建一個測試腳本 `test-api.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api/api-keys"

echo "1. 創建新的 API Key..."
RESPONSE=$(curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "name": "cURL 測試 API 金鑰",
    "description": "透過 cURL 創建的測試金鑰",
    "permissions": ["read", "write"],
    "monthly_limit": 500
  }')

echo $RESPONSE | jq

# 提取 ID
API_KEY_ID=$(echo $RESPONSE | jq -r '.id')
echo "創建的 API Key ID: $API_KEY_ID"

echo -e "\n2. 獲取所有 API Keys..."
curl -s -X GET $BASE_URL | jq

echo -e "\n3. 獲取特定 API Key..."
curl -s -X GET $BASE_URL/$API_KEY_ID | jq

echo -e "\n4. 更新 API Key..."
curl -s -X PUT $BASE_URL/$API_KEY_ID \
  -H "Content-Type: application/json" \
  -d '{
    "name": "更新後的 cURL 測試 API 金鑰",
    "monthly_limit": 1000
  }' | jq

echo -e "\n5. 刪除 API Key..."
curl -s -X DELETE $BASE_URL/$API_KEY_ID | jq
```

執行測試：
```bash
chmod +x test-api.sh
./test-api.sh
```
