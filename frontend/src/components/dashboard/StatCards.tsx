import { useEffect, useMemo, useState } from 'react';

import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from 'lucide-react';

import { useProductStore } from '../../stores/productStore';
import { orderService } from '../../services/order';
import { customerService } from '../../services/customerService';

import type { Order } from '../../types/order.types';
import type { CustomerRecord } from '../../types/customer.types';

interface StatItem {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: typeof DollarSign;
}

function StatCards() {
  // Product store
  const products = useProductStore((state) => state.products);
  const productLoading = useProductStore((state) => state.loading);
  const fetchProducts = useProductStore((state) => state.fetchProducts);

  // Orders and customers fetched directly through admin services
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [customersLoading, setCustomersLoading] = useState(true);

  // Fetch dashboard data
  useEffect(() => {
    let mounted = true;

    const loadDashboardData = async () => {
      try {
        setOrdersLoading(true);
        setCustomersLoading(true);

        await fetchProducts({
          per_page: 50,
          sort: 'latest',
        });

        const [ordersResponse, customersResponse] = await Promise.all([
          orderService.getAdminOrders(1, 1000),
          (
            customerService.getCustomers as (
              page?: number,
              perPage?: number
            ) => Promise<{ data: CustomerRecord[] }>
          )(1, 1000),
        ]);

        if (mounted) {
          setOrders(ordersResponse.data);
          setCustomers(customersResponse.data ?? []);
        }
      } catch (error: unknown) {
        const apiErr = error as {
          response?: { data?: unknown; status?: number };
        };
        console.error('API response:', apiErr.response?.data);
        console.error('HTTP status:', apiErr.response?.status);
      } finally {
        if (mounted) {
          setOrdersLoading(false);
          setCustomersLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      mounted = false;
    };
  }, [fetchProducts]);

  // Calculate statistics
  const stats = useMemo<StatItem[]>(() => {
    // 1. Total Revenue (paid orders only)
    const totalRevenue = orders
      .filter((order) => order.payment_status === 'paid')
      .reduce((total, order) => {
        return total + Number(order.total || 0);
      }, 0);

    // 2. Active Orders
    const activeOrders = orders.filter((order) =>
      ['pending', 'processing', 'shipped'].includes(order.status)
    ).length;

    // 3. Low Stock Items
    const lowStockItems = products.filter(
      (product) => product.stock_quantity <= 5
    ).length;

    // 4. New Customers (unverified email)
    const newCustomers = customers.filter(
      (customer) => !customer.email_verified_at
    ).length;

    return [
      {
        label: 'Total Revenue',
        value: `$${totalRevenue.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        change: 'Paid orders',
        isPositive: true,
        icon: DollarSign,
      },
      {
        label: 'Active Orders',
        value: String(activeOrders),
        change: 'Current orders',
        isPositive: true,
        icon: ShoppingBag,
      },
      {
        label: 'Low Stock Items',
        value: String(lowStockItems),
        change: '5 or fewer left',
        isPositive: false,
        icon: Package,
      },
      {
        label: 'New Customers',
        value: String(newCustomers),
        change: 'Unverified accounts',
        isPositive: true,
        icon: Users,
      },
    ];
  }, [orders, products, customers]);

  const loading = productLoading || ordersLoading || customersLoading;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="bg-white border border-slate-200 rounded-2xl p-5 transition-colors hover:border-slate-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {stat.label}
              </span>

              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700">
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-2">
              <p className="text-xl font-bold text-slate-950 tracking-tight">
                {stat.value}
              </p>

              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-lg ${
                  stat.isPositive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {stat.isPositive ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}

                {stat.change}
              </span>
            </div>

            {loading && (
              <div className="mt-2 flex items-center gap-1 text-slate-400">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span className="text-[10px]">Updating...</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default StatCards;