import api from '@/lib/api';
import {
  ApiResponse,
  Inquiry,
  CreateInquiryRequest,
  PagedResponse,
  UpdateInquiryStatusRequest,
} from '@/types';
import { unwrapApiData } from '@/lib/unwrapApi';

function parseInquiryListBody(body: unknown): Inquiry[] {
  if (Array.isArray(body)) {
    return body as Inquiry[];
  }
  const step = unwrapApiData<unknown>(body);
  if (Array.isArray(step)) {
    return step as Inquiry[];
  }
  if (
    step &&
    typeof step === 'object' &&
    'data' in step &&
    Array.isArray((step as PagedResponse<Inquiry>).data)
  ) {
    return (step as PagedResponse<Inquiry>).data;
  }
  return [];
}

/** يطابق Swagger: InquiriesController تحت `/api/Inquiries`. */
export const inquiryService = {
  create: async (payload: CreateInquiryRequest): Promise<Inquiry> => {
    const response = await api.post<ApiResponse<Inquiry> | Inquiry>('/Inquiries', payload);
    return unwrapApiData<Inquiry>(response.data);
  },

  /** GET /Inquiries/my-inquiries — استفسارات المستخدم الحالي. */
  getMyInquiries: async (): Promise<Inquiry[]> => {
    const response = await api.get('/Inquiries/my-inquiries');
    return parseInquiryListBody(response.data);
  },

  /** GET /Inquiries/received — الطلبات الواردة على عقارات المستخدم الحالي. */
  getReceived: async (pageNumber: number, pageSize: number): Promise<PagedResponse<Inquiry>> => {
    const response = await api.get('/Inquiries/received', { params: { pageNumber, pageSize } });
    return unwrapApiData<PagedResponse<Inquiry>>(response.data);
  },

  /** GET /Inquiries/all — للمسؤول فقط. */
  getAllInquiriesAdmin: async (
    pageNumber: number,
    pageSize: number
  ): Promise<PagedResponse<Inquiry>> => {
    const response = await api.get('/Inquiries/all', { params: { pageNumber, pageSize } });
    return unwrapApiData<PagedResponse<Inquiry>>(response.data);
  },

  getById: async (id: string): Promise<Inquiry> => {
    const response = await api.get<ApiResponse<Inquiry> | Inquiry>(`/Inquiries/${id}`);
    return unwrapApiData<Inquiry>(response.data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Inquiries/${id}`);
  },

  /** PATCH /Inquiries/{id}/status — للمسؤول فقط. */
  updateStatusAdmin: async (id: string, payload: UpdateInquiryStatusRequest): Promise<void> => {
    await api.patch(`/Inquiries/${id}/status`, payload);
  },
};
