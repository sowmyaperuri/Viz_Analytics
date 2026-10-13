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
    login: (email: string) => void;
    register: (email: string, level: string, role?: UserRole) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            login: (email) => {
                // Mock login - in real app would verify credentials
                const name = email.split('@')[0];
                const mockUser: User = {
                    id: crypto.randomUUID(),
                    name: name.charAt(0).toUpperCase() + name.slice(1),
                    email: email,
                    role: 'analyst', // Default role for login
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
                };
                set({ user: mockUser, isAuthenticated: true });
            },
            register: (email, level, role = 'analyst') => {
                // Mock registration
                const name = email.split('@')[0];
                const mockUser: User = {
                    id: crypto.randomUUID(),
                    name: name.charAt(0).toUpperCase() + name.slice(1),
                    email: email,
                    role: role,
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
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
