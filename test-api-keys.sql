-- 插入測試用的 API 金鑰
-- 在 Supabase SQL 編輯器中執行以下 SQL

INSERT INTO api_keys (name, description, key, permissions, monthly_limit, usage) VALUES
('測試 API 金鑰 1', '用於測試 API Playground 功能', 'test-api-key-12345', ARRAY['read', 'write'], 1000, 0),
('測試 API 金鑰 2', '另一個測試用的 API 金鑰', 'demo-api-key-67890', ARRAY['read'], 500, 0),
('管理員 API 金鑰', '具有完整權限的管理員金鑰', 'admin-api-key-99999', ARRAY['read', 'write', 'admin'], 10000, 0);

-- 查詢插入的 API 金鑰
SELECT id, name, description, key, permissions, monthly_limit, usage, created_at 
FROM api_keys 
ORDER BY created_at DESC;
