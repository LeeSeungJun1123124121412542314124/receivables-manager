'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { mockUsers } from '@/lib/mockData';

export default function LoginPage() {
  const router = useRouter();
  const [selectedUser, setSelectedUser] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUser) {
      setError('사용자를 선택해주세요.');
      return;
    }

    // 목업에서는 로컬스토리지에 사용자 정보 저장
    const user = mockUsers.find(u => u.name === selectedUser);
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              미수금 입금 대장
            </h1>
            <p className="text-gray-500 text-sm">
              로그인하여 시작하세요
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label
                htmlFor="user-select"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                사용자 선택
              </label>
              <select
                id="user-select"
                value={selectedUser}
                onChange={(e) => {
                  setSelectedUser(e.target.value);
                  setError('');
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-800"
              >
                <option value="">사용자를 선택하세요</option>
                {mockUsers.map((user) => (
                  <option key={user.id} value={user.name}>
                    {user.name} {user.role === 'admin' ? '(관리자)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              로그인
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-400 text-center">
              내부용 미수금 관리 시스템
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
