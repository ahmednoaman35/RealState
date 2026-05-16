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
