'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import { DepositRecord, HOSPITALS, MonthlyDetail } from '@/types';
import { mockDepositRecords } from '@/lib/mockData';
import { formatCurrency, parseNumber } from '@/lib/utils';

export default function DepositPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [allRecords, setAllRecords] = useState<DepositRecord[]>([]); // 전체 입금내역
  const [records, setRecords] = useState<DepositRecord[]>([]); // 필터링된 입금내역
  const [selectAll, setSelectAll] = useState(false);

  // 검색 필터 상태
  const [filterBusinessName, setFilterBusinessName] = useState('');
  const [filterHospital, setFilterHospital] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  // 구분 추가명 상태
  const [customSuffix, setCustomSuffix] = useState('');

  // URL 파라미터에서 정보 가져오기
  const businessName = searchParams.get('businessName');
  const detailId = searchParams.get('detailId');
  const businessId = searchParams.get('businessId');
  const batchId = searchParams.get('batchId');
  const newBusiness = searchParams.get('newBusiness');

  // localStorage에서 입금내역 불러오기
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      router.push('/login');
    } else {
      setIsLoggedIn(true);
      
      // localStorage에서 입금내역 불러오기
      const savedRecords = localStorage.getItem('depositRecords');
      let loadedRecords: DepositRecord[] = [];
      
      if (savedRecords) {
        try {
          loadedRecords = JSON.parse(savedRecords) as DepositRecord[];
        } catch (e) {
          loadedRecords = mockDepositRecords;
          localStorage.setItem('depositRecords', JSON.stringify(mockDepositRecords));
        }
      } else {
        loadedRecords = mockDepositRecords;
        localStorage.setItem('depositRecords', JSON.stringify(mockDepositRecords));
      }

      // 전체 입금내역 저장
      setAllRecords(loadedRecords);

      // newBusiness가 있으면 batchId가 없는 미등록 데이터만 표시 (우선순위 0)
      if (newBusiness === 'true') {
        // batchId가 없는 미등록 데이터만 필터링
        const unregisteredRecords = loadedRecords.filter(record => !record.batchId);
        setRecords(unregisteredRecords);
        // 모든 필터 초기화
        setFilterBusinessName('');
        setFilterHospital('');
        setFilterDateFrom('');
        setFilterDateTo('');
        setSelectAll(false);
        return;
      }

      // batchId가 있으면 해당 배치의 입금내역만 필터링 (우선순위 1)
      if (batchId) {
        const filtered = loadedRecords.filter(record => record.batchId === batchId);
        setRecords(filtered);
        // 필터 상태 설정 (사업장명 추출)
        if (filtered.length > 0) {
          setFilterBusinessName(filtered[0].businessName);
        }
        return;
      }

      // detailId가 있으면 해당 MonthlyDetail에 연결된 입금내역만 필터링 (우선순위 2)
      if (detailId) {
        const savedDetails = localStorage.getItem('monthlyDetails');
        if (savedDetails) {
          try {
            const monthlyDetails = JSON.parse(savedDetails);
            const detail = monthlyDetails.find((d: any) => d.id === detailId);
            
            if (detail && detail.batchId) {
              // batchId가 있는 경우: 해당 batchId의 입금내역만 필터링
              const filtered = loadedRecords.filter(record => record.batchId === detail.batchId);
              
              setRecords(filtered);
              // 필터 상태 설정 (사업장명 추출)
              if (filtered.length > 0) {
                setFilterBusinessName(filtered[0].businessName);
              }
              return;
            } else if (detail) {
              // batchId가 없는 기존 데이터: 기존 월 기준 필터링 유지 (하위 호환성)
              const monthMatch = detail.month.match(/(.+?)\s+(\d{2})년\s*(\d{1,2})월/);
              if (monthMatch) {
                const extractedBusinessName = monthMatch[1].trim(); // "강남구청"
                const yearStr = monthMatch[2]; // "26" 또는 "25"
                const monthStr = monthMatch[3]; // "1" 또는 "10"
                
                // 연도 변환: 25년 이하면 2025년, 26년 이상이면 2026년으로 가정
                const year = parseInt(yearStr) <= 25 ? '20' + yearStr : '20' + yearStr;
                const month = monthStr.padStart(2, '0'); // "1" -> "01", "10" -> "10"
                const yearMonth = `${year}-${month}`;
                
                // businessName과 연월로 필터링 (batchId가 없는 기존 데이터만)
                const filtered = loadedRecords.filter(record => {
                  const recordYearMonth = record.receiptDate.substring(0, 7);
                  const matchesBusiness = 
                    record.businessName === extractedBusinessName || 
                    record.businessName === detail.businessId ||
                    (detail.businessId && record.businessName.includes(detail.businessId));
                  
                  // batchId가 없는 데이터만 (기존 데이터)
                  return matchesBusiness && recordYearMonth === yearMonth && !record.batchId;
                });
                
                setRecords(filtered);
                setFilterBusinessName(extractedBusinessName);
                return;
              }
            }
          } catch (e) {
            // 파싱 실패 시 전체 표시
          }
        }
      }

      // detailId가 없거나 필터링 실패 시
      if (businessName) {
        // URL 파라미터에서 businessName이 있으면 필터 설정
        setFilterBusinessName(businessName);
      }
    }
  }, [router, detailId, businessName, batchId, newBusiness]);

  // 필터링된 입금내역 계산 (무한 루프 방지를 위해 allRecords만 기반으로 계산)
  const filteredRecords = useMemo(() => {
    // newBusiness 모드일 때는 batchId가 없는 미등록 데이터만 기준으로 필터링
    if (newBusiness === 'true') {
      // batchId가 없는 미등록 데이터만 필터링
      let unregistered = allRecords.filter(record => !record.batchId);
      
      // 추가 필터링 적용
      // 사업장명 필터
      if (filterBusinessName) {
        unregistered = unregistered.filter(r => 
          r.businessName.toLowerCase().includes(filterBusinessName.toLowerCase())
        );
      }

      // 병원 필터
      if (filterHospital) {
        unregistered = unregistered.filter(r => r.hospital === filterHospital);
      }

      // 날짜 범위 필터
      if (filterDateFrom) {
        unregistered = unregistered.filter(r => r.receiptDate >= filterDateFrom);
      }
      if (filterDateTo) {
        unregistered = unregistered.filter(r => r.receiptDate <= filterDateTo);
      }

      return unregistered;
    }
    
    // 일반 모드: 항상 allRecords를 기준으로 필터링 (무한 루프 방지)
    let filtered = [...allRecords];

    // 사업장명 필터
    if (filterBusinessName) {
      filtered = filtered.filter(r => 
        r.businessName.toLowerCase().includes(filterBusinessName.toLowerCase())
      );
    }

    // 병원 필터
    if (filterHospital) {
      filtered = filtered.filter(r => r.hospital === filterHospital);
    }

    // 날짜 범위 필터
    if (filterDateFrom) {
      filtered = filtered.filter(r => r.receiptDate >= filterDateFrom);
    }
    if (filterDateTo) {
      filtered = filtered.filter(r => r.receiptDate <= filterDateTo);
    }

    return filtered;
  }, [allRecords, newBusiness, filterBusinessName, filterHospital, filterDateFrom, filterDateTo]);

  // 필터링된 records 업데이트 (batchId나 detailId, newBusiness가 있을 때는 초기 필터링된 상태 유지)
  useEffect(() => {
    if (!batchId && !detailId && newBusiness !== 'true') {
      setRecords(filteredRecords);
    }
  }, [filteredRecords, batchId, detailId, newBusiness]);

  // 필터 리셋
  const handleResetFilter = () => {
    setFilterBusinessName('');
    setFilterHospital('');
    setFilterDateFrom('');
    setFilterDateTo('');
  };

  // 전체 선택/해제
  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setRecords(prev => prev.map(r => ({ ...r, selected: newSelectAll })));
  };

  // 개별 선택
  const handleSelectRecord = (id: string) => {
    setRecords(prev =>
      prev.map(r => (r.id === id ? { ...r, selected: !r.selected } : r))
    );
  };

  // 행 추가
  const handleAddRow = (afterId?: string) => {
    const newRecord: DepositRecord = {
      id: Date.now().toString(),
      receiptDate: new Date().toISOString().split('T')[0],
      hospital: '',
      businessName: filterBusinessName || businessName || '',
      requestAmount: 0,
      discount: 0,
      companyReceipt: 0,
      employeeType: '',
      manager: '',
      selected: false,
    };

    if (afterId) {
      const index = records.findIndex(r => r.id === afterId);
      const newRecords = [...records];
      newRecords.splice(index + 1, 0, newRecord);
      setRecords(newRecords);
    } else {
      setRecords([...records, newRecord]);
    }
  };

  // 행 삭제
  const handleRemoveRow = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  // 필드 수정
  const handleFieldChange = (
    id: string,
    field: keyof DepositRecord,
    value: string | number
  ) => {
    setRecords(prev =>
      prev.map(r => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  // 선택된 항목을 사업장별 상세내역에 추가
  const handleAddSelected = () => {
    const selectedRecords = records.filter(r => r.selected);
    if (selectedRecords.length === 0) {
      alert('추가할 항목을 선택해주세요.');
      return;
    }

    // 필수 필드 검증
    const invalidRecords = selectedRecords.filter(
      r => !r.receiptDate || !r.hospital || !r.businessName
    );

    if (invalidRecords.length > 0) {
      alert(`${invalidRecords.length}건의 필수 항목이 누락되었습니다.\n검진일, 병원, 사업장을 모두 입력해주세요.`);
      return;
    }

    // 고유한 batchId 생성 (타임스탬프 + 랜덤값)
    const batchId = `batch-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // localStorage에서 MonthlyDetail 불러오기
    const savedDetails = localStorage.getItem('monthlyDetails');
    let monthlyDetails: MonthlyDetail[] = [];
    if (savedDetails) {
      try {
        monthlyDetails = JSON.parse(savedDetails);
      } catch (e) {
        // 파싱 실패 시 빈 배열
      }
    }

    // 선택된 입금내역을 사업장별, 월별로 그룹화
    const groupedByBusinessAndMonth = new Map<string, {
      businessName: string;
      month: string; // "2026-01" 형식
      guro: number;
      cheongdam: number;
      bangbae: number;
      receiptDate: string; // 가장 최근 검진일
    }>();

    selectedRecords.forEach(record => {
      // 검진일에서 연월 추출 (YYYY-MM 형식)
      const yearMonth = record.receiptDate.substring(0, 7);
      const key = `${record.businessName}_${yearMonth}`;

      const existing = groupedByBusinessAndMonth.get(key) || {
        businessName: record.businessName,
        month: yearMonth,
        guro: 0,
        cheongdam: 0,
        bangbae: 0,
        receiptDate: record.receiptDate,
      };

      // 병원별 금액 합산 (companyReceipt 사용)
      const amount = record.companyReceipt || 0;
      if (record.hospital === '구로') {
        existing.guro += amount;
      } else if (record.hospital === '청담') {
        existing.cheongdam += amount;
      } else if (record.hospital === '방배') {
        existing.bangbae += amount;
      }

      // 가장 최근 검진일로 업데이트
      if (record.receiptDate > existing.receiptDate) {
        existing.receiptDate = record.receiptDate;
      }

      groupedByBusinessAndMonth.set(key, existing);
    });

    // 선택된 DepositRecord들에 batchId 할당
    const updatedRecords = records.map(record => {
      if (record.selected) {
        return { ...record, batchId, selected: false };
      }
      return { ...record, selected: false };
    });
    setRecords(updatedRecords);

    // MonthlyDetail 생성 (항상 새로 생성, 기존 것과 합치지 않음)
    groupedByBusinessAndMonth.forEach((group, key) => {
      // businessName을 businessId로 사용 (메인 페이지에서 매칭)
      const businessId = group.businessName;
      
      // 해당 사업장의 해당 월 표시용 키 생성
      const year = group.month.substring(0, 4);
      const month = group.month.substring(5);
      // 사용자가 추가텍스트를 입력했으면 사용, 아니면 기본 형식
      const monthKey = customSuffix 
        ? `${group.businessName} ${customSuffix}`
        : `${group.businessName} ${year.slice(2)}년 ${month}월`;
      
      // 새 MonthlyDetail 생성 (batchId 포함)
      const newDetail: MonthlyDetail = {
        id: `detail-${Date.now()}-${Math.random()}`,
        businessId: businessId,
        month: monthKey,
        batchId: batchId, // 배치 ID 할당
        guro: group.guro,
        cheongdam: group.cheongdam,
        bangbae: group.bangbae,
        expectedPaymentDate: group.receiptDate,
        total: group.guro + group.cheongdam + group.bangbae,
        isPaid: false,
        isConfirmed: false,
      };
      monthlyDetails.push(newDetail);
    });

    // MonthlyDetail 저장
    localStorage.setItem('monthlyDetails', JSON.stringify(monthlyDetails));

    // 입금내역도 저장
    saveToLocalStorage();

    alert(`${selectedRecords.length}건의 입금 내역이 사업장별 상세내역에 추가되었습니다.\n배치 ID: ${batchId}`);
    
    // 구분 추가명 초기화
    setCustomSuffix('');
    
    router.push('/');
  };

  // 엑셀 업로드 (목업)
  const handleExcelUpload = () => {
    alert('엑셀 파일 업로드 기능은 추후 구현 예정입니다.');
  };

  // localStorage에 저장하는 공통 함수
  const saveToLocalStorage = () => {
    const hasActiveFilter = filterBusinessName || filterHospital || filterDateFrom || filterDateTo;
    
    if (hasActiveFilter) {
      // 필터링 모드인 경우: allRecords를 업데이트하고 저장
      const updatedAllRecords = allRecords.map(allRecord => {
        const updatedRecord = records.find(r => r.id === allRecord.id);
        return updatedRecord || allRecord;
      });

      // 새로 추가된 records가 있으면 추가
      records.forEach(record => {
        if (!updatedAllRecords.find(r => r.id === record.id)) {
          updatedAllRecords.push(record);
        }
      });

      // 삭제된 records 제거 (records에 없는 것들 중 필터 범위에 있는 것만)
      const recordIds = new Set(records.map(r => r.id));
      const filteredAllRecords = updatedAllRecords.filter(r => {
        // 필터 범위에 있는 record는 records에 있어야 함
        const matchesFilter = 
          (!filterBusinessName || r.businessName.toLowerCase().includes(filterBusinessName.toLowerCase())) &&
          (!filterHospital || r.hospital === filterHospital) &&
          (!filterDateFrom || r.receiptDate >= filterDateFrom) &&
          (!filterDateTo || r.receiptDate <= filterDateTo);
        
        if (matchesFilter) {
          return recordIds.has(r.id);
        }
        return true; // 필터 범위 밖은 유지
      });

      setAllRecords(filteredAllRecords);
      localStorage.setItem('depositRecords', JSON.stringify(filteredAllRecords));
    } else {
      // 필터링 모드가 아닌 경우: records가 전체 입금내역
      setAllRecords(records);
      localStorage.setItem('depositRecords', JSON.stringify(records));
    }
  };

  // 개별 행 저장
  const handleSaveRecord = (id: string) => {
    const record = records.find(r => r.id === id);
    if (!record) return;
    
    // 필수 필드 검증
    if (!record.receiptDate || !record.hospital || !record.businessName) {
      alert('검진일, 병원, 사업장은 필수 입력 항목입니다.');
      return;
    }

    saveToLocalStorage();
    alert('저장되었습니다.');
  };

  // 전체 저장
  const handleSaveAll = () => {
    if (records.length === 0) {
      alert('저장할 내역이 없습니다.');
      return;
    }

    // 필수 필드 검증
    const invalidRecords = records.filter(
      r => !r.receiptDate || !r.hospital || !r.businessName
    );

    if (invalidRecords.length > 0) {
      alert(`${invalidRecords.length}건의 필수 항목이 누락되었습니다.\n검진일, 병원, 사업장을 모두 입력해주세요.`);
      return;
    }

    saveToLocalStorage();
    alert(`${records.length}건이 저장되었습니다.`);
  };

  const selectedCount = records.filter(r => r.selected).length;
  const hasActiveFilter = filterBusinessName || filterHospital || filterDateFrom || filterDateTo;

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
              <h2 className="text-lg font-semibold text-gray-800">
                입금내역 관리
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={handleExcelUpload}
                  className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  엑셀 업로드
                </button>
                <button
                  onClick={() => handleAddRow()}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  + 새 행 추가
                </button>
              </div>
            </div>
          </div>

          {/* 검색 필터 */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  사업장명
                </label>
                <input
                  type="text"
                  value={filterBusinessName}
                  onChange={(e) => setFilterBusinessName(e.target.value)}
                  placeholder="사업장명 검색"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  병원
                </label>
                <select
                  value={filterHospital}
                  onChange={(e) => setFilterHospital(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">전체</option>
                  {HOSPITALS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  검진일 시작
                </label>
                <input
                  type="date"
                  value={filterDateFrom}
                  onChange={(e) => setFilterDateFrom(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  검진일 종료
                </label>
                <input
                  type="date"
                  value={filterDateTo}
                  onChange={(e) => setFilterDateTo(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleResetFilter}
                  className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                  필터 리셋
                </button>
              </div>
            </div>
            {hasActiveFilter && (
              <div className="mt-3 text-sm text-gray-600">
                필터 적용 중: {records.length}건 표시
              </div>
            )}
          </div>

          {/* 선택 정보 */}
          {selectedCount > 0 && (
            <div className="px-6 py-3 bg-blue-50 border-b border-blue-100 flex justify-between items-center">
              <span className="text-sm text-blue-700">
                {selectedCount}건 선택됨
              </span>
            </div>
          )}

          {/* 테이블 */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-3 py-3 w-12">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </th>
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
                  <th className="px-3 py-3 text-center text-sm font-medium text-gray-600 whitespace-nowrap min-w-[140px]">
                    작업
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className={`${
                      record.selected ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={record.selected}
                        onChange={() => handleSelectRecord(record.id)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="date"
                        value={record.receiptDate}
                        onChange={(e) =>
                          handleFieldChange(record.id, 'receiptDate', e.target.value)
                        }
                        className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 min-w-[100px]">
                      <select
                        value={record.hospital}
                        onChange={(e) =>
                          handleFieldChange(record.id, 'hospital', e.target.value)
                        }
                        className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 whitespace-nowrap"
                      >
                        <option value="">선택</option>
                        {HOSPITALS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2 min-w-[140px]">
                      <input
                        type="text"
                        value={record.businessName}
                        onChange={(e) =>
                          handleFieldChange(record.id, 'businessName', e.target.value)
                        }
                        placeholder="사업장명"
                        className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={record.requestAmount ? formatCurrency(record.requestAmount) : ''}
                        onChange={(e) => {
                          const numValue = parseNumber(e.target.value);
                          handleFieldChange(record.id, 'requestAmount', numValue);
                        }}
                        placeholder="0"
                        className="w-full px-2 py-1 text-sm text-right border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={record.discount ? formatCurrency(record.discount) : ''}
                        onChange={(e) => {
                          const numValue = parseNumber(e.target.value);
                          handleFieldChange(record.id, 'discount', numValue);
                        }}
                        placeholder="0"
                        className="w-full px-2 py-1 text-sm text-right border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={record.companyReceipt ? formatCurrency(record.companyReceipt) : ''}
                        onChange={(e) => {
                          const numValue = parseNumber(e.target.value);
                          handleFieldChange(record.id, 'companyReceipt', numValue);
                        }}
                        placeholder="0"
                        className="w-full px-2 py-1 text-sm text-right border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 min-w-[100px]">
                      <select
                        value={record.employeeType}
                        onChange={(e) =>
                          handleFieldChange(
                            record.id,
                            'employeeType',
                            e.target.value as '직원' | '가족' | ''
                          )
                        }
                        className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 whitespace-nowrap"
                      >
                        <option value="">선택</option>
                        <option value="직원">직원</option>
                        <option value="가족">가족</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={record.manager}
                        onChange={(e) =>
                          handleFieldChange(record.id, 'manager', e.target.value)
                        }
                        placeholder="담당자"
                        className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => handleSaveRecord(record.id)}
                          className="px-2 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                          title="저장"
                        >
                          저장
                        </button>
                        <button
                          onClick={() => handleAddRow(record.id)}
                          className="p-1.5 text-green-600 hover:bg-green-100 rounded transition-colors"
                          title="아래에 행 추가"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 4v16m8-8H4"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleRemoveRow(record.id)}
                          className="p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors"
                          title="행 삭제"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M20 12H4"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100">
                  <td colSpan={4} className="px-3 py-3 text-sm font-semibold text-gray-800">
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
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* 구분 추가명 입력 */}
          {selectedCount > 0 && (
            <div className="px-6 py-4 border-t border-gray-200 bg-blue-50">
              <div className="max-w-md">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  구분 추가명 (선택사항)
                </label>
                <input
                  type="text"
                  value={customSuffix}
                  onChange={(e) => setCustomSuffix(e.target.value)}
                  placeholder="예: 정기검진, 추가검진, 2차검진 등"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  미입력 시 기본 형식으로 저장됩니다 (예: 강남구청 25년 10월)
                </p>
              </div>
            </div>
          )}

          {/* 하단 버튼 */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleSaveAll}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              저장
            </button>
            <button
              onClick={handleAddSelected}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              입금 추가 ({selectedCount}건)
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
