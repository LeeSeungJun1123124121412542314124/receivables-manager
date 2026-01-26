// 미수금 관리 시스템 타입 정의

// 사업장 정보
export interface Business {
  id: string;
  name: string;           // 사업자명
  manager: string;        // 담당자
  lastReservationDate: string;  // 최종예약일
  bangbae: number;        // 방배 금액
  cheongdam: number;      // 청담 금액
  guro: number;           // 구로 금액
  total: number;          // 합계
}

// 월별 상세 내역
export interface MonthlyDetail {
  id: string;
  businessId: string;
  month: string;          // 월 (예: "2026-01")
  batchId?: string;       // 배치/그룹 태그 (입금 추가 시 생성되는 고유 ID)
  guro: number;           // 구로 금액
  cheongdam: number;      // 청담 금액
  bangbae: number;        // 방배 금액
  expectedPaymentDate: string;  // 입금예정일
  total: number;          // 합계
  guroInvoiceDate?: string;      // 구로 계산서 발급일
  cheongdamInvoiceDate?: string;  // 청담 계산서 발급일
  bangbaeInvoiceDate?: string;   // 방배 계산서 발급일
  guroPaymentDate?: string;     // 구로 입금일
  cheongdamPaymentDate?: string; // 청담 입금일
  bangbaePaymentDate?: string;  // 방배 입금일
  isPaid: boolean;        // 입금 완료 여부
  isConfirmed: boolean;   // 영업자 확인 여부
}

// 입금 내역
export interface DepositRecord {
  id: string;
  receiptDate: string;    // 검진일
  hospital: string;       // 병원 (구로, 청담, 방배)
  businessName: string;   // 사업장
  requestAmount: number;  // 실 입금요청금액
  discount: number;       // 감액(연초/새해/직원소개)
  companyReceipt: number; // 회사 수령 명단 불러오기(엑셀)
  employeeType: '직원' | '가족' | '';  // 직원/가족
  manager: string;        // 담당자
  batchId?: string;       // 배치/그룹 태그 (입금 추가 시 할당되는 고유 ID)
  selected?: boolean;     // 선택 여부 (UI용)
}

// 사용자 정보
export interface User {
  id: string;
  name: string;           // 사용자 이름
  role: 'admin' | 'user'; // 역할
}

// 알림
export interface Notification {
  id: string;
  userId: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

// 병원 목록
export type Hospital = '구로' | '청담' | '방배';

export const HOSPITALS: Hospital[] = ['구로', '청담', '방배'];
