'use client';

import { useState } from 'react';

export default function PlaygroundPage() {
  const [apiKey, setApiKey] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [useLangChain, setUseLangChain] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/github-summarizer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          repositoryUrl: githubUrl.trim(),
          useLangChain: useLangChain
        })
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || '請求失敗');
      }
    } catch (error) {
      console.error('Error calling API:', error);
      setError('網路錯誤，請稍後再試');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* 標題 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚀 GitHub Repository Summarizer
          </h1>
          <p className="text-lg text-gray-600">
            輸入您的 API 金鑰和 GitHub 倉庫 URL，獲取智能摘要
          </p>
        </div>

        {/* 表單 */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* API Key 輸入 */}
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-2">
                🔑 API Key
              </label>
              <input
                id="apiKey"
                name="apiKey"
                type="password"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                placeholder="請輸入您的 API 金鑰 (例如: tvly-ksk6q06yezp)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>

            {/* GitHub URL 輸入 */}
            <div>
              <label htmlFor="githubUrl" className="block text-sm font-medium text-gray-700 mb-2">
                📦 GitHub Repository URL
              </label>
              <input
                id="githubUrl"
                name="githubUrl"
                type="url"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                placeholder="https://github.com/username/repository"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
              />
            </div>

            {/* LangChain 選項 */}
            <div className="flex items-center">
              <input
                id="useLangChain"
                name="useLangChain"
                type="checkbox"
                checked={useLangChain}
                onChange={(e) => setUseLangChain(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="useLangChain" className="ml-2 block text-sm text-gray-700">
                🤖 使用 LangChain AI 摘要 (推薦)
              </label>
            </div>

            {/* 提交按鈕 */}
            <button
              type="submit"
              disabled={isSubmitting || !apiKey.trim() || !githubUrl.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  分析中...
                </>
              ) : (
                '🔍 分析倉庫'
              )}
            </button>
          </form>
        </div>

        {/* 錯誤顯示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">錯誤</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* 結果顯示 */}
        {result && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">📊 分析結果</h2>
              <div className="flex items-center text-sm text-gray-600">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  ✅ 成功
                </span>
                <span className="ml-2">
                  {result.data.summary.type === 'langchain' ? '🤖 AI 摘要' : '📝 傳統摘要'}
                </span>
              </div>
            </div>

            {/* 倉庫基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">📦 倉庫信息</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">名稱:</span>
                    <span className="text-blue-900">{result.data.repository.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">語言:</span>
                    <span className="text-blue-900">{result.data.repository.language}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">⭐ 星標:</span>
                    <span className="text-blue-900">{result.data.repository.stars}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-medium">🍴 分支:</span>
                    <span className="text-blue-900">{result.data.repository.forks}</span>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-purple-900 mb-4">🔑 API 使用情況</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-purple-700 font-medium">Key 名稱:</span>
                    <span className="text-purple-900">{result.data.apiKey.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-700 font-medium">使用次數:</span>
                    <span className="text-purple-900">{result.data.apiKey.usage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-700 font-medium">限制:</span>
                    <span className="text-purple-900">{result.data.apiKey.limit}</span>
                  </div>
                  <div className="w-full bg-purple-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(result.data.apiKey.usage / result.data.apiKey.limit) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* LangChain AI 摘要 */}
            {result.data.langchain && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">🤖 AI 智能摘要</h3>
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">📄 摘要</h4>
                  <p className="text-gray-700 leading-relaxed">{result.data.langchain.summary}</p>
                </div>
                
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">✨ 有趣的事實</h4>
                  <ul className="space-y-2">
                    {result.data.langchain.coolFacts.map((fact, index) => (
                      <li key={index} className="flex items-start">
                        <span className="inline-flex items-center justify-center w-6 h-6 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mr-3 mt-0.5">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* 完整摘要內容 */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 完整摘要</h3>
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-white p-4 rounded border">
                  {result.data.summary.content}
                </pre>
              </div>
            </div>

            {/* 重新分析按鈕 */}
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setResult(null);
                  setError(null);
                }}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                🔄 重新分析
              </button>
            </div>
          </div>
        )}

        {/* 使用提示 */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 使用提示</h3>
          <ul className="space-y-2 text-blue-800">
            <li>• 確保 GitHub 倉庫是公開的</li>
            <li>• 使用有效的 API Key</li>
            <li>• LangChain AI 摘要提供更智能的分析</li>
            <li>• 支持任何公開的 GitHub 倉庫</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
