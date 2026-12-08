import { useEffect, useState } from 'react';
import {
  Mail,
  MapPin,
  Users,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

import { customerService } from '../../services/customerService';
import { useToastStore } from '../../stores/toastStore';

import type { CustomerRecord } from '../../types/customer.types';

function CustomersTab() {
  const showToast = useToastStore((state) => state.showToast);

  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await customerService.getCustomers(currentPage);

      setCustomers(response.data);
      setCurrentPage(response.current_page);
      setLastPage(response.last_page);
      setTotalCustomers(response.total);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
      setError('Unable to load customers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handleVerifyEmail = async (customer: CustomerRecord) => {
    if (customer.email_verified_at || verifyingId === customer.id) return;

    try {
      setVerifyingId(customer.id);

      const verifyFn = (
        customerService as unknown as {
          verifyEmail?: (id: number) => Promise<CustomerRecord | { data?: CustomerRecord }>;
        }
      ).verifyEmail;

      if (!verifyFn) {
        throw new Error('verifyEmail is not defined on customerService.');
      }

      const result = await verifyFn(customer.id);
      const updatedCustomer =
        result && typeof result === 'object' && 'data' in result && result.data
          ? result.data
          : (result as CustomerRecord | undefined);

      const verifiedTimestamp =
        updatedCustomer?.email_verified_at || new Date().toISOString();

      setCustomers((prev) =>
        prev.map((item) =>
          item.id === customer.id
            ? {
                ...item,
                ...(updatedCustomer ?? {}),
                email_verified_at: verifiedTimestamp,
              }
            : item
        )
      );

      showToast(`Verified email for ${customer.email}.`, 'success');
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const message =
        apiErr.response?.data?.message ||
        apiErr.message ||
        `Failed to verify email for ${customer.email}.`;

      showToast(message, 'error');
    } finally {
      setVerifyingId(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return `$${Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Customer Directory
          </h2>

          <p className="text-xs text-slate-400 mt-0.5">
            Registered buyers, shipping regions, and lifetime value
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
            <Users className="w-4 h-4" />
            {totalCustomers} Customers
          </div>

          <button
            type="button"
            onClick={fetchCustomers}
            disabled={loading}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
            title="Refresh customers"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-12 flex flex-col items-center justify-center">
          <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
          <p className="text-xs text-slate-400 mt-3">
            Loading customers...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="py-10 text-center">
          <p className="text-sm text-red-500">{error}</p>

          <button
            type="button"
            onClick={fetchCustomers}
            className="mt-3 text-xs font-semibold text-slate-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Customer Table */}
      {!loading && !error && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/50">
                  <th className="py-3.5 px-5">Client</th>
                  <th className="py-3.5 px-5">Location</th>
                  <th className="py-3.5 px-5">Orders</th>
                  <th className="py-3.5 px-5">Lifetime Value</th>
                  <th className="py-3.5 px-5">Joined</th>
                  <th className="py-3.5 px-5 text-right">Email Verification</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-xs">
                {customers.map((customer) => {
                  const isVerified = Boolean(customer.email_verified_at);
                  const isVerifying = verifyingId === customer.id;

                  return (
                    <tr
                      key={customer.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Client */}
                      <td className="py-4 px-5">
                        <p className="font-bold text-slate-900">
                          {customer.name}
                        </p>

                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3" />
                          {customer.email}
                        </p>
                      </td>

                      {/* Location */}
                      <td className="py-4 px-5 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {customer.location || 'N/A'}
                        </span>
                      </td>

                      {/* Orders */}
                      <td className="py-4 px-5 font-semibold text-slate-800">
                        {customer.orders_count}
                      </td>

                      {/* Lifetime Value */}
                      <td className="py-4 px-5 font-bold text-slate-950">
                        {formatCurrency(customer.total_spent)}
                      </td>

                      {/* Joined */}
                      <td className="py-4 px-5 text-slate-500">
                        {formatDate(customer.created_at)}
                      </td>

                      {/* Email Verification Action */}
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isVerifying}
                            onClick={() => handleVerifyEmail(customer)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-800 hover:border-slate-950 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                          >
                            {isVerifying ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            )}
                            <span>
                              {isVerifying ? 'Verifying...' : 'Verify Email'}
                            </span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {/* Empty State */}
                {customers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-slate-400"
                    >
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />

                      <p className="font-medium">
                        No customers found
                      </p>

                      <p className="text-[11px] mt-1">
                        Registered customers will appear here.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between p-5 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Showing {customers.length} of {totalCustomers} customers
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <span className="text-xs text-slate-500 px-2">
                {currentPage} / {lastPage}
              </span>

              <button
                type="button"
                disabled={currentPage >= lastPage}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CustomersTab;