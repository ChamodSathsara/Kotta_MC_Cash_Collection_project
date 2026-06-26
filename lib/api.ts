import axios from 'axios';
import { getAccessToken, clearAuth } from './auth';
import {
  ApiResponse,
  PagedResult,
  LoginResponse,
  Receipt,
  Category,
  DaySummary,
  DailyReport,
  PeriodReport,
  User,
  Setting,
  AuditLog,
} from '@/types';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://localhost:5081/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      clearAuth();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const unwrap = async <T,>(promise: Promise<{ data: ApiResponse<T> }>) => {
  const res = await promise;
  if (!res.data.success) {
    throw new Error(res.data.message || 'API Error');
  }
  return res.data.data;
};

export const authApi = {
  login: (data: any) => unwrap<LoginResponse>(api.post('/auth/login', data)),
  logout: (data: any) => unwrap(api.post('/auth/logout', data)),
};

export const receiptsApi = {
  getAll: (params: any) =>
    unwrap<PagedResult<Receipt>>(api.get('/receipts', { params })),
  getById: (id: number) => unwrap<Receipt>(api.get(`/receipts/${id}`)),
  create: (data: any) => unwrap<Receipt>(api.post('/receipts', data)),
  void: (id: number, data: any) =>
    unwrap<Receipt>(api.delete(`/receipts/${id}/void`, { data })),
  scan: (barcodeData: string) =>
    unwrap<Receipt>(api.get(`/receipts/scan/${encodeURIComponent(barcodeData)}`)),
};

export const categoriesApi = {
  getAll: () => unwrap<Category[]>(api.get('/categories')),
  update: (id: number, data: any) =>
    unwrap<Category>(api.put(`/categories/${id}`, data)),
};

export const daySessionApi = {
  start: (data: any) => unwrap<DaySummary>(api.post('/day-sessions/start', data)),
  close: () => unwrap<DaySummary>(api.post('/day-sessions/close')),
  getToday: () => unwrap<DaySummary | null>(api.get('/day-sessions/today')),
  getHistory: (params: any) =>
    unwrap<PagedResult<DaySummary>>(api.get('/day-sessions', { params })),
};

export const reportsApi = {
  getDaily: (date: string) =>
    unwrap<DailyReport>(api.get('/reports/daily', { params: { date } })),
  getWeekly: (startDate: string) =>
    unwrap<PeriodReport>(api.get('/reports/weekly', { params: { startDate } })),
  getMonthly: (year: number, month: number) =>
    unwrap<PeriodReport>(api.get('/reports/monthly', { params: { year, month } })),
  getAnnual: (year: number) =>
    unwrap<PeriodReport>(api.get('/reports/annual', { params: { year } })),
};

export const usersApi = {
  getAll: (params: any) =>
    unwrap<PagedResult<User>>(api.get('/users', { params })),
  getById: (id: number) => unwrap<User>(api.get(`/users/${id}`)),
  create: (data: any) => unwrap<User>(api.post('/users', data)),
  update: (id: number, data: any) =>
    unwrap<User>(api.put(`/users/${id}`, data)),
  toggleStatus: (id: number) =>
    unwrap<User>(api.patch(`/users/${id}/toggle-status`)),
};

export const settingsApi = {
  getAll: () => unwrap<Setting[]>(api.get('/settings')),
  update: (key: string, data: any) =>
    unwrap<Setting>(api.put(`/settings/${key}`, data)),
};

export const auditApi = {
  getAll: (params: any) =>
    unwrap<PagedResult<AuditLog>>(api.get('/audit-logs', { params })),
};
