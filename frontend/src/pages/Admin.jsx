import { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import ProtectedRoute from '../components/ProtectedRoute';
import { adminApi } from '../api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

function AdminContent() {
  const [stats, setStats] = useState(null);
  const [revenueDaily, setRevenueDaily] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      adminApi.stats(7),
      adminApi.revenueDaily(7),
      adminApi.topProducts(5),
    ])
      .then(([s, r, t]) => {
        setStats(s);
        setRevenueDaily(Array.isArray(r) ? r : []);
        setTopProducts(Array.isArray(t) ? t : []);
      })
      .catch((err) => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  }, []);

  const revenueChartData = useMemo(
    () => ({
      labels: revenueDaily.map((r) => r.date),
      datasets: [
        {
          label: 'Revenue (₹)',
          data: revenueDaily.map((r) => r.revenue),
          borderColor: '#ff6b35',
          backgroundColor: 'rgba(255, 107, 53, 0.2)',
          fill: true,
        },
        {
          label: 'Orders',
          data: revenueDaily.map((r) => r.orders),
          borderColor: '#0f3460',
          backgroundColor: 'rgba(15, 52, 96, 0.2)',
          fill: true,
        },
      ],
    }),
    [revenueDaily]
  );

  const topProductsData = useMemo(
    () => ({
      labels: topProducts.map((p) => p.name),
      datasets: [
        {
          label: 'Units Sold',
          data: topProducts.map((p) => p.sales),
          backgroundColor: [
            'rgba(255, 107, 53, 0.8)',
            'rgba(15, 52, 96, 0.8)',
            'rgba(22, 33, 62, 0.8)',
            'rgba(107, 114, 128, 0.8)',
            'rgba(26, 26, 46, 0.8)',
          ],
        },
      ],
    }),
    [topProducts]
  );

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-8 text-slate-600">Loading dashboard...</div>;
  if (error) return <div className="max-w-7xl mx-auto px-4 py-8 text-amber-600">{error}</div>;

  const totalSales = stats?.totalSales ?? 0;
  const totalOrders = stats?.totalOrders ?? 0;
  const avgOrderValue = stats?.avgOrderValue ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-slate-500 text-sm">Total Sales</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ₹{Number(totalSales).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-slate-500 text-sm">Total Orders</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-slate-500 text-sm">Avg Order Value</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ₹{Math.round(avgOrderValue).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-slate-500 text-sm">Top Product</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 truncate">
            {topProducts[0]?.name ?? '—'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Revenue & Orders</h3>
          <Line
            data={revenueChartData}
            options={{
              responsive: true,
              plugins: { legend: { position: 'top' } },
            }}
          />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Top Selling Products</h3>
          <Bar
            data={topProductsData}
            options={{
              indexAxis: 'y',
              responsive: true,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  return (
    <ProtectedRoute adminOnly>
      <AdminContent />
    </ProtectedRoute>
  );
}
