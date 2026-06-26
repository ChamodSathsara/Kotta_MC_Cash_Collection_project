'use client';

import React, { useEffect, useState } from 'react';
import { receiptsApi } from '@/lib/api';
import { Receipt } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const res = await receiptsApi.getAll({ page: 1, pageSize: 50 });
        setReceipts(res.items);
      } catch (err: any) {
        toast.error('Failed to load receipts', { description: err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Receipts</h1>
        <p className="text-slate-500">View and manage all transaction receipts.</p>
      </div>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Receipt No</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {[...Array(7)].map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}
              </TableRow>
            )) : receipts.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">No receipts found.</TableCell></TableRow>
            ) : receipts.map((r) => (
              <TableRow key={r.receiptId}>
                <TableCell className="font-medium">{r.receiptNumber}</TableCell>
                <TableCell>{format(new Date(r.transactionDate), 'MMM d, yyyy')}</TableCell>
                <TableCell>{r.scheduleNumber} - {r.categoryName}</TableCell>
                <TableCell>{r.paymentMethodName}</TableCell>
                <TableCell className="text-right font-medium">LKR {r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                <TableCell>
                  {r.isVoided
                    ? <Badge variant="destructive">Voided</Badge>
                    : <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Valid</Badge>
                  }
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => router.push(`/receipts/${r.receiptId}`)}>View</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
