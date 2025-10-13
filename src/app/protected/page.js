'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Notification from '@/components/Notification';
import { supabase } from '@/lib/supabase';

function ProtectedPageContent() {
  const [isValidating, setIsValidating] = useState(true);
  const [isValidApiKey, setIsValidApiKey] = useState(null);
  const [apiKeyData, setApiKeyData] = useState(null);
  const [notification, setNotification] = useState({
    message: '',
    isVisible: false,
    type: 'success'
  });
  const searchParams = useSearchParams();

  useEffect(() => {
    const validateApiKey = async () => {
      const apiKey = searchParams.get('apiKey');
      
      if (!apiKey) {
        setIsValidApiKey(false);
        setIsValidating(false);
        showNotification('請先輸入 API 金鑰', 'error');
        return;
      }

      try {
        // 使用 Supabase 驗證 API key
        const validationResult = await validateApiKeyWithSupabase(apiKey);
        
        setIsValidApiKey(validationResult.isValid);
        setApiKeyData(validationResult.apiKeyData);
        
        if (validationResult.isValid) {
          const apiKeyName = validationResult.apiKeyData?.name || 'API 金鑰';
          showNotification(`有效的 API 金鑰 (${apiKeyName})，/protected 頁面可以訪問`, 'success');
        } else {
          showNotification(validationResult.error || '無效的 API 金鑰', 'error');
        }
      } catch (error) {
        console.error('API key validation error:', error);
        setIsValidApiKey(false);
        showNotification('驗證過程中發生錯誤', 'error');
      } finally {
        setIsValidating(false);
      }
    };

    validateApiKey();
  }, [searchParams]);

  // 使用 Supabase 驗證 API key
  const validateApiKeyWithSupabase = async (apiKey) => {
    try {
      // 查詢 Supabase 中的 api_keys 表
      const { data, error } = await supabase
        .from('api_keys')
        .select('id, name, description, key, permissions, monthly_limit, usage, last_used')
        .eq('key', apiKey);

      if (error) {
        console.error('Supabase query error:', error);
        return { isValid: false, error: error.message };
      }

      if (!data || data.length === 0) {
        return { isValid: false, error: 'API 金鑰不存在' };
      }

      const apiKeyData = data[0];

      // 檢查使用限制
      if (apiKeyData.monthly_limit && apiKeyData.usage >= apiKeyData.monthly_limit) {
        return { 
          isValid: false, 
          error: 'API 金鑰已達到月度使用限制',
          apiKeyData: apiKeyData 
        };
      }

      // 更新最後使用時間和使用次數
      const { error: updateError } = await supabase
        .from('api_keys')
        .update({ 
          last_used: new Date().toISOString(),
          usage: apiKeyData.usage + 1
        })
        .eq('id', apiKeyData.id);

      if (updateError) {
        console.error('Failed to update API key usage:', updateError);
        // 即使更新失敗，API key 仍然是有效的
      }

      return { 
        isValid: true, 
        apiKeyData: apiKeyData 
      };

    } catch (error) {
      console.error('API key validation error:', error);
      return { 
        isValid: false, 
        error: '驗證過程中發生錯誤' 
      };
    }
  };

  const showNotification = (message, type) => {
    setNotification({
      message,
      isVisible: true,
      type
    });
  };

  const hideNotification = () => {
    setNotification(prev => ({
      ...prev,
      isVisible: false
    }));
  };

  if (isValidating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">正在驗證 API 金鑰...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Notification
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        type={notification.type}
      />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              {isValidApiKey ? (
                <div>
                  <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                    <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    歡迎來到受保護的頁面！
                  </h3>
                  <p className="text-gray-600 mb-4">
                    您的 API 金鑰已通過驗證，可以訪問此頁面的所有功能。
                  </p>
                  
                  {/* API 金鑰詳細信息 */}
                  {apiKeyData && (
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
                      <h4 className="text-sm font-medium text-blue-900 mb-2">API 金鑰信息</h4>
                      <div className="text-sm text-blue-800 space-y-1">
                        <p><strong>名稱：</strong>{apiKeyData.name}</p>
                        {apiKeyData.description && (
                          <p><strong>描述：</strong>{apiKeyData.description}</p>
                        )}
                        <p><strong>使用次數：</strong>{apiKeyData.usage} / {apiKeyData.monthly_limit || '無限制'}</p>
                        {apiKeyData.last_used && (
                          <p><strong>最後使用：</strong>{new Date(apiKeyData.last_used).toLocaleString('zh-TW')}</p>
                        )}
                        {apiKeyData.permissions && apiKeyData.permissions.length > 0 && (
                          <p><strong>權限：</strong>{apiKeyData.permissions.join(', ')}</p>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <p className="text-sm text-green-800">
                      ✅ API 金鑰驗證成功<br/>
                      ✅ 已獲得訪問權限<br/>
                      ✅ 可以開始使用 API Playground
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                    <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    訪問被拒絕
                  </h3>
                  <p className="text-gray-600 mb-4">
                    您的 API 金鑰無效，無法訪問此頁面。
                  </p>
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <p className="text-sm text-red-800">
                      ❌ API 金鑰驗證失敗<br/>
                      ❌ 訪問權限被拒絕<br/>
                      ❌ 請檢查您的 API 金鑰
                    </p>
                  </div>
                  <div className="mt-4">
                    <a
                      href="/playground"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                    >
                      重新輸入 API 金鑰
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProtectedPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">正在載入頁面...</p>
        </div>
      </div>
    }>
      <ProtectedPageContent />
    </Suspense>
  );
}
