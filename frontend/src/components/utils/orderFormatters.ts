import type { OrderStatus } from '../../types/order.types';

export const formatCurrency = (amount: number | string) => {
  const numeric = Number(amount ?? 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number.isNaN(numeric) ? 0 : numeric);
};

export const formatOrderDate = (isoDate: string) => {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const CANCELLABLE_ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
];

export const canCancelOrder = (status: OrderStatus): boolean => {
  return CANCELLABLE_ORDER_STATUSES.includes(status);
};