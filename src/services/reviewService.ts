import api from '@/lib/api';
import { ApiResponse, PagedResponse, Review, CreateReviewRequest } from '@/types';
import { unwrapApiData } from '@/lib/unwrapApi';

export const reviewService = {
  getPropertyReviews: async (
    propertyId: string,
    pageNumber = 1,
    pageSize = 10
  ): Promise<PagedResponse<Review>> => {
    const response = await api.get<ApiResponse<PagedResponse<Review>> | PagedResponse<Review>>(
      `/Reviews/property/${propertyId}`,
      { params: { pageNumber, pageSize } }
    );
    return unwrapApiData<PagedResponse<Review>>(response.data);
  },

  create: async (data: CreateReviewRequest): Promise<Review> => {
    const response = await api.post<ApiResponse<Review> | Review>('/Reviews', data);
    return unwrapApiData<Review>(response.data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Reviews/${id}`);
  },
};
