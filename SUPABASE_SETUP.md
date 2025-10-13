# Supabase 整合設定指南

## 1. 環境變數設定

在您的專案根目錄創建 `.env.local` 檔案，並添加以下環境變數：

```bash
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## 2. 獲取 Supabase 憑證

1. 前往 [Supabase Dashboard](https://supabase.com/dashboard)
2. 選擇您的專案
3. 前往 Settings > API
4. 複製以下值：
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role secret → `SUPABASE_SERVICE_ROLE_KEY`

## 3. 資料庫設定

1. 在 Supabase Dashboard 中前往 SQL Editor
2. 執行 `database-schema.sql` 檔案中的 SQL 腳本
3. 這將創建 `api_keys` 表和相關的索引、觸發器

## 4. 功能說明

### API 路由
- `GET /api/api-keys` - 獲取所有 API 金鑰
- `POST /api/api-keys` - 創建新的 API 金鑰
- `GET /api/api-keys/[id]` - 獲取特定 API 金鑰
- `PUT /api/api-keys/[id]` - 更新 API 金鑰
- `DELETE /api/api-keys/[id]` - 刪除 API 金鑰

### 資料庫欄位
- `id` - UUID 主鍵
- `name` - API 金鑰名稱
- `description` - 描述
- `key` - 實際的 API 金鑰
- `permissions` - 權限陣列
- `monthly_limit` - 每月使用限制
- `usage` - 當前使用量
- `last_used` - 最後使用時間
- `created_at` - 創建時間
- `updated_at` - 更新時間

## 5. 安全考量

- 使用 Row Level Security (RLS) 保護資料
- API 金鑰在資料庫中加密儲存
- 服務端使用 service_role 金鑰進行資料庫操作
- 客戶端使用 anon 金鑰進行認證

## 6. 部署注意事項

- 確保環境變數在生產環境中正確設定
- 檢查 RLS 政策是否符合您的安全需求
- 考慮添加 API 金鑰使用量追蹤功能
- 建議定期輪換 API 金鑰

