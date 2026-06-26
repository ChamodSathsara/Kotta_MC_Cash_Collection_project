'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Banknote, CreditCard, QrCode, Receipt as ReceiptIcon, Wallet, TrendingUp, Calendar, Clock, Users, Activity, ShieldCheck, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { daySessionApi, reportsApi, receiptsApi } from '@/lib/api';
import { format } from 'date-fns';
import { Receipt } from '@/types';
import { toast } from 'sonner';

// ─── Metric Card ─────────────────────────────────────────────────────────────

function MetricCard({ title, value, icon: Icon, sub, accent = 'text-slate-600' }: {
  title: string; value: string; icon: React.ElementType; sub?: string; accent?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${accent}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function lkr(n: number) {
  return `LKR ${n.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
}

// ─── CASHIER DASHBOARD ───────────────────────────────────────────────────────

function CashierDashboard() {
  const [session, setSession] = useState<any>(null);
  const [recentReceipts, setRecentReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, r] = await Promise.all([
          daySessionApi.getToday(),
          receiptsApi.getAll({ page: 1, pageSize: 5 }),
        ]);
        setSession(s);
        setRecentReceipts(r.items);
      } catch (err: any) {
        toast.error('Failed to load dashboard', { description: err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartData = session?.categoryBreakdown?.map((c: any) => ({ name: c.scheduleNumber, amount: c.totalAmount || 0 })) || [];

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Cashier Dashboard</h1>
          <Badge className={session?.status === 'OPEN' ? 'bg-emerald-600' : 'bg-slate-400'}>
            {session?.status === 'OPEN' ? 'Day Open' : 'Day Closed'}
          </Badge>
        </div>
        <p className="text-slate-500">Your current shift summary — {format(new Date(), 'MMMM d, yyyy')}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Today's Revenue" value={lkr(session?.totalRevenue || 0)} icon={Wallet} sub={`${session?.totalReceipts || 0} receipts`} accent="text-emerald-600" />
        <MetricCard title="Cash Collected" value={lkr(session?.totalCash || 0)} icon={Banknote} accent="text-green-600" />
        <MetricCard title="Card Payments" value={lkr(session?.totalCard || 0)} icon={CreditCard} accent="text-blue-600" />
        <MetricCard title="QR Payments" value={lkr(session?.totalQR || 0)} icon={QrCode} accent="text-purple-600" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader><CardTitle>Revenue by Category</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `Rs.${v}`} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Receipts</CardTitle>
            <CardDescription>Latest transactions you entered</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentReceipts.map((r) => (
                <div key={r.receiptId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-slate-100 rounded-full">
                      <ReceiptIcon className="h-3.5 w-3.5 text-slate-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{r.receiptNumber}</p>
                      <p className="text-xs text-slate-500">{r.scheduleNumber} • {r.paymentMethodName}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium">{lkr(r.amount)}</span>
                </div>
              ))}
              {recentReceipts.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No receipts yet today.</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session info card */}
      {session && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardHeader>
            <CardTitle className="text-emerald-800 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Session Info
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-emerald-700 font-medium">Started At</p>
                <p className="text-emerald-900">{session.dayStartTime ? format(new Date(session.dayStartTime), 'hh:mm a') : '-'}</p>
              </div>
              <div>
                <p className="text-emerald-700 font-medium">Business Date</p>
                <p className="text-emerald-900">{format(new Date(session.businessDate || new Date()), 'MMM d, yyyy')}</p>
              </div>
              <div>
                <p className="text-emerald-700 font-medium">Total Receipts</p>
                <p className="text-emerald-900 font-semibold">{session.totalReceipts}</p>
              </div>
              <div>
                <p className="text-emerald-700 font-medium">Status</p>
                <Badge className="bg-emerald-600 mt-0.5">{session.status}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── MANAGER DASHBOARD ───────────────────────────────────────────────────────

function ManagerDashboard() {
  const [report, setReport] = useState<any>(null);
  const [recentReceipts, setRecentReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const today = format(new Date(), 'yyyy-MM-dd');
        const [r, rr] = await Promise.all([
          reportsApi.getDaily(today),
          receiptsApi.getAll({ page: 1, pageSize: 8 }),
        ]);
        setReport(r);
        setRecentReceipts(rr.items);
      } catch (err: any) {
        toast.error('Failed to load dashboard', { description: err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartData = report?.categoryBreakdown?.map((c: any) => ({ name: c.categoryName?.substring(0, 12), amount: c.totalAmount || 0, receipts: c.totalReceipts })) || [];

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-blue-600" />
          Manager Dashboard
        </h1>
        <p className="text-slate-500">Today's operations overview — {format(new Date(), 'MMMM d, yyyy')}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Revenue" value={lkr(report?.totalRevenue || 0)} icon={Wallet} sub={`${report?.totalReceipts || 0} transactions`} accent="text-blue-600" />
        <MetricCard title="Cash Collected" value={lkr(report?.totalCash || 0)} icon={Banknote} accent="text-green-600" />
        <MetricCard title="Card Payments" value={lkr(report?.totalCard || 0)} icon={CreditCard} accent="text-indigo-600" />
        <MetricCard title="QR Payments" value={lkr(report?.totalQR || 0)} icon={QrCode} accent="text-violet-600" />
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue by Category</CardTitle>
            <CardDescription>Today's breakdown across all schedules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `Rs.${v}`} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest payment activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentReceipts.map((r) => (
                <div key={r.receiptId} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{r.receiptNumber}</p>
                    <p className="text-xs text-slate-500">{r.categoryName} • {r.enteredByName}</p>
                  </div>
                  <span className="font-medium text-blue-600">{lkr(r.amount)}</span>
                </div>
              ))}
              {recentReceipts.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No transactions today.</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category table */}
      {report?.categoryBreakdown && report.categoryBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {report.categoryBreakdown.map((cat: any) => (
                <div key={cat.categoryId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{cat.scheduleNumber} — {cat.categoryName}</p>
                    <p className="text-xs text-slate-500">{cat.totalReceipts} receipts</p>
                  </div>
                  <p className="font-semibold text-slate-800">{lkr(cat.totalAmount)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── ADMIN DASHBOARD ─────────────────────────────────────────────────────────

function AdminDashboard() {
  const [report, setReport] = useState<any>(null);
  const [recentReceipts, setRecentReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const today = format(new Date(), 'yyyy-MM-dd');
        const [r, rr] = await Promise.all([
          reportsApi.getDaily(today),
          receiptsApi.getAll({ page: 1, pageSize: 10 }),
        ]);
        setReport(r);
        setRecentReceipts(rr.items);
      } catch (err: any) {
        toast.error('Failed to load dashboard', { description: err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartData = report?.categoryBreakdown?.map((c: any) => ({ name: c.scheduleNumber, amount: c.totalAmount || 0 })) || [];

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-purple-600" />
            Admin Dashboard
          </h1>
          <p className="text-slate-500">Full system overview — {format(new Date(), 'MMMM d, yyyy')}</p>
        </div>
        <Badge className="bg-purple-600">Administrator</Badge>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Revenue" value={lkr(report?.totalRevenue || 0)} icon={Wallet} sub={`${report?.totalReceipts || 0} total receipts`} accent="text-purple-600" />
        <MetricCard title="Cash" value={lkr(report?.totalCash || 0)} icon={Banknote} accent="text-green-600" />
        <MetricCard title="Card" value={lkr(report?.totalCard || 0)} icon={CreditCard} accent="text-blue-600" />
        <MetricCard title="QR + Cheque" value={lkr((report?.totalQR || 0) + (report?.totalCheque || 0))} icon={Activity} accent="text-orange-600" />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-purple-600" />
              Revenue by Schedule
            </CardTitle>
            <CardDescription>Today's revenue per revenue schedule</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `Rs.${v}`} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="amount" fill="#9333ea" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {recentReceipts.map((r) => (
                <div key={r.receiptId} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${r.isVoided ? 'bg-red-500' : 'bg-green-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.receiptNumber}</p>
                    <p className="text-xs text-slate-500">{r.enteredByName} • {r.paymentMethodName}</p>
                  </div>
                  <span className="text-sm font-semibold">{lkr(r.amount)}</span>
                </div>
              ))}
              {recentReceipts.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No receipts today.</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full category breakdown */}
      {report?.categoryBreakdown && report.categoryBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Full Category Report — Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-2">
              {report.categoryBreakdown.map((cat: any) => (
                <div key={cat.categoryId} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
                  <div>
                    <p className="font-medium text-sm">{cat.scheduleNumber}</p>
                    <p className="text-xs text-slate-500">{cat.categoryName} • {cat.totalReceipts} receipts</p>
                  </div>
                  <p className="font-bold text-purple-700">{lkr(cat.totalAmount)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return <DashboardSkeleton />;
  if (user.role === 'CASHIER') return <CashierDashboard />;
  if (user.role === 'MANAGER') return <ManagerDashboard />;
  return <AdminDashboard />;
}
