import api from '@/lib/api';
import { ApiResponse, PagedResponse, Property } from '@/types';
import { unwrapApiData } from '@/lib/unwrapApi';

export const favoriteService = {
  getMyFavorites: async (pageNumber = 1, pageSize = 10): Promise<PagedResponse<Property>> => {
    const response = await api.get<ApiResponse<PagedResponse<Property>> | PagedResponse<Property>>(
      '/Favorites',
      { params: { pageNumber, pageSize } }
    );
    return unwrapApiData<PagedResponse<Property>>(response.data);
  },

  /** GET /Favorites/ids — معرّفات كل العقارات المفضلة. */
  getIds: async (): Promise<string[]> => {
    const response = await api.get<ApiResponse<string[]> | string[]>('/Favorites/ids', {
      // Runs in the background on public pages, so an ended session must not redirect to login
      validateStatus: (status) => status === 200 || status === 401,
    });
    return response.status === 200 ? unwrapApiData<string[]>(response.data) : [];
  },

  addToFavorites: async (propertyId: string): Promise<void> => {
    await api.post(`/Favorites/${propertyId}`);
  },

  removeFromFavorites: async (propertyId: string): Promise<void> => {
    await api.delete(`/Favorites/${propertyId}`);
  },

  isFavorite: async (propertyId: string): Promise<boolean> => {
    const response = await api.get<ApiResponse<boolean> | boolean>(`/Favorites/check/${propertyId}`);
    return unwrapApiData<boolean>(response.data);
  },
};
