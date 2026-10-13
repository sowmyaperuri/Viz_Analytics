import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserLevel = 'beginner' | 'medium' | 'expert';

interface UserState {
    userLevel: UserLevel;
    setUserLevel: (level: UserLevel) => void;
}

export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            userLevel: 'beginner',
            setUserLevel: (level) => set({ userLevel: level }),
        }),
        {
            name: 'user-level-storage',
        }
    )
);
