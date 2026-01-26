'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Business, User } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

interface BusinessTableProps {
  businesses: Business[];
  selectedBusinessId: string | null;
  onSelectBusiness: (id: string) => void;
  currentUser?: User | null;
}

type SortField = 'manager' | 'name' | 'total' | 'lastReservationDate';
type SortDirection = 'asc' | 'desc';

export default function BusinessTable({
  businesses,
  selectedBusinessId,
  onSelectBusiness,
  currentUser,
}: BusinessTableProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // 페이지네이션: 한 페이지당 20개

  // 검색 필터링
  const filteredBusinesses = useMemo(() => {
    if (!searchQuery.trim()) return businesses;
    
    const query = searchQuery.toLowerCase();
    return businesses.filter(business =>
      business.name.toLowerCase().includes(query) ||
      business.manager.toLowerCase().includes(query)
    );
  }, [businesses, searchQuery]);

  // 정렬
  const sortedBusinesses = useMemo(() => {
    if (!sortField) return filteredBusinesses;

    return [...filteredBusinesses].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'manager':
          aValue = a.manager;
          bValue = b.manager;
          break;
        case 'name':
          aValue = a.name;
          bValue = b.name;
          break;
        case 'total':
          aValue = a.total;
          bValue = b.total;
          break;
        case 'lastReservationDate':
          aValue = a.lastReservationDate;
          bValue = b.lastReservationDate;
          break;
        default:
          return 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue, 'ko')
          : bValue.localeCompare(aValue, 'ko');
      } else {
        return sortDirection === 'asc'
          ? (aValue as number) - (bValue as number)
          : (bValue as number) - (aValue as number);
      }
    });
  }, [filteredBusinesses, sortField, sortDirection]);

  // 페이지네이션
  const totalPages = Math.ceil(sortedBusinesses.length / itemsPerPage);
  const paginatedBusinesses = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedBusinesses.slice(startIndex, endIndex);
  }, [sortedBusinesses, currentPage]);

  // 정렬 핸들러
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1); // 정렬 시 첫 페이지로
  };

  // 검색 변경 시 첫 페이지로
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
      <div className="px-5 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-800">미수금 현황</h2>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">in home currency</span>
            <button
              onClick={() => router.push('/deposit?newBusiness=true')}
              className="px-3 py-1.5 bg-[#1B2559] hover:bg-[#2a3a7a] text-white text-xs font-medium rounded-lg transition-colors"
            >
              사업장 추가
            </button>
          </div>
        </div>
        
        {/* 검색 필드 */}
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="사업장명 또는 담당자 검색..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 whitespace-nowrap min-w-[100px]">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-1 hover:text-gray-700 transition-colors"
                >
                  사업자명
                  {sortField === 'name' && (
                    <span className="text-blue-600">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 whitespace-nowrap">
                {isAdmin ? (
                  <button
                    onClick={() => handleSort('manager')}
                    className="flex items-center gap-1 hover:text-gray-700 transition-colors"
                  >
                    담당자
                    {sortField === 'manager' && (
                      <span className="text-blue-600">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                ) : (
                  '담당자'
                )}
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 whitespace-nowrap">
                <button
                  onClick={() => handleSort('lastReservationDate')}
                  className="flex items-center gap-1 hover:text-gray-700 transition-colors"
                >
                  최종예약일
                  {sortField === 'lastReservationDate' && (
                    <span className="text-blue-600">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                구로
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                방배
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                청담
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                <button
                  onClick={() => handleSort('total')}
                  className="flex items-center gap-1 hover:text-gray-700 transition-colors ml-auto"
                >
                  합계
                  {sortField === 'total' && (
                    <span className="text-blue-600">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedBusinesses.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-sm text-gray-500">
                  {searchQuery ? '검색 결과가 없습니다.' : '데이터가 없습니다.'}
                </td>
              </tr>
            ) : (
              paginatedBusinesses.map((business) => (
                <tr
                  key={business.id}
                  onClick={() => onSelectBusiness(business.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedBusinessId === business.id
                      ? 'bg-blue-50/70 hover:bg-blue-50'
                      : 'hover:bg-gray-50/70'
                  }`}
                >
                  <td className="px-3 py-2.5 text-sm font-medium text-gray-900 max-w-[150px] truncate" title={business.name}>
                    {business.name}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-gray-600 whitespace-nowrap">
                    {business.manager}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-gray-500 whitespace-nowrap">
                    {formatDate(business.lastReservationDate)}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                    {formatCurrency(business.guro)}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                    {formatCurrency(business.bangbae)}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                    {formatCurrency(business.cheongdam)}
                  </td>
                  <td className="px-3 py-2.5 text-sm text-right font-semibold text-[#1B2559] whitespace-nowrap">
                    {formatCurrency(business.total)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50 border-t border-gray-200">
              <td colSpan={3} className="px-3 py-2.5 text-xs font-semibold text-gray-600">
                총계
              </td>
              <td className="px-3 py-2.5 text-sm text-right font-semibold text-gray-700 whitespace-nowrap">
                {formatCurrency(filteredBusinesses.reduce((sum, b) => sum + b.guro, 0))}
              </td>
              <td className="px-3 py-2.5 text-sm text-right font-semibold text-gray-700 whitespace-nowrap">
                {formatCurrency(filteredBusinesses.reduce((sum, b) => sum + b.bangbae, 0))}
              </td>
              <td className="px-3 py-2.5 text-sm text-right font-semibold text-gray-700 whitespace-nowrap">
                {formatCurrency(filteredBusinesses.reduce((sum, b) => sum + b.cheongdam, 0))}
              </td>
              <td className="px-3 py-2.5 text-sm text-right font-bold text-[#1B2559] whitespace-nowrap">
                {formatCurrency(filteredBusinesses.reduce((sum, b) => sum + b.total, 0))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
          <div className="text-xs text-gray-500">
            {((currentPage - 1) * itemsPerPage + 1)}-{Math.min(currentPage * itemsPerPage, sortedBusinesses.length)} / {sortedBusinesses.length}개
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              이전
            </button>
            <span className="text-xs text-gray-600">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              다음
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
