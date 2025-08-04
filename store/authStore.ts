import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthStore {
  isLoggedIn: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  setUser: (user: AuthStore['user']) => void;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      user: {
        id: '',
        email: '',
        name: '',
        role: '',
      },
      setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
      setUser: (user) => set({ user }),
    }),
    {
      name: 'auth-store',
    },
  ),
);

export default useAuthStore;