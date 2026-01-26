# 백엔드 제작 계획

## 1. 기술 스택

| 구분 | 기술 |
|------|------|
| Runtime | Node.js |
| Framework | Next.js API Routes (App Router) |
| ORM | Prisma |
| Database | PostgreSQL |
| 인증 | NextAuth.js (Credentials Provider) |
| 배포 | Vercel + Supabase (DB) |

---

## 2. 데이터베이스 스키마

### 2.1 User (사용자)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (UUID) | PK |
| name | String | 사용자 이름 |
| email | String | 로그인 이메일 |
| password | String | 해시된 비밀번호 |
| role | Enum (ADMIN, USER) | 역할 |
| createdAt | DateTime | 생성일 |

### 2.2 Business (사업장)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (UUID) | PK |
| name | String | 사업자명 |
| manager | String | 담당자 |
| lastReservationDate | DateTime | 최종예약일 |
| guro | Int | 구로 금액 |
| bangbae | Int | 방배 금액 |
| cheongdam | Int | 청담 금액 |
| total | Int | 합계 (계산 필드) |
| memo | String? | 메모 (선택) |
| createdAt | DateTime | 생성일 |
| updatedAt | DateTime | 수정일 |

### 2.3 MonthlyDetail (월별 상세 내역)
> 프론트엔드의 `MonthlyDetail` 타입과 동일. 월별 미수금 상세 내역 관리.

| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (UUID) | PK |
| businessId | String (FK) | 사업장 ID |
| batchId | String? | 배치/그룹 태그 (입금 추가 시 생성) |
| month | String | 월 (예: "2026-01") |
| guro | Int | 구로 금액 |
| cheongdam | Int | 청담 금액 |
| bangbae | Int | 방배 금액 |
| expectedPaymentDate | DateTime | 입금예정일 |
| total | Int | 합계 |
| guroInvoiceDate | DateTime? | 구로 계산서 발급일 |
| cheongdamInvoiceDate | DateTime? | 청담 계산서 발급일 |
| bangbaeInvoiceDate | DateTime? | 방배 계산서 발급일 |
| guroPaymentDate | DateTime? | 구로 입금일 |
| cheongdamPaymentDate | DateTime? | 청담 입금일 |
| bangbaePaymentDate | DateTime? | 방배 입금일 |
| isPaid | Boolean | 입금 완료 여부 |
| isConfirmed | Boolean | 영업자 확인 여부 |
| createdAt | DateTime | 생성일 |
| updatedAt | DateTime | 수정일 |

### 2.4 DepositRecord (입금 내역)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (UUID) | PK |
| batchId | String? | 배치/그룹 태그 (MonthlyDetail.batchId와 매칭) |
| receiptDate | DateTime | 검진일 |
| hospital | String | 병원 ('구로', '청담', '방배') |
| businessName | String | 사업장명 |
| requestAmount | Int | 실 입금요청금액 |
| discount | Int | 감액 (연초/새해/직원소개) |
| companyReceipt | Int | 회사 수령 금액 |
| employeeType | String | 직원/가족 구분 ('직원', '가족', '') |
| manager | String | 담당자 |
| createdAt | DateTime | 생성일 |

### 2.5 Notification (알림)
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (UUID) | PK |
| userId | String (FK) | 대상 사용자 ID |
| message | String | 알림 메시지 |
| isRead | Boolean | 읽음 여부 |
| createdAt | DateTime | 생성일 |

---

## 3. API 엔드포인트

### 3.1 인증
| Method | Path | 설명 |
|--------|------|------|
| POST | /api/auth/login | 로그인 |
| POST | /api/auth/logout | 로그아웃 |
| GET | /api/auth/me | 현재 사용자 정보 |

### 3.2 사업장
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/businesses | 사업장 목록 조회 |
| GET | /api/businesses/:id | 사업장 상세 조회 |
| POST | /api/businesses | 사업장 등록 |
| PUT | /api/businesses/:id | 사업장 수정 |
| DELETE | /api/businesses/:id | 사업장 삭제 |

### 3.3 월별 상세 내역
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/monthly-details?businessId=xxx | 사업장별 내역 조회 |
| POST | /api/monthly-details | 내역 등록 |
| PUT | /api/monthly-details/:id | 내역 수정 (날짜 입력 포함) |
| PATCH | /api/monthly-details/:id/paid | 입금처리 |
| PATCH | /api/monthly-details/:id/confirm | 영업자 확인 |
| DELETE | /api/monthly-details/:id | 내역 삭제 |

### 3.4 입금 내역
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/deposits?batchId=xxx | batchId로 입금 내역 조회 |
| POST | /api/deposits | 입금 내역 추가 |
| PUT | /api/deposits/:id | 입금 내역 수정 |
| DELETE | /api/deposits/:id | 입금 내역 삭제 |

### 3.5 알림
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/notifications | 내 알림 목록 |
| PATCH | /api/notifications/:id/read | 읽음 처리 |

### 3.6 대시보드
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/dashboard/summary | 요약 카드 데이터 (총 사업장, 총 미수금, 이번 달 예정, 입금 완료) |

---

## 4. 비즈니스 로직

### 4.1 입금처리 (`PATCH /api/monthly-details/:id/paid`)
1. `isPaid`를 `true`로 변경
2. 모든 병원 `paymentDate`에 현재 날짜 설정
3. 해당 사업장의 `total` 재계산 (미납 합계)
4. 알림 생성: "{사업장명} 입금 처리가 완료되었습니다."

### 4.2 영업자 확인 (`PATCH /api/monthly-details/:id/confirm`)
1. `isConfirmed`를 `true`로 변경
2. 알림 생성: "{사업장명} 영업자 확인이 완료되었습니다."

### 4.3 날짜 수정 (`PUT /api/monthly-details/:id`)
- 개별 병원별 계산서 발급일, 입금일 수정 가능
- 입금예정일 수정 가능
- 프론트엔드의 "일괄입력" 로직은 클라이언트에서 처리 (API에는 최종 값만 전달)

### 4.4 사업장 합계 자동 계산
- `MonthlyDetail` 변경 시 관련 `Business`의 `total` 자동 재계산
- `total = 미납(isPaid=false) 상태인 MonthlyDetail들의 total 합`

---

## 5. 프론트엔드 마이그레이션 작업

### 5.1 데이터 페칭 교체
| 현재 (목업) | 변경 후 |
|-------------|---------|
| `mockBusinesses` import | `GET /api/businesses` fetch |
| `mockMonthlyDetails` import | `GET /api/monthly-details` fetch |
| `mockDepositRecords` import | `GET /api/deposits` fetch |
| `mockNotifications` import | `GET /api/notifications` fetch |
| `localStorage` 인증 | NextAuth.js 세션 |

### 5.2 상태 관리 교체
| 현재 | 변경 후 |
|------|---------|
| `useState` + 로컬 상태 | SWR 또는 React Query로 서버 상태 관리 |
| `handleMarkAsPaid` 로컬 업데이트 | API 호출 후 revalidate |
| `handleMarkAsConfirmed` 로컬 업데이트 | API 호출 후 revalidate |
| `handleUpdateDetail` 로컬 업데이트 | API 호출 (debounce 적용) |

### 5.3 상세내역 페이지 (`/deposit`)
- URL 쿼리 `?detailId=xxx&businessId=xxx` 기반 필터링
- `GET /api/deposits?batchId=xxx`로 해당 기간의 입금 내역만 조회
- 입금 내역 추가/수정/삭제 API 연동

---

## 6. 권한 관리

| 역할 | 권한 |
|------|------|
| ADMIN | 모든 기능 접근, 사업장 CRUD, 사용자 관리 |
| USER | 담당 사업장 조회, 날짜 입력, 입금처리 요청 |

- 영업자 확인(`isConfirmed`)은 ADMIN만 가능
- 입금처리(`isPaid`)는 ADMIN만 가능
- 날짜 입력(계산서 발급일, 입금일, 입금예정일)은 USER/ADMIN 모두 가능

---

## 7. 구현 우선순위

### 완료된 작업 ✅
| 작업 | 상태 |
|------|------|
| 프론트엔드 UI 전체 구현 | ✅ 완료 |
| 타입 정의 (`/src/types/index.ts`) | ✅ 완료 |
| Mock 데이터 시스템 | ✅ 완료 |
| localStorage 기반 데이터 저장 | ✅ 완료 |
| 로그인 페이지 (Mock 인증) | ✅ 완료 |
| 대시보드 페이지 | ✅ 완료 |
| 입금 관리 페이지 | ✅ 완료 |
| 검색/필터/정렬 기능 | ✅ 완료 |

### 백엔드 구현 우선순위
| 순서 | 작업 | 의존성 |
|------|------|--------|
| 1 | DB 스키마 설계 + Prisma 마이그레이션 | - |
| 2 | 인증 API (NextAuth.js) | 1 |
| 3 | 사업장 CRUD API | 1 |
| 4 | 월별 상세 내역 API | 3 |
| 5 | 입금 내역 API | 4 |
| 6 | 알림 API | 2 |
| 7 | 대시보드 요약 API | 3, 4 |
| 8 | 프론트엔드 데이터 페칭 교체 | 2~7 |
| 9 | 권한 미들웨어 적용 | 2 |
| 10 | 입금 내역 상세 페이지 API 연동 | 5, 8 |
