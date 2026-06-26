"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Play, Square, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { daySessionApi } from "@/lib/api";
import { DaySummary } from "@/types";
import { format } from "date-fns";
import { AuthGuard } from "@/components/shared/AuthGuard";

function DayManagementContent() {
  const [dayStatus, setDayStatus] = useState<"CLOSED" | "OPEN">("CLOSED");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [session, setSession] = useState<DaySummary | null>(null);
  const [history, setHistory] = useState<DaySummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSession = async () => {
    try {
      setLoading(true);
      const current = await daySessionApi.getToday();
      if (current) {
        setSession(current);
        setDayStatus(current.status as "OPEN" | "CLOSED");
      } else {
        setSession(null);
        setDayStatus("CLOSED");
      }
      const hist = await daySessionApi.getHistory({ page: 1, pageSize: 5 });
      setHistory(hist.items);
    } catch (err: any) {
      toast.error("Failed to load session data", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  const handleStartDay = async () => {
    try {
      await daySessionApi.start({});
      toast.success("Day session started successfully");
      fetchSession();
    } catch (err: any) {
      toast.error("Failed to start day", { description: err.message });
    }
  };

  const confirmCloseDay = async () => {
    try {
      await daySessionApi.close();
      setIsConfirmOpen(false);
      toast.success("Day session closed successfully");
      fetchSession();
    } catch (err: any) {
      toast.error("Failed to close day", { description: err.message });
    }
  };

  const lkr = (n: number) =>
    `LKR ${n.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Day Management</h1>
          <p className="text-slate-500">
            Manage your daily cash drawer sessions.
          </p>
        </div>
        <Badge
          variant={dayStatus === "OPEN" ? "default" : "secondary"}
          className={dayStatus === "OPEN" ? "bg-green-600" : ""}
        >
          {dayStatus === "OPEN" ? "DAY OPEN" : "DAY CLOSED"}
        </Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card
          className={dayStatus === "OPEN" ? "border-green-200 shadow-sm" : ""}
        >
          <CardHeader>
            <CardTitle>Current Session</CardTitle>
            <CardDescription>
              {dayStatus === "OPEN"
                ? "Your cash drawer is currently open and accepting receipts."
                : "Start a new day session to begin accepting receipts."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {dayStatus === "OPEN" ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500 mb-1">Started At</p>
                    <p className="font-medium">
                      {session?.dayStartTime
                        ? format(new Date(session.dayStartTime), "hh:mm a")
                        : "-"}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500 mb-1">
                      Receipts Entered
                    </p>
                    <p className="font-medium">{session?.totalReceipts || 0}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg col-span-2">
                    <p className="text-sm text-slate-500 mb-1">
                      Current Total Revenue
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      {lkr(session?.totalRevenue || 0)}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setIsConfirmOpen(true)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-amber-100"
                >
                  <Square className="w-4 h-4 mr-2 " /> Close Day Session
                </Button>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <h3 className="font-medium">Ready to Start</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Open your drawer to begin transactions
                  </p>
                </div>
                <Button
                  onClick={handleStartDay}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Play className="w-4 h-4 mr-2" /> Start Day Session
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session History</CardTitle>
            <CardDescription>
              Recent day sessions and their totals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h.sessionId}>
                    <TableCell>
                      {format(new Date(h.businessDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={h.status === "OPEN" ? "default" : "secondary"}
                        className={h.status === "OPEN" ? "bg-green-600" : ""}
                      >
                        {h.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {lkr(h.totalRevenue)}
                    </TableCell>
                  </TableRow>
                ))}
                {history.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center py-4 text-slate-500"
                    >
                      No history found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle>Close Day Session</DialogTitle>
            <DialogDescription>
              Are you sure you want to close the current day session? This will
              finalize all totals and send a summary report to the managers.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            {[
              ["Total Receipts", session?.totalReceipts || 0],
              ["Cash Total", lkr(session?.totalCash || 0)],
              ["Card Total", lkr(session?.totalCard || 0)],
            ].map(([label, value]) => (
              <div
                key={label as string}
                className="flex justify-between text-sm"
              >
                <span className="text-slate-500">{label}:</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
            <div className="flex justify-between font-medium pt-3 border-t">
              <span>Total Revenue:</span>
              <span className="text-blue-600">
                {lkr(session?.totalRevenue || 0)}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmCloseDay}
              className="bg-slate-900 hover:bg-slate-800 text-stone-100"
            >
              Confirm Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DayManagementPage() {
  return (
    <AuthGuard allowedRoles={["CASHIER"]}>
      <DayManagementContent />
    </AuthGuard>
  );
}
