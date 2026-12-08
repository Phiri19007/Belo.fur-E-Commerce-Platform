import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginatedResponse, Order } from '../../types/order.types';

interface OrderPaginationProps {
  pagination: PaginatedResponse<Order>['meta'];
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export function OrderPagination({
  pagination,
  disabled = false,
  onPageChange,
}: OrderPaginationProps) {
  if (pagination.last_page <= 1) return null;

  return (
    <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200/70">
      <p className="text-xs text-slate-500">
        Showing page{' '}
        <span className="font-semibold text-slate-900">
          {pagination.current_page}
        </span>{' '}
        of{' '}
        <span className="font-semibold text-slate-900">
          {pagination.last_page}
        </span>{' '}
        ({pagination.total} total orders)
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={pagination.current_page <= 1 || disabled}
          onClick={() => onPageChange(Math.max(1, pagination.current_page - 1))}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <button
          type="button"
          disabled={pagination.current_page >= pagination.last_page || disabled}
          onClick={() =>
            onPageChange(Math.min(pagination.last_page, pagination.current_page + 1))
          }
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}