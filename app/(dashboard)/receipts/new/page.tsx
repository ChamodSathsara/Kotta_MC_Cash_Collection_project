"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ScanBarcode, Keyboard } from "lucide-react";
import { receiptsApi, categoriesApi } from "@/lib/api";
import { Category } from "@/types";
import { AuthGuard } from "@/components/shared/AuthGuard";

const receiptSchema = z.object({
  categoryId: z.number().min(1, "Category is required"),
  receiptNumber: z.string().min(1, "Receipt number is required"),
  paymentMethodId: z.number().min(1, "Payment method is required"),
  chequeNumber: z.string().optional(),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  transactionDate: z.string().min(1, "Date is required"),
});

type ReceiptFormValues = z.infer<typeof receiptSchema>;

function NewReceiptContent() {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState("1");
  const [categories, setCategories] = useState<Category[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ReceiptFormValues>({
    resolver: zodResolver(receiptSchema),
    defaultValues: {
      categoryId: 0,
      receiptNumber: "",
      paymentMethodId: 1,
      amount: 0,
      transactionDate: new Date().toISOString().split("T")[0],
    },
  });

  useEffect(() => {
    categoriesApi
      .getAll()
      .then((res) => setCategories(res.filter((c) => c.isActive)))
      .catch(() => toast.error("Failed to load categories"));
  }, []);

  const onSubmit = async (data: ReceiptFormValues) => {
    try {
      await receiptsApi.create({ ...data, scanMethod: "MANUAL" });
      toast.success("Receipt recorded successfully", {
        description: `Receipt ${data.receiptNumber} for LKR ${data.amount}`,
      });
      reset({
        transactionDate: new Date().toISOString().split("T")[0],
        paymentMethodId: 1,
      });
      setPaymentMethod("1");
    } catch (error: any) {
      toast.error("Failed to record receipt", { description: error.message });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Receipt</h1>
        <p className="text-slate-500">Record a new payment receipt.</p>
      </div>

      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual" className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" /> Manual Entry
          </TabsTrigger>
          <TabsTrigger value="scan" className="flex items-center gap-2">
            <ScanBarcode className="w-4 h-4" /> Scan Barcode
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual">
          <Card>
            <CardHeader>
              <CardTitle>Receipt Details</CardTitle>
              <CardDescription>
                Enter the details from the physical receipt.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Category */}
                  <div className="space-y-2">
                    <Label>
                      Receipt Category{" "}
                      <span className="text-xs text-slate-500 ml-1">
                        / රිසිට්පත් වර්ගය
                      </span>
                    </Label>
                    <Select
                      onValueChange={(val) =>
                        setValue("categoryId", parseInt(val))
                      }
                    >
                      <SelectTrigger
                        className={errors.categoryId ? "border-red-500" : ""}
                      >
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem
                            key={cat.categoryId}
                            value={cat.categoryId.toString()}
                          >
                            {cat.scheduleNumber} - {cat.categoryName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.categoryId && (
                      <p className="text-sm text-red-500">
                        {errors.categoryId.message}
                      </p>
                    )}
                  </div>

                  {/* Receipt Number */}
                  <div className="space-y-2">
                    <Label>
                      Receipt Number{" "}
                      <span className="text-xs text-slate-500 ml-1">
                        / රිසිට්පත් අංකය
                      </span>
                    </Label>
                    <Input
                      {...register("receiptNumber")}
                      placeholder="e.g. REC-12345"
                      className={errors.receiptNumber ? "border-red-500" : ""}
                    />
                    {errors.receiptNumber && (
                      <p className="text-sm text-red-500">
                        {errors.receiptNumber.message}
                      </p>
                    )}
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-2 md:col-span-2">
                    <Label>
                      Payment Method{" "}
                      <span className="text-xs text-slate-500 ml-1">
                        / ගෙවීමේ ක්‍රමය
                      </span>
                    </Label>
                    <RadioGroup
                      defaultValue="1"
                      onValueChange={(val) => {
                        setPaymentMethod(val);
                        setValue("paymentMethodId", parseInt(val));
                      }}
                      className="flex flex-wrap gap-6 mt-2"
                    >
                      {[
                        ["1", "Cash"],
                        ["2", "Card"],
                        ["3", "QR Payment"],
                        ["4", "Cheque"],
                      ].map(([val, label]) => (
                        <div key={val} className="flex items-center space-x-2">
                          <RadioGroupItem value={val} id={`r${val}`} />
                          <Label
                            htmlFor={`r${val}`}
                            className="font-normal cursor-pointer"
                          >
                            {label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>

                  {/* Cheque Number */}
                  {paymentMethod === "4" && (
                    <div className="space-y-2 md:col-span-2">
                      <Label>
                        Cheque Number{" "}
                        <span className="text-xs text-slate-500 ml-1">
                          / චෙක්පත් අංකය
                        </span>
                      </Label>
                      <Input
                        {...register("chequeNumber")}
                        placeholder="Enter cheque number"
                      />
                    </div>
                  )}

                  {/* Amount */}
                  <Input
                    type="number"
                    step="0.01"
                    {...register("amount", { valueAsNumber: true })}
                    placeholder="0.00"
                  />

                  {/* Date */}
                  <div className="space-y-2">
                    <Label>
                      Transaction Date{" "}
                      <span className="text-xs text-slate-500 ml-1">
                        / දිනය
                      </span>
                    </Label>
                    <Input
                      type="date"
                      {...register("transactionDate")}
                      className={errors.transactionDate ? "border-red-500" : ""}
                    />
                    {errors.transactionDate && (
                      <p className="text-sm text-red-500">
                        {errors.transactionDate.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => reset()}
                  >
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isSubmitting ? "Saving..." : "Save Receipt"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scan">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-64 h-64 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center mb-6">
                <ScanBarcode className="w-16 h-16 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium mb-2">Ready to Scan</h3>
              <p className="text-slate-500 text-center max-w-md">
                Position the barcode within the scanner view or use your USB
                barcode reader to record a receipt instantly.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function NewReceiptPage() {
  return (
    <AuthGuard allowedRoles={["CASHIER"]}>
      <NewReceiptContent />
    </AuthGuard>
  );
}
