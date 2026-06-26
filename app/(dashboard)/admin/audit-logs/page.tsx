'use client';

import React, { useEffect, useState } from 'react';
import { auditApi } from '@/lib/api';
import { AuditLog } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { AuthGuard } from '@/components/shared/AuthGuard';

function AuditLogsContent() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await auditApi.getAll({ page: 1, pageSize: 50 });
        setLogs(res.items);
      } catch (err: any) {
        toast.error('Failed to load audit logs', { description: err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
        <p className="text-slate-500">System activity and data changes.</p>
      </div>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Table</TableHead>
              <TableHead>IP Address</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {[...Array(5)].map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}
              </TableRow>
            )) : logs.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No audit logs found.</TableCell></TableRow>
            ) : logs.map((log) => (
              <TableRow key={log.auditId}>
                <TableCell className="text-sm text-slate-500">{format(new Date(log.createdAt), 'MMM d, yyyy HH:mm:ss')}</TableCell>
                <TableCell className="font-medium">{log.userName || 'System'}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell>{log.tableName || '-'}</TableCell>
                <TableCell className="text-slate-500">{log.ipAddress || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function AuditLogsPage() {
  return (
    <AuthGuard allowedRoles={['ADMIN']}>
      <AuditLogsContent />
    </AuthGuard>
  );
}
