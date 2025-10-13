'use client';

import { useState, useEffect } from 'react';
import Notification from '@/components/Notification';
import Sidebar from '@/components/Sidebar';
import { useSidebar } from '@/contexts/SidebarContext';

export default function Dashboard() {
  const [apiKeys, setApiKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [visibleKeys, setVisibleKeys] = useState(new Set());
  const [notification, setNotification] = useState({ isVisible: false, message: '', type: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [],
    limitUsage: true,
    monthlyLimit: 1000
  });
  const { isSidebarCollapsed } = useSidebar();

  // 從 API 獲取數據
  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      const response = await fetch('/api/api-keys');
      if (response.ok) {
        const data = await response.json();
        setApiKeys(data);
      } else {
        console.error('Failed to fetch API keys');
      }
    } catch (error) {
      console.error('Error fetching API keys:', error);
    }
  };

  const handleCreateKey = () => {
    setEditingKey(null);
    setFormData({ 
      name: '', 
      description: '', 
      permissions: [],
      limitUsage: true,
      monthlyLimit: 1000
    });
    setIsModalOpen(true);
  };

  const handleEditKey = (key) => {
    setEditingKey(key);
    setFormData({
      name: key.name,
      description: key.description,
      permissions: key.permissions,
      limitUsage: true,
      monthlyLimit: key.monthlyLimit || 1000
    });
    setIsModalOpen(true);
  };

  const handleDeleteKey = async (id) => {
    if (confirm('Are you sure you want to delete this API key?')) {
      try {
        const response = await fetch(`/api/api-keys/${id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          setApiKeys(apiKeys.filter(key => key.id !== id));
          setNotification({
            isVisible: true,
            message: 'API Key deleted successfully',
            type: 'warning'
          });
        } else {
          console.error('Failed to delete API key');
          setNotification({
            isVisible: true,
            message: 'Failed to delete API key',
            type: 'error'
          });
        }
      } catch (error) {
        console.error('Error deleting API key:', error);
        setNotification({
          isVisible: true,
          message: 'Error deleting API key',
          type: 'error'
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingKey) {
        // 更新現有金鑰
        const response = await fetch(`/api/api-keys/${editingKey.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions,
            monthly_limit: formData.monthlyLimit,
          }),
        });

        if (response.ok) {
          const updatedKey = await response.json();
          setApiKeys(apiKeys.map(key => 
            key.id === editingKey.id ? updatedKey : key
          ));
          setNotification({
            isVisible: true,
            message: 'API Key updated successfully',
            type: 'success'
          });
        } else {
          console.error('Failed to update API key');
          setNotification({
            isVisible: true,
            message: 'Failed to update API key',
            type: 'error'
          });
          return;
        }
      } else {
        // 創建新金鑰
        const response = await fetch('/api/api-keys', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions,
            monthly_limit: formData.monthlyLimit,
          }),
        });

        if (response.ok) {
          const newKey = await response.json();
          setApiKeys([...apiKeys, newKey]);
          setNotification({
            isVisible: true,
            message: 'API Key created successfully',
            type: 'success'
          });
        } else {
          console.error('Failed to create API key');
          setNotification({
            isVisible: true,
            message: 'Failed to create API key',
            type: 'error'
          });
          return;
        }
      }
      
      setIsModalOpen(false);
      setFormData({ 
        name: '', 
        description: '', 
        permissions: [],
        limitUsage: true,
        monthlyLimit: 1000
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      setNotification({
        isVisible: true,
        message: 'Error submitting form',
        type: 'error'
      });
    }
  };

  const togglePermission = (permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotification({
        isVisible: true,
        message: 'Copied API Key to clipboard',
        type: 'success'
      });
    } catch (error) {
      console.error('Failed to copy:', error);
      setNotification({
        isVisible: true,
        message: 'Failed to copy to clipboard',
        type: 'error'
      });
    }
  };

  const toggleKeyVisibility = (keyId) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(keyId)) {
        newSet.delete(keyId);
      } else {
        newSet.add(keyId);
      }
      return newSet;
    });
  };

  const maskKey = (key) => {
    return key.substring(0, 4) + '-*******************';
  };

  // 計算總使用量
  const totalUsage = apiKeys.reduce((sum, key) => sum + (key.usage || 0), 0);
  const usagePercentage = (totalUsage / 1000) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 側邊欄 */}
      <Sidebar />
      
      {/* 主要內容區域 */}
      <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        {/* 通知組件 */}
        <Notification
          message={notification.message}
          isVisible={notification.isVisible}
          type={notification.type}
          onClose={() => setNotification({ isVisible: false, message: '', type: 'success' })}
        />
        
        {/* 主要內容 */}
        <div className="px-4 lg:px-8 py-8">
          {/* Overview 區塊 */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Overview</h2>
            
            {/* 計畫橫幅 */}
            <div className="bg-gradient-to-r from-purple-500 to-orange-500 rounded-xl p-6 text-white relative overflow-hidden">
              <div className="relative z-10">
                <div className="text-sm font-medium opacity-90 mb-2">CURRENT PLAN</div>
                <div className="text-2xl font-bold mb-4">Researcher</div>
                <div className="mb-3">
                  <div className="text-sm font-medium opacity-90 mb-1">API Limit</div>
                  <div className="text-lg font-semibold">{totalUsage} / 1,000 Requests</div>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mb-4">
                  <div 
                    className="bg-white h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                  ></div>
                </div>
              </div>
              <button className="absolute top-4 right-4 bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md z-10">
                Manage Plan
              </button>
            </div>
          </div>

          {/* API Keys 區塊 */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">API Keys</h3>
                <p className="text-gray-600 mt-1">
                  The key is used to authenticate your requests to the Research API. To learn more, see the documentation page.
                </p>
              </div>
              <button
                onClick={handleCreateKey}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Key
              </button>
            </div>

            {/* API 金鑰表格 */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {apiKeys.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1721 9z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No API Keys</h3>
                  <p className="mt-1 text-sm text-gray-500">Start by creating your first API key</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          NAME
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          USAGE
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          KEY
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          OPTIONS
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {apiKeys.map((key) => (
                        <tr key={key.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {key.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {key.description}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {key.usage || 0}
                            </div>
                            <div className="text-xs text-gray-500">
                              {key.last_used ? new Date(key.last_used).toLocaleDateString() : 'Never used'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <code className="text-sm bg-gray-100 px-2 py-1 rounded font-mono text-gray-800">
                              {visibleKeys.has(key.id) ? key.key : maskKey(key.key)}
                            </code>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end gap-3">
                              {/* 查看/隱藏按鈕 */}
                              <button
                                onClick={() => toggleKeyVisibility(key.id)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                title={visibleKeys.has(key.id) ? "Hide key" : "Show key"}
                              >
                                {visibleKeys.has(key.id) ? (
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                  </svg>
                                ) : (
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                )}
                              </button>
                              {/* 複製按鈕 */}
                              <button
                                onClick={() => copyToClipboard(key.key)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                title="Copy key"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              </button>
                              {/* 編輯按鈕 */}
                              <button
                                onClick={() => handleEditKey(key)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                title="Edit key"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              {/* 刪除按鈕 */}
                              <button
                                onClick={() => handleDeleteKey(key.id)}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete key"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 精美的模態框 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-auto transform transition-all">
            {/* 模態框標題 */}
            <div className="px-6 py-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 text-center">
                Create a new API key
              </h3>
              <p className="text-sm text-gray-600 text-center mt-2">
                Enter a name and limit for the new API key.
              </p>
            </div>
            
            {/* 模態框內容 */}
            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
              {/* Key Name 輸入欄位 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Key Name — A unique name to identify this key
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Key Name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                  required
                />
              </div>

              {/* Monthly Usage Limit */}
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.limitUsage}
                    onChange={(e) => setFormData({ ...formData, limitUsage: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-700">
                    Limit monthly usage<span className="text-red-500">*</span>
                  </span>
                </label>
                
                {formData.limitUsage && (
                  <div className="ml-6">
                    <input
                      type="number"
                      value={formData.monthlyLimit}
                      onChange={(e) => setFormData({ ...formData, monthlyLimit: parseInt(e.target.value) || 1000 })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      min="1"
                      max="10000"
                    />
                  </div>
                )}
                
                <p className="text-xs text-gray-500 ml-6">
                  <span className="text-red-500">*</span>If the combined usage of all your keys exceeds your plan&apos;s limit, all requests will be rejected.
                </p>
              </div>

              {/* 按鈕區域 */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
