# 상세내역 기능 명세

## 개요
MonthlyDetailPanel 테이블의 "상세내역" 컬럼에서 "상세보기" 클릭 시 해당 월별 내역의 입금내역 추가 화면으로 이동합니다.

## 동작 흐름

1. 사용자가 사업장별 상세 내역 테이블에서 특정 월의 "상세보기" 버튼을 클릭
2. `/deposit?detailId={detailId}&businessId={businessId}` 경로로 이동
3. 입금내역 추가 화면에서는 해당 `detailId`에 연결된 입금 내역만 필터링하여 표시

## 구현 필요 사항

### 데이터 연결
- `MonthlyDetail`과 `DepositRecord`를 연결하는 관계 필요
- `DepositRecord`에 `detailId` 필드 추가 또는 `businessId` + `month` 조합으로 필터링
- 현재 mockData에서는 `DepositRecord`에 `detailId` 필드가 없으므로, 실제 구현 시 추가 필요

### 입금내역 추가 화면 (`/deposit`)
- URL 쿼리 파라미터로 전달받은 `detailId`, `businessId`를 기반으로 필터링
- 해당 월별 내역에 대한 입금 기록만 표시
- 새로운 입금 내역 추가 시 해당 `detailId`와 연결되어 저장

### 필터링 로직 (구현 예정)
```typescript
// deposit 페이지에서
const searchParams = useSearchParams();
const detailId = searchParams.get('detailId');
const businessId = searchParams.get('businessId');

// detailId 기반으로 해당 월의 입금 내역만 필터링
const filteredRecords = depositRecords.filter(
  record => record.detailId === detailId
);
```

### DepositRecord 타입 변경 (구현 예정)
```typescript
export interface DepositRecord {
  id: string;
  detailId: string;       // 연결된 MonthlyDetail ID (추가 필요)
  receiptDate: string;
  hospital: string;
  businessName: string;
  requestAmount: number;
  discount: number;
  companyReceipt: number;
  employeeType: string;
  manager: string;
  selected: boolean;
}
```

## 현재 상태
- 목업 단계로 실제 데이터 연결은 미구현
- "상세보기" 클릭 시 `/deposit` 페이지로 이동은 가능하나, 필터링된 데이터 표시는 미구현
