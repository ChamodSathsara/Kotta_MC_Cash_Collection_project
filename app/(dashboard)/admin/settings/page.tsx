'use client';

import React, { useEffect, useState } from 'react';
import { settingsApi } from '@/lib/api';
import { Setting } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/shared/AuthGuard';

function SettingsContent() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setSettings(await settingsApi.getAll());
      } catch (err: any) {
        toast.error('Failed to load settings', { description: err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <p className="text-slate-500">Configure global application parameters.</p>
      </div>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Key</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                {[...Array(4)].map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}
              </TableRow>
            )) : settings.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">No settings found.</TableCell></TableRow>
            ) : settings.map((s) => (
              <TableRow key={s.settingId}>
                <TableCell className="font-medium">{s.settingKey}</TableCell>
                <TableCell>{s.settingValue || '-'}</TableCell>
                <TableCell className="text-slate-500">{s.description || '-'}</TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="sm">Edit</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard allowedRoles={['ADMIN']}>
      <SettingsContent />
    </AuthGuard>
  );
}
