import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'admin' | 'analyst' | 'viewer';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatar?: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    login: (role: UserRole) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            login: (role) => {
                // Mock user data based on role
                const mockUser: User = {
                    id: crypto.randomUUID(),
                    name: role === 'admin' ? 'Administrator' : role === 'analyst' ? 'Data Analyst' : 'Guest Viewer',
                    email: `${role}@example.com`,
                    role: role,
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`,
                };
                set({ user: mockUser, isAuthenticated: true });
            },
            logout: () => set({ user: null, isAuthenticated: false }),
        }),
        {
            name: 'auth-storage',
        }
    )
);
