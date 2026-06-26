'use client';

import React, { useEffect, useState } from 'react';
import { categoriesApi } from '@/lib/api';
import { Category } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CSwitch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/shared/AuthGuard';

function CategoriesContent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setCategories(await categoriesApi.getAll());
    } catch (err: any) {
      toast.error('Failed to load categories', { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleToggleStatus = async (category: Category) => {
    try {
      await categoriesApi.update(category.categoryId, {
        categoryName: category.categoryName,
        description: category.description,
        isActive: !category.isActive,
      });
      toast.success('Category status updated');
      fetchCategories();
    } catch (err: any) {
      toast.error('Failed to update status', { description: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-slate-500">Manage receipt categories and schedules.</p>
        </div>
      </div>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Schedule</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {[...Array(5)].map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}
              </TableRow>
            )) : categories.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No categories found.</TableCell></TableRow>
            ) : categories.map((cat) => (
              <TableRow key={cat.categoryId}>
                <TableCell className="font-medium">{cat.scheduleNumber}</TableCell>
                <TableCell>{cat.categoryName}</TableCell>
                <TableCell className="text-slate-500">{cat.description || '-'}</TableCell>
                <TableCell>
                  <Badge variant={cat.isActive ? 'default' : 'secondary'} className={cat.isActive ? 'bg-green-600' : ''}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <CSwitch checked={cat.isActive} onCheckedChange={() => handleToggleStatus(cat)} />
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <AuthGuard allowedRoles={['ADMIN']}>
      <CategoriesContent />
    </AuthGuard>
  );
}
