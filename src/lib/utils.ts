// 유틸리티 함수들
import { DepositRecord, Business } from '@/types';

// 숫자를 한국 원화 형식으로 포맷
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount);
}

// 날짜를 YYYY-MM-DD 형식으로 포맷
export function formatDate(date: string | Date): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

// 날짜를 YY-MM-DD 형식으로 포맷 (짧은 버전)
export function formatShortDate(date: string | Date): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear().toString().slice(2);
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 클래스명 합치기
export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

// 입금내역 데이터로 사업장 정보 집계
export function aggregateBusinessesFromDeposits(
  depositRecords: DepositRecord[]
): Business[] {
  const businessMap = new Map<string, {
    name: string;
    manager: string;
    lastReservationDate: string;
    guro: number;
    cheongdam: number;
    bangbae: number;
  }>();

  depositRecords.forEach(record => {
    if (!record.businessName) return;

    const key = record.businessName;
    const existing = businessMap.get(key) || {
      name: record.businessName,
      manager: record.manager || '',
      lastReservationDate: record.receiptDate,
      guro: 0,
      cheongdam: 0,
      bangbae: 0,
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

    // 최종예약일 업데이트 (가장 최근 날짜)
    if (record.receiptDate > existing.lastReservationDate) {
      existing.lastReservationDate = record.receiptDate;
    }

    // 담당자 업데이트 (첫 번째 담당자 사용, 빈 경우 유지)
    if (record.manager && !existing.manager) {
      existing.manager = record.manager;
    }

    businessMap.set(key, existing);
  });

  // Business 배열로 변환
  return Array.from(businessMap.values()).map((business, index) => ({
    id: `business-${index + 1}`,
    name: business.name,
    manager: business.manager,
    lastReservationDate: business.lastReservationDate,
    guro: business.guro,
    cheongdam: business.cheongdam,
    bangbae: business.bangbae,
    total: business.guro + business.cheongdam + business.bangbae,
  }));
}

// 쉼표가 포함된 숫자 문자열 또는 숫자를 숫자로 변환
// 엑셀 업로드 시 number 타입이 올 수도 있으므로 string | number 모두 처리
export function parseNumber(value: string | number | null | undefined): number {
  // null, undefined, 빈 문자열 처리
  if (value === null || value === undefined || value === '') return 0;
  
  // 이미 숫자 타입이면 그대로 반환
  if (typeof value === 'number') {
    return isNaN(value) ? 0 : value;
  }
  
  // 문자열인 경우 쉼표와 공백 제거 후 숫자로 변환
  const cleaned = String(value).replace(/[,\s]/g, '');
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? 0 : num;
}
