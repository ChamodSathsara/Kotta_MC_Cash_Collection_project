'use client';

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { reportsApi } from '@/lib/api';
import { DailyReport, PeriodReport } from '@/types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Wallet, Banknote, CreditCard, QrCode, Printer } from 'lucide-react';
import { AuthGuard } from '@/components/shared/AuthGuard';

function lkr(value: number) {
  return `LKR ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function MetricCard({ title, value, icon: Icon, sub }: { title: string; value: string; icon: React.ElementType; sub?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-slate-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {sub && <p className="text-xs text-slate-500">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function PeriodView({ report, bucketLabel }: { report: PeriodReport | null; bucketLabel: string }) {
  if (!report) return null;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Total Revenue" value={lkr(report.totalRevenue)} icon={Wallet} sub={`${report.startDate} → ${report.endDate}`} />
        <MetricCard title="Total Receipts" value={String(report.totalReceipts)} icon={Banknote} />
        <MetricCard title="Periods" value={String(report.buckets.length)} icon={CreditCard} sub={`Grouped by ${bucketLabel.toLowerCase()}`} />
      </div>
      <Card>
        <CardHeader><CardTitle>Breakdown by {bucketLabel}</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{bucketLabel}</TableHead>
                <TableHead className="text-right">Receipts</TableHead>
                <TableHead className="text-right">Cash</TableHead>
                <TableHead className="text-right">Card</TableHead>
                <TableHead className="text-right">QR</TableHead>
                <TableHead className="text-right">Cheque</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.buckets.map((b) => (
                <TableRow key={b.label}>
                  <TableCell className="font-medium">{b.label}</TableCell>
                  <TableCell className="text-right">{b.totalReceipts}</TableCell>
                  <TableCell className="text-right">{lkr(b.totalCash)}</TableCell>
                  <TableCell className="text-right">{lkr(b.totalCard)}</TableCell>
                  <TableCell className="text-right">{lkr(b.totalQR)}</TableCell>
                  <TableCell className="text-right">{lkr(b.totalCheque)}</TableCell>
                  <TableCell className="text-right font-medium">{lkr(b.totalRevenue)}</TableCell>
                </TableRow>
              ))}
              {report.buckets.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center py-4 text-slate-500">No data for this period.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

function ReportsContent() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [daily, setDaily] = useState<DailyReport | null>(null);
  const [loadingDaily, setLoadingDaily] = useState(false);
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [weekly, setWeekly] = useState<PeriodReport | null>(null);
  const [monthly, setMonthly] = useState<PeriodReport | null>(null);
  const [annual, setAnnual] = useState<PeriodReport | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    try { setLoading(true); await fn(); }
    catch (err: any) { toast.error('Failed to load report', { description: err.message }); }
    finally { setLoading(false); }
  };

  const fetchDaily = async () => {
    try { setLoadingDaily(true); setDaily(await reportsApi.getDaily(date)); }
    catch (err: any) { toast.error('Failed to load report', { description: err.message }); }
    finally { setLoadingDaily(false); }
  };

  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reports <span className="text-base font-normal text-slate-400">/ වාර්තා</span>
          </h1>
          <p className="text-slate-500">View revenue and transaction reports.</p>
        </div>
        <Button variant="outline" onClick={() => window.print()} className="print:hidden">
          <Printer className="w-4 h-4 mr-2" /> Export PDF
        </Button>
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="print:hidden">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="annual">Annual</TabsTrigger>
        </TabsList>

        {/* DAILY */}
        <TabsContent value="daily" className="space-y-6 mt-6">
          <Card className="print:hidden">
            <CardHeader><CardTitle>Daily Report</CardTitle><CardDescription>Select a date to view the daily summary.</CardDescription></CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date</label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <Button onClick={fetchDaily} disabled={loadingDaily}>{loadingDaily ? 'Loading...' : 'Generate Report'}</Button>
              </div>
            </CardContent>
          </Card>
          {daily && (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard title="Total Revenue" value={lkr(daily.totalRevenue)} icon={Wallet} sub={`${daily.totalReceipts} receipts`} />
                <MetricCard title="Cash" value={lkr(daily.totalCash)} icon={Banknote} />
                <MetricCard title="Card" value={lkr(daily.totalCard)} icon={CreditCard} />
                <MetricCard title="QR Payment" value={lkr(daily.totalQR)} icon={QrCode} />
              </div>
              <Card>
                <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Schedule</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Receipts</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {daily.categoryBreakdown.map((cat) => (
                        <TableRow key={cat.categoryId}>
                          <TableCell className="font-medium">{cat.scheduleNumber}</TableCell>
                          <TableCell>{cat.categoryName}</TableCell>
                          <TableCell className="text-right">{cat.totalReceipts}</TableCell>
                          <TableCell className="text-right font-medium">{lkr(cat.totalAmount)}</TableCell>
                        </TableRow>
                      ))}
                      {daily.categoryBreakdown.length === 0 && (
                        <TableRow><TableCell colSpan={4} className="text-center py-4 text-slate-500">No data for this date.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* WEEKLY */}
        <TabsContent value="weekly" className="space-y-6 mt-6">
          <Card className="print:hidden">
            <CardHeader><CardTitle>Weekly Report</CardTitle><CardDescription>7-day report starting from the chosen date.</CardDescription></CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date</label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <Button disabled={loading} onClick={() => run(async () => setWeekly(await reportsApi.getWeekly(startDate)))}>
                  {loading ? 'Loading...' : 'Generate Report'}
                </Button>
              </div>
            </CardContent>
          </Card>
          <PeriodView report={weekly} bucketLabel="Day" />
        </TabsContent>

        {/* MONTHLY */}
        <TabsContent value="monthly" className="space-y-6 mt-6">
          <Card className="print:hidden">
            <CardHeader><CardTitle>Monthly Report</CardTitle><CardDescription>Full-month report grouped by day.</CardDescription></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 items-end">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Month</label>
                  <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
                    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {months.map((m, i) => <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Year</label>
                  <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button disabled={loading} onClick={() => run(async () => setMonthly(await reportsApi.getMonthly(year, month)))}>
                  {loading ? 'Loading...' : 'Generate Report'}
                </Button>
              </div>
            </CardContent>
          </Card>
          <PeriodView report={monthly} bucketLabel="Day" />
        </TabsContent>

        {/* ANNUAL */}
        <TabsContent value="annual" className="space-y-6 mt-6">
          <Card className="print:hidden">
            <CardHeader><CardTitle>Annual Report</CardTitle><CardDescription>Full-year report grouped by month.</CardDescription></CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Year</label>
                  <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button disabled={loading} onClick={() => run(async () => setAnnual(await reportsApi.getAnnual(year)))}>
                  {loading ? 'Loading...' : 'Generate Report'}
                </Button>
              </div>
            </CardContent>
          </Card>
          <PeriodView report={annual} bucketLabel="Month" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <AuthGuard allowedRoles={['ADMIN', 'MANAGER']}>
      <ReportsContent />
    </AuthGuard>
  );
}
