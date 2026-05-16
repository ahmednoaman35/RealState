import api from '@/lib/api';
import { ApiResponse, AuthResponse, LoginRequest, RegisterRequest } from '@/types';

/** Supports both wrapped `{ data: AuthResponse }` and bare auth payloads from the API. */
function parseAuthPayload(body: ApiResponse<AuthResponse> | AuthResponse): AuthResponse {
  if (body && typeof body === 'object' && 'token' in body && typeof (body as AuthResponse).token === 'string') {
    return body as AuthResponse;
  }
  const wrapped = body as ApiResponse<AuthResponse>;
  if (wrapped?.data && typeof wrapped.data === 'object' && 'token' in wrapped.data) {
    return wrapped.data;
  }
  throw new Error('Unexpected auth response shape');
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse> | AuthResponse>('/Auth/login', credentials);
    return parseAuthPayload(response.data);
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const { confirmPassword, ...payload } = data;
    void confirmPassword;
    const response = await api.post<ApiResponse<AuthResponse> | AuthResponse>('/Auth/register', payload);
    return parseAuthPayload(response.data);
  },
};
