"use client";

import React, { useEffect, useState } from "react";
import { usersApi } from "@/lib/api";
import { User } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CSwitch } from "@/components/ui/switch";
import { toast } from "sonner";
import { format } from "date-fns";
import { AuthGuard } from "@/components/shared/AuthGuard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES = [
  { id: 1, name: "ADMIN" },
  { id: 2, name: "MANAGER" },
  { id: 3, name: "CASHIER" },
];

interface AddUserForm {
  fullName: string;
  username: string;
  email: string;
  password: string;
  roleId: string;
}

const defaultForm: AddUserForm = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  roleId: "",
};

function AddUserDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState<AddUserForm>(defaultForm);
  const [errors, setErrors] = useState<Partial<AddUserForm>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(defaultForm);
      setErrors({});
    }
  }, [open]);

  const validate = (): boolean => {
    const newErrors: Partial<AddUserForm> = {};
    if (!form.fullName.trim()) newErrors.fullName = "Full name is required.";
    else if (form.fullName.length > 150)
      newErrors.fullName = "Max 150 characters.";

    if (!form.username.trim()) newErrors.username = "Username is required.";
    else if (form.username.length > 50)
      newErrors.username = "Max 50 characters.";

    if (!form.email.trim()) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Enter a valid email.";
    else if (form.email.length > 150) newErrors.email = "Max 150 characters.";

    if (!form.password) newErrors.password = "Password is required.";
    else if (form.password.length < 8)
      newErrors.password = "Minimum 8 characters.";

    if (!form.roleId) newErrors.roleId = "Role is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      setSubmitting(true);
      await usersApi.create({
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        password: form.password,
        roleId: Number(form.roleId),
      });
      toast.success("User created successfully");
      onOpenChange(false);
      onSuccess();
    } catch (err: any) {
      toast.error("Failed to create user", { description: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (key: keyof AddUserForm) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-[#1e1e2e] border-[#2e2e3e] text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Add User</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1">
            <Label htmlFor="fullName" className="text-slate-300">
              Full Name
            </Label>
            <Input
              id="fullName"
              placeholder="Jane Smith"
              className="bg-[#2a2a3c] border-[#3a3a4c] text-white placeholder:text-slate-500 focus-visible:ring-purple-500"
              {...field("fullName")}
            />
            {errors.fullName && (
              <p className="text-xs text-red-400">{errors.fullName}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="username" className="text-slate-300">
              Username
            </Label>
            <Input
              id="username"
              placeholder="janesmith"
              className="bg-[#2a2a3c] border-[#3a3a4c] text-white placeholder:text-slate-500 focus-visible:ring-purple-500"
              {...field("username")}
            />
            {errors.username && (
              <p className="text-xs text-red-400">{errors.username}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="email" className="text-slate-300">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="jane@example.com"
              className="bg-[#2a2a3c] border-[#3a3a4c] text-white placeholder:text-slate-500 focus-visible:ring-purple-500"
              {...field("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-400">{errors.email}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="password" className="text-slate-300">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Min. 8 characters"
              className="bg-[#2a2a3c] border-[#3a3a4c] text-white placeholder:text-slate-500 focus-visible:ring-purple-500"
              {...field("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-400">{errors.password}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="role" className="text-slate-300">
              Role
            </Label>
            <Select
              value={form.roleId}
              onValueChange={(val) => setForm((f) => ({ ...f, roleId: val }))}
            >
              <SelectTrigger
                id="role"
                className="bg-[#2a2a3c] border-[#3a3a4c] text-white focus:ring-purple-500"
              >
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent className="bg-[#2a2a3c] border-[#3a3a4c] text-white">
                {ROLES.map((r) => (
                  <SelectItem
                    key={r.id}
                    value={String(r.id)}
                    className="focus:bg-purple-600 focus:text-white"
                  >
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.roleId && (
              <p className="text-xs text-red-400">{errors.roleId}</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="border-[#3a3a4c] text-slate-300 hover:bg-[#2a2a3c] hover:text-white bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {submitting ? "Creating…" : "Create User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UsersContent() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await usersApi.getAll({ page: 1, pageSize: 50 });
      setUsers(res.items);
    } catch (err: any) {
      toast.error("Failed to load users", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (id: number) => {
    try {
      await usersApi.toggleStatus(id);
      toast.success("User status updated");
      fetchUsers();
    } catch (err: any) {
      toast.error("Failed to update status", { description: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Users Management
          </h1>
          <p className="text-slate-500">Manage system users and their roles.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>Add User</Button>
      </div>

      <AddUserDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSuccess={fetchUsers}
      />

      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {[...Array(6)].map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-slate-500"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.userId}>
                  <TableCell className="font-medium">
                    {user.fullName}
                    <div className="text-xs text-slate-500 font-normal">
                      {user.email}
                    </div>
                  </TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{user.roleName}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={user.isActive ? "default" : "secondary"}
                      className={user.isActive ? "bg-green-600" : ""}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {format(new Date(user.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <CSwitch
                        checked={user.isActive}
                        onCheckedChange={() => handleToggleStatus(user.userId)}
                      />
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function UsersPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <UsersContent />
    </AuthGuard>
  );
}
