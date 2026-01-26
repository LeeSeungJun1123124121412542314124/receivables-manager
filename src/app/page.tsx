'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import BusinessTable from '@/components/BusinessTable';
import MonthlyDetailPanel from '@/components/MonthlyDetailPanel';
import { mockBusinesses, mockMonthlyDetails, mockDepositRecords } from '@/lib/mockData';
import { Business, MonthlyDetail, User, DepositRecord } from '@/types';
import { aggregateBusinessesFromDeposits } from '@/lib/utils';

export default function Home() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [monthlyDetails, setMonthlyDetails] = useState<MonthlyDetail[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [depositRecords, setDepositRecords] = useState<DepositRecord[]>([]);

  // localStorage에서 MonthlyDetail 불러오기
  const loadMonthlyDetails = () => {
    const savedDetails = localStorage.getItem('monthlyDetails');
    if (savedDetails) {
      try {
        const parsed = JSON.parse(savedDetails) as MonthlyDetail[];
        setMonthlyDetails(parsed);
      } catch (e) {
        setMonthlyDetails(mockMonthlyDetails);
        localStorage.setItem('monthlyDetails', JSON.stringify(mockMonthlyDetails));
      }
    } else {
      setMonthlyDetails(mockMonthlyDetails);
      localStorage.setItem('monthlyDetails', JSON.stringify(mockMonthlyDetails));
    }
  };

  // localStorage에서 입금내역 불러오기
  const loadDepositRecords = () => {
    const savedRecords = localStorage.getItem('depositRecords');
    if (savedRecords) {
      try {
        const parsed = JSON.parse(savedRecords) as DepositRecord[];
        setDepositRecords(parsed);
      } catch (e) {
        setDepositRecords(mockDepositRecords);
      }
    } else {
      setDepositRecords(mockDepositRecords);
    }
  };

  useEffect(() => {
    loadDepositRecords();
    loadMonthlyDetails();

    // 페이지 포커스 시 데이터 다시 불러오기
    const handleFocus = () => {
      loadDepositRecords();
      loadMonthlyDetails();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // 입금내역 데이터로 사업장 정보 집계
  const businesses = useMemo(() => {
    return aggregateBusinessesFromDeposits(depositRecords);
  }, [depositRecords]);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      router.push('/login');
    } else {
      setIsLoggedIn(true);
      const parsedUser = JSON.parse(user) as User;
      setCurrentUser(parsedUser);
    }
  }, [router]);

  const selectedBusiness = businesses.find(b => b.id === selectedBusinessId) || null;
  // MonthlyDetail 매칭 (businessId가 businessName 또는 기존 ID 형식일 수 있음)
  const selectedDetails = monthlyDetails.filter(d => {
    if (!selectedBusiness) return false;
    // businessId가 businessName과 일치하거나, 기존 ID 형식인 경우
    return d.businessId === selectedBusiness.name || 
           d.businessId === selectedBusiness.id ||
           (d.month && d.month.startsWith(selectedBusiness.name));
  });

  const handleUpdateDetail = (detailId: string, field: keyof MonthlyDetail, value: string) => {
    setMonthlyDetails(prev =>
      prev.map(d =>
        d.id === detailId ? { ...d, [field]: value } : d
      )
    );
  };

  const handleMarkAsConfirmed = (detailId: string) => {
    setMonthlyDetails(prev =>
      prev.map(d =>
        d.id === detailId ? { ...d, isConfirmed: true } : d
      )
    );
  };

  const handleMarkAsPaid = (detailId: string) => {
    const today = new Date().toISOString().split('T')[0];

    setMonthlyDetails(prev =>
      prev.map(d =>
        d.id === detailId
          ? { ...d, isPaid: true, guroPaymentDate: today, cheongdamPaymentDate: today, bangbaePaymentDate: today }
          : d
      )
    );

    // 사업장 정보는 입금내역 데이터로부터 자동 계산되므로 별도 업데이트 불필요
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#f7f8fc] flex items-center justify-center">
        <p className="text-gray-400 text-sm">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <Header />

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 요약 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#1B2559] rounded-xl p-5 shadow-md">
            <p className="text-xs text-blue-200 font-medium uppercase tracking-wide">총 사업장</p>
            <p className="text-2xl font-bold text-white mt-2">
              {businesses.length}개
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">총 미수금</p>
            <p className="text-2xl font-bold text-[#1B2559] mt-2">
              {new Intl.NumberFormat('ko-KR').format(
                businesses.reduce((sum, b) => sum + b.total, 0)
              )}원
            </p>
          </div>
          <div className="bg-gradient-to-br from-orange-400 to-orange-500 rounded-xl p-5 shadow-md">
            <p className="text-xs text-orange-100 font-medium uppercase tracking-wide">입금 예정 금액</p>
            <p className="text-2xl font-bold text-white mt-2">
              {new Intl.NumberFormat('ko-KR').format(
                monthlyDetails
                  .filter(d => !d.isPaid && d.month.startsWith('2026-01'))
                  .reduce((sum, d) => sum + d.total, 0)
              )}원
            </p>
          </div>
          <div className="bg-gradient-to-br from-rose-400 to-rose-500 rounded-xl p-5 shadow-md">
            <p className="text-xs text-rose-100 font-medium uppercase tracking-wide">입금 완료</p>
            <p className="text-2xl font-bold text-white mt-2">
              {new Intl.NumberFormat('ko-KR').format(
                monthlyDetails
                  .filter(d => d.isPaid)
                  .reduce((sum, d) => sum + d.total, 0)
              )}원
            </p>
          </div>
        </div>

        {/* 메인 컨텐츠 */}
        <div className="space-y-6">
          <BusinessTable
            businesses={businesses}
            selectedBusinessId={selectedBusinessId}
            onSelectBusiness={setSelectedBusinessId}
            currentUser={currentUser}
          />
          {selectedBusiness && (
            <MonthlyDetailPanel
              business={selectedBusiness}
              details={selectedDetails}
              onMarkAsPaid={handleMarkAsPaid}
              onMarkAsConfirmed={handleMarkAsConfirmed}
              onUpdateDetail={handleUpdateDetail}
            />
          )}
        </div>
      </main>
    </div>
  );
}
