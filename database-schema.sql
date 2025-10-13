-- Supabase 資料庫架構設定
-- 在 Supabase SQL 編輯器中執行以下 SQL 來創建 API 金鑰表

-- 創建 api_keys 表
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  key VARCHAR(255) UNIQUE NOT NULL,
  permissions TEXT[] DEFAULT '{}',
  monthly_limit INTEGER DEFAULT 1000,
  usage INTEGER DEFAULT 0,
  last_used TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 創建索引以提高查詢效能
CREATE INDEX IF NOT EXISTS idx_api_keys_name ON api_keys(name);
CREATE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(key);
CREATE INDEX IF NOT EXISTS idx_api_keys_created_at ON api_keys(created_at);

-- 創建更新 updated_at 的觸發器函數
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 創建觸發器
CREATE TRIGGER update_api_keys_updated_at 
    BEFORE UPDATE ON api_keys 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 啟用 Row Level Security (RLS)
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- 創建 RLS 政策（根據您的需求調整）
-- 這裡假設您想要所有用戶都能讀取和修改 API 金鑰
-- 在生產環境中，您可能需要更嚴格的政策

-- 允許所有用戶讀取 API 金鑰
CREATE POLICY "Allow all users to read api_keys" ON api_keys
    FOR SELECT USING (true);

-- 允許所有用戶插入 API 金鑰
CREATE POLICY "Allow all users to insert api_keys" ON api_keys
    FOR INSERT WITH CHECK (true);

-- 允許所有用戶更新 API 金鑰
CREATE POLICY "Allow all users to update api_keys" ON api_keys
    FOR UPDATE USING (true);

-- 允許所有用戶刪除 API 金鑰
CREATE POLICY "Allow all users to delete api_keys" ON api_keys
    FOR DELETE USING (true);

