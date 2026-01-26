'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Business, MonthlyDetail } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface MonthlyDetailPanelProps {
  business: Business | null;
  details: MonthlyDetail[];
  onMarkAsPaid: (detailId: string) => void;
  onMarkAsConfirmed: (detailId: string) => void;
  onUpdateDetail: (detailId: string, field: keyof MonthlyDetail, value: string) => void;
}

export default function MonthlyDetailPanel({
  business,
  details,
  onMarkAsPaid,
  onMarkAsConfirmed,
  onUpdateDetail,
}: MonthlyDetailPanelProps) {
  const router = useRouter();
  const [batchInvoice, setBatchInvoice] = useState<Record<string, boolean>>({});
  const [batchPayment, setBatchPayment] = useState<Record<string, boolean>>({});

  const handleInvoiceDateChange = (detailId: string, hospital: 'guro' | 'cheongdam' | 'bangbae', value: string) => {
    const field = `${hospital}InvoiceDate` as keyof MonthlyDetail;
    onUpdateDetail(detailId, field, value);
    if (batchInvoice[detailId]) {
      if (hospital !== 'guro') onUpdateDetail(detailId, 'guroInvoiceDate', value);
      if (hospital !== 'cheongdam') onUpdateDetail(detailId, 'cheongdamInvoiceDate', value);
      if (hospital !== 'bangbae') onUpdateDetail(detailId, 'bangbaeInvoiceDate', value);
    }
  };

  const handlePaymentDateChange = (detailId: string, hospital: 'guro' | 'cheongdam' | 'bangbae', value: string) => {
    const field = `${hospital}PaymentDate` as keyof MonthlyDetail;
    onUpdateDetail(detailId, field, value);
    if (batchPayment[detailId]) {
      if (hospital !== 'guro') onUpdateDetail(detailId, 'guroPaymentDate', value);
      if (hospital !== 'cheongdam') onUpdateDetail(detailId, 'cheongdamPaymentDate', value);
      if (hospital !== 'bangbae') onUpdateDetail(detailId, 'bangbaePaymentDate', value);
    }
  };

  if (!business) {
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-8 flex items-center justify-center min-h-[400px]">
        <p className="text-gray-400 text-center text-sm">
          좌측 테이블에서 사업장을 선택하면<br />
          상세 내역을 확인할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
      <div className="px-5 py-3 border-b border-gray-100 flex justify-between items-center">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">
            {business.name} - 사업장별 상세 내역
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            담당자: {business.manager}
          </p>
        </div>
        <button
          onClick={() => router.push(`/deposit?businessName=${encodeURIComponent(business.name)}`)}
          className="px-3 py-1.5 bg-[#1B2559] hover:bg-[#2a3a7a] text-white text-xs font-medium rounded-lg transition-colors"
        >
          입금내역 추가
        </button>
      </div>

      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table className="w-full min-w-[700px]">
          <thead className="sticky top-0 bg-white z-10">
            <tr className="border-b border-gray-200">
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 whitespace-nowrap">
                구분
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                구로
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                청담
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                방배
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500 whitespace-nowrap">
                입금예정일
              </th>
              <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 whitespace-nowrap">
                합계
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500 whitespace-nowrap">
                상세내역
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500 whitespace-nowrap">
                상태
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500 whitespace-nowrap">
                영업자
              </th>
            </tr>
          </thead>
          <tbody>
            {details.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-sm">
                  등록된 내역이 없습니다.
                </td>
              </tr>
            ) : (
              details.map((detail, index) => (
                <>
                  {/* 구분선: 첫 번째 항목 제외 */}
                  {index > 0 && (
                    <tr key={`${detail.id}-separator`}>
                      <td colSpan={9} className="h-2 bg-gray-100 border-y border-gray-200"></td>
                    </tr>
                  )}
                  {/* 금액 행 */}
                  <tr
                    key={`${detail.id}-amount`}
                    className={detail.isConfirmed ? 'bg-green-50/50' : ''}
                  >
                    <td className="px-3 py-2.5 text-sm font-medium text-gray-900 whitespace-nowrap">
                      {detail.month}
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      {formatCurrency(detail.guro)}
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      {formatCurrency(detail.cheongdam)}
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      {formatCurrency(detail.bangbae)}
                    </td>
                    <td className="px-3 py-2.5 text-sm text-center text-gray-500 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.expectedPaymentDate}
                        onChange={(e) => onUpdateDetail(detail.id, 'expectedPaymentDate', e.target.value)}
                        className="text-sm text-gray-500 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer text-center w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right font-semibold text-[#1B2559] whitespace-nowrap">
                      {formatCurrency(detail.total)}
                    </td>
                    <td className="px-2 py-2.5 text-center" rowSpan={3}>
                      <button
                        onClick={() => {
                          const params = new URLSearchParams({
                            detailId: detail.id,
                            businessId: detail.businessId
                          });
                          if (detail.batchId) {
                            params.set('batchId', detail.batchId);
                          }
                          router.push(`/deposit?${params.toString()}`);
                        }}
                        className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium text-[#1B2559] hover:bg-blue-50 transition-colors whitespace-nowrap underline"
                      >
                        상세보기
                      </button>
                    </td>
                    <td className="px-2 py-2.5 text-center" rowSpan={3}>
                      {detail.isPaid ? (
                        <span className="inline-flex items-center justify-center px-2 py-1 rounded-full text-[10px] font-medium bg-green-100 text-green-700 leading-tight text-center">
                          입금<br />완료
                        </span>
                      ) : (
                        <button
                          onClick={() => onMarkAsPaid(detail.id)}
                          className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium bg-[#1B2559] text-white hover:bg-[#2a3a7a] transition-colors whitespace-nowrap"
                        >
                          입금처리
                        </button>
                      )}
                    </td>
                    <td className="px-2 py-2.5 text-center" rowSpan={3}>
                      {detail.isConfirmed ? (
                        <span className="inline-flex items-center justify-center px-2 py-1 rounded-full text-[10px] font-medium bg-blue-100 text-blue-700 leading-tight text-center">
                          확인<br />완료
                        </span>
                      ) : (
                        <button
                          onClick={() => onMarkAsConfirmed(detail.id)}
                          className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium bg-gray-200 text-gray-600 hover:bg-gray-300 transition-colors whitespace-nowrap"
                        >
                          미확인
                        </button>
                      )}
                    </td>
                  </tr>
                  {/* 계산서 발급일 행 */}
                  <tr
                    key={`${detail.id}-invoice`}
                    className={detail.isConfirmed ? 'bg-green-50/50' : ''}
                  >
                    <td className="px-3 py-2.5 text-sm text-gray-600 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>계산서 발급일</span>
                        <label className="flex items-center gap-0.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={batchInvoice[detail.id] || false}
                            onChange={(e) => setBatchInvoice(prev => ({ ...prev, [detail.id]: e.target.checked }))}
                            className="w-3 h-3 accent-[#1B2559]"
                          />
                          <span className="text-[10px] text-gray-400">일괄</span>
                        </label>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.guroInvoiceDate || ''}
                        onChange={(e) => handleInvoiceDateChange(detail.id, 'guro', e.target.value)}
                        className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.cheongdamInvoiceDate || ''}
                        onChange={(e) => handleInvoiceDateChange(detail.id, 'cheongdam', e.target.value)}
                        className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.bangbaeInvoiceDate || ''}
                        onChange={(e) => handleInvoiceDateChange(detail.id, 'bangbae', e.target.value)}
                        className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-center text-gray-500 whitespace-nowrap">
                      -
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      -
                    </td>
                  </tr>
                  {/* 입금일 행 */}
                  <tr
                    key={`${detail.id}-payment`}
                    className={detail.isConfirmed ? 'bg-green-50/50' : ''}
                  >
                    <td className="px-3 py-2.5 text-sm text-gray-600 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>입금일</span>
                        <label className="flex items-center gap-0.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={batchPayment[detail.id] || false}
                            onChange={(e) => setBatchPayment(prev => ({ ...prev, [detail.id]: e.target.checked }))}
                            className="w-3 h-3 accent-[#1B2559]"
                          />
                          <span className="text-[10px] text-gray-400">일괄</span>
                        </label>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.guroPaymentDate || ''}
                        onChange={(e) => handlePaymentDateChange(detail.id, 'guro', e.target.value)}
                        className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.cheongdamPaymentDate || ''}
                        onChange={(e) => handlePaymentDateChange(detail.id, 'cheongdam', e.target.value)}
                        className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      <input
                        type="date"
                        value={detail.bangbaePaymentDate || ''}
                        onChange={(e) => handlePaymentDateChange(detail.id, 'bangbae', e.target.value)}
                        className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#1B2559] focus:outline-none cursor-pointer w-[130px]"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-sm text-center text-gray-500 whitespace-nowrap">
                      -
                    </td>
                    <td className="px-3 py-2.5 text-sm text-right text-gray-600 whitespace-nowrap">
                      -
                    </td>
                  </tr>
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 총합계 */}
      <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50">
        <div className="flex justify-between items-center">
          <span className="text-xs font-semibold text-gray-500 uppercase">미납 총계</span>
          <span className="text-base font-bold text-[#1B2559]">
            {formatCurrency(
              details
                .filter(d => !d.isPaid)
                .reduce((sum, d) => sum + d.total, 0)
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

