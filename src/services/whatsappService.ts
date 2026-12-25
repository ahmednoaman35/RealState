import api from '@/lib/api';
import { unwrapApiData } from '@/lib/unwrapApi';
import type { ApiResponse, WhatsAppSettings } from '@/types';

export const whatsappService = {
  /** GET /Whatsapp/property/{id} — رابط المحادثة مع المالك، أو null لو واتساب غير متاح له. */
  getPropertyLink: async (propertyId: string): Promise<string | null> => {
    const response = await api.get<{ link?: string }>(`/Whatsapp/property/${propertyId}`, {
      // 400/404 here only mean "no WhatsApp for this owner", so no error message is shown
      validateStatus: (status) => status < 500,
    });
    return response.status === 200 ? response.data.link ?? null : null;
  },

  getSettings: async (): Promise<WhatsAppSettings> => {
    const response = await api.get<ApiResponse<WhatsAppSettings>>('/Whatsapp/settings');
    return unwrapApiData<WhatsAppSettings>(response.data);
  },

  updateSettings: async (
    payload: Pick<WhatsAppSettings, 'whatsAppNumber' | 'enableWhatsApp'>
  ): Promise<WhatsAppSettings> => {
    const response = await api.put<ApiResponse<WhatsAppSettings>>('/Whatsapp/settings', payload);
    return unwrapApiData<WhatsAppSettings>(response.data);
  },
};
