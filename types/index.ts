export interface User {
  userId: number;
  fullName: string;
  username: string;
  email: string;
  roleId: number;
  roleName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export interface AuthUser {
  userId: number;
  fullName: string;
  username: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  userId: number;
  fullName: string;
  username: string;
  email: string;
  role: string;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface DaySummary {
  sessionId: number;
  cashierId: number;
  cashierName: string;
  businessDate: string;
  dayStartTime: string;
  dayCloseTime?: string;
  status: string;
  totalReceipts: number;
  totalTransactions: number;
  totalRevenue: number;
  totalCash: number;
  totalCard: number;
  totalQR: number;
  totalCheque: number;
  categoryBreakdown: CategorySummaryItem[];
}

export interface CategorySummaryItem {
  categoryId: number;
  scheduleNumber: string;
  categoryName: string;
  totalReceipts: number;
  totalAmount: number;
}

export interface Receipt {
  receiptId: number;
  serialNumber: number;
  sessionId: number;
  categoryId: number;
  categoryName: string;
  scheduleNumber: string;
  receiptNumber: string;
  paymentMethodId: number;
  paymentMethodName: string;
  chequeNumber?: string;
  amount: number;
  transactionDate: string;
  enteredBy: number;
  enteredByName: string;
  entryDateTime: string;
  scanMethod: string;
  barcodeData?: string;
  isVoided: boolean;
  voidedBy?: number;
  voidedAt?: string;
  voidReason?: string;
}

export interface Category {
  categoryId: number;
  scheduleNumber: string;
  categoryName: string;
  description?: string;
  isActive: boolean;
}

export interface AuditLog {
  auditId: number;
  userId?: number;
  userName?: string;
  action: string;
  tableName?: string;
  recordId?: number;
  oldValues?: string;
  newValues?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface Setting {
  settingId: number;
  settingKey: string;
  settingValue?: string;
  description?: string;
  updatedAt?: string;
}

export interface DailyReport {
  date: string;
  totalReceipts: number;
  totalRevenue: number;
  totalCash: number;
  totalCard: number;
  totalQR: number;
  totalCheque: number;
  categoryBreakdown: CategorySummaryItem[];
}

export interface PeriodReport {
  startDate: string;
  endDate: string;
  totalReceipts: number;
  totalRevenue: number;
  buckets: PeriodBucket[];
}

export interface PeriodBucket {
  label: string;
  totalReceipts: number;
  totalRevenue: number;
  totalCash: number;
  totalCard: number;
  totalQR: number;
  totalCheque: number;
  categoryBreakdown?: CategorySummaryItem[];
  paymentMethodBreakdown?: PaymentMethodSummary[];
}

export interface PaymentMethodSummary {
  paymentMethodId: number;
  methodName: string;
  totalReceipts: number;
  totalAmount: number;
}
