# Supabase 環境變數設置指南

## 問題說明
目前遇到 "supabaseKey is required" 錯誤，這是因為缺少必要的 Supabase 環境變數。

## 解決步驟

### 1. 創建 .env.local 檔案
在專案根目錄 (`mandy/`) 創建 `.env.local` 檔案：

```bash
# 在 mandy/ 目錄下執行
touch .env.local
```

### 2. 添加環境變數
在 `.env.local` 檔案中添加以下內容：

```env
# Supabase 專案 URL
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

# Supabase 匿名金鑰 (公開)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Supabase 服務角色金鑰 (私有，用於服務端操作)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 3. 如何獲取這些值

1. **前往 Supabase Dashboard**
   - 訪問 https://supabase.com/dashboard
   - 登入您的帳戶

2. **選擇您的專案**
   - 點擊您要使用的專案

3. **獲取 API 金鑰**
   - 前往 **Settings** > **API**
   - 複製以下值：
     - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
     - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`

### 4. 重要注意事項

⚠️ **安全警告**：
- `SUPABASE_SERVICE_ROLE_KEY` 具有完整權限，請妥善保管
- 不要將此金鑰提交到版本控制系統
- `.env.local` 檔案應該在 `.gitignore` 中

### 5. 重啟開發服務器

設置完環境變數後，重啟 Next.js 開發服務器：

```bash
# 停止當前服務器 (Ctrl+C)
# 然後重新啟動
npm run dev
```

### 6. 測試設置

設置完成後，您可以：
1. 前往 `/playground` 頁面
2. 輸入測試用的 API 金鑰
3. 檢查是否能正常驗證

## 測試用的 API 金鑰

在 Supabase SQL 編輯器中執行 `test-api-keys.sql` 中的 SQL 來插入測試資料：

```sql
INSERT INTO api_keys (name, description, key, permissions, monthly_limit, usage) VALUES
('測試 API 金鑰 1', '用於測試 API Playground 功能', 'test-api-key-12345', ARRAY['read', 'write'], 1000, 0);
```

然後使用 `test-api-key-12345` 進行測試。
