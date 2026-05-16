import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthResponse } from '@/types';

interface AuthState {
  user: AuthResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (authData: AuthResponse) => void;
  logout: () => void;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      login: (authData: AuthResponse) => {
        localStorage.setItem('token', authData.token);
        set({
          user: authData,
          token: authData.token,
          isAuthenticated: true,
        });
      },
      
      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
      
      isAdmin: () => {
        const role = get().user?.role?.trim().toLowerCase();
        return role === 'admin' || role === 'administrator';
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
