import api from '@/lib/api';
import { unwrapApiData } from '@/lib/unwrapApi';
import type { AdminDashboardStats, ApiResponse, CreateBrokerRequest } from '@/types';

function num(o: Record<string, unknown>, camel: string, pascal: string): number {
  const v = o[camel] ?? o[pascal];
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function parseAdminDashboard(body: unknown): AdminDashboardStats {
  const o = unwrapApiData<Record<string, unknown>>(body) as Record<string, unknown>;
  return {
    totalUsers: num(o, 'totalUsers', 'TotalUsers'),
    totalProperties: num(o, 'totalProperties', 'TotalProperties'),
    totalBrokers: num(o, 'totalBrokers', 'TotalBrokers'),
    activeProperties: num(o, 'activeProperties', 'ActiveProperties'),
    soldProperties: num(o, 'soldProperties', 'SoldProperties'),
  };
}

export const adminService = {
  /** GET /api/Admin/dashboard — يتطلب صلاحية مسؤول */
  getDashboard: async (): Promise<AdminDashboardStats> => {
    const response = await api.get<ApiResponse<AdminDashboardStats> | AdminDashboardStats>(
      '/Admin/dashboard'
    );
    return parseAdminDashboard(response.data);
  },

  /** POST /api/Admin/create-broker — يتطلب صلاحية مسؤول */
  createBroker: async (payload: CreateBrokerRequest): Promise<void> => {
    await api.post('/Admin/create-broker', payload);
  },
};
