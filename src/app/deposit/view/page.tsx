'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import { DepositRecord } from '@/types';
import { mockDepositRecords } from '@/lib/mockData';
import { formatCurrency } from '@/lib/utils';

export default function DepositViewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [records, setRecords] = useState<DepositRecord[]>([]);

  // URL 파라미터에서 정보 가져오기
  const businessName = searchParams.get('businessName');

  // localStorage에서 입금내역 불러오기
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      router.push('/login');
    } else {
      setIsLoggedIn(true);
      
      if (!businessName) {
        alert('사업장명이 필요합니다.');
        router.push('/deposit');
        return;
      }

      // localStorage에서 입금내역 불러오기
      const savedRecords = localStorage.getItem('depositRecords');
      let allRecords: DepositRecord[] = [];
      
      if (savedRecords) {
        try {
          allRecords = JSON.parse(savedRecords) as DepositRecord[];
        } catch (e) {
          allRecords = mockDepositRecords;
        }
      } else {
        allRecords = mockDepositRecords;
      }

      // businessName으로 필터링
      const filtered = allRecords.filter(r => r.businessName === businessName);
      setRecords(filtered);
    }
  }, [router, businessName]);

  // 전체 관리 페이지로 이동
  const handleGoToManage = () => {
    router.push(`/deposit?businessName=${encodeURIComponent(businessName || '')}`);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* 헤더 */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  입금내역 보기
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  사업장: {businessName} ({records.length}건)
                </p>
              </div>
              <button
                onClick={handleGoToManage}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                전체 관리 페이지로 이동
              </button>
            </div>
          </div>

          {/* 안내 메시지 */}
          <div className="px-6 py-3 bg-yellow-50 border-b border-yellow-100">
            <p className="text-sm text-yellow-800">
              이 페이지는 읽기 전용입니다. 데이터를 수정하려면 "전체 관리 페이지로 이동" 버튼을 클릭하세요.
            </p>
          </div>

          {/* 테이블 */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                    검진일
                  </th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 whitespace-nowrap min-w-[100px]">
                    병원
                  </th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                    사업장
                  </th>
                  <th className="px-3 py-3 text-right text-sm font-medium text-gray-600 whitespace-nowrap">
                    실 입금요청금액
                  </th>
                  <th className="px-3 py-3 text-right text-sm font-medium text-gray-600 whitespace-nowrap">
                    감액
                  </th>
                  <th className="px-3 py-3 text-right text-sm font-medium text-gray-600 whitespace-nowrap">
                    회사 수령
                  </th>
                  <th className="px-3 py-3 text-center text-sm font-medium text-gray-600 whitespace-nowrap min-w-[100px]">
                    직원/가족
                  </th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 whitespace-nowrap">
                    담당자
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                      입금내역이 없습니다.
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 text-sm">
                        {record.receiptDate}
                      </td>
                      <td className="px-3 py-2 text-sm">
                        {record.hospital}
                      </td>
                      <td className="px-3 py-2 text-sm">
                        {record.businessName}
                      </td>
                      <td className="px-3 py-2 text-sm text-right">
                        {formatCurrency(record.requestAmount)}
                      </td>
                      <td className="px-3 py-2 text-sm text-right">
                        {formatCurrency(record.discount)}
                      </td>
                      <td className="px-3 py-2 text-sm text-right font-semibold text-blue-700">
                        {formatCurrency(record.companyReceipt)}
                      </td>
                      <td className="px-3 py-2 text-sm text-center">
                        {record.employeeType}
                      </td>
                      <td className="px-3 py-2 text-sm">
                        {record.manager}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100">
                  <td colSpan={3} className="px-3 py-3 text-sm font-semibold text-gray-800">
                    합계
                  </td>
                  <td className="px-3 py-3 text-sm text-right font-semibold text-gray-800">
                    {formatCurrency(records.reduce((sum, r) => sum + r.requestAmount, 0))}
                  </td>
                  <td className="px-3 py-3 text-sm text-right font-semibold text-gray-800">
                    {formatCurrency(records.reduce((sum, r) => sum + r.discount, 0))}
                  </td>
                  <td className="px-3 py-3 text-sm text-right font-semibold text-blue-700">
                    {formatCurrency(records.reduce((sum, r) => sum + r.companyReceipt, 0))}
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* 하단 버튼 */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              돌아가기
            </button>
            <button
              onClick={handleGoToManage}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              전체 관리 페이지로 이동
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
