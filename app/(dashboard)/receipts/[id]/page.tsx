'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { receiptsApi } from '@/lib/api';
import { Receipt } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ArrowLeft, Ban } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function ReceiptDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { user } = useAuth();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReceipt = async () => {
    try {
      setLoading(true);
      if (id) setReceipt(await receiptsApi.getById(parseInt(id)));
    } catch (err: any) {
      toast.error('Failed to load receipt', { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReceipt(); }, [id]);

  const handleVoid = async () => {
    const reason = prompt('Enter void reason:');
    if (!reason) return;
    try {
      await receiptsApi.void(parseInt(id), { voidReason: reason });
      toast.success('Receipt voided successfully');
      fetchReceipt();
    } catch (err: any) {
      toast.error('Failed to void receipt', { description: err.message });
    }
  };

  if (loading) return <div className="space-y-6"><Skeleton className="h-[400px] w-full" /></div>;
  if (!receipt) return <div className="text-center py-12 text-slate-500">Receipt not found.</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Receipt Details</h1>
          <p className="text-slate-500">{receipt.receiptNumber}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {receipt.isVoided
            ? <Badge variant="destructive" className="text-sm px-3 py-1">VOIDED</Badge>
            : <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-sm px-3 py-1">VALID</Badge>
          }
          {!receipt.isVoided && user?.role === 'ADMIN' && (
            <Button variant="destructive" onClick={handleVoid}>
              <Ban className="w-4 h-4 mr-2" />Void Receipt
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Information</CardTitle>
          <CardDescription>Details of the payment transaction.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {[
              ['Receipt Number', receipt.receiptNumber],
              ['Amount', `LKR ${receipt.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
              ['Transaction Date', format(new Date(receipt.transactionDate), 'MMMM d, yyyy')],
              ['Entry Date & Time', format(new Date(receipt.entryDateTime), 'MMM d, yyyy hh:mm a')],
              ['Category', `${receipt.scheduleNumber} - ${receipt.categoryName}`],
              ['Payment Method', receipt.paymentMethodName],
              ...(receipt.chequeNumber ? [['Cheque Number', receipt.chequeNumber]] : []),
              ['Entered By', receipt.enteredByName],
              ['Scan Method', receipt.scanMethod],
            ].map(([label, value]) => (
              <div key={label as string}>
                <p className="text-sm text-slate-500 mb-1">{label}</p>
                <p className="font-medium">{value}</p>
              </div>
            ))}
          </div>
          {receipt.isVoided && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">Void Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-red-600 mb-1">Voided At</p>
                  <p className="font-medium text-red-900">{receipt.voidedAt ? format(new Date(receipt.voidedAt), 'MMM d, yyyy hh:mm a') : '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-red-600 mb-1">Reason</p>
                  <p className="font-medium text-red-900">{receipt.voidReason}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
