import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
    name: string;
    email: string;
    role: string;
    avatar: string;
    joinDate: string;
    password?: string; // Stored password (simulated backend)
    preferences: {
        notifications: boolean;
        darkMode: boolean;
        pomodoro: {
            workDuration: number; // in minutes
            shortBreakDuration: number; // in minutes
            longBreakDuration: number; // in minutes
        };
    };
}

interface UserState {
    user: UserProfile;
    isAuthenticated: boolean;
    login: (email: string, password: string) => boolean;
    logout: () => void;
    updateProfile: (updates: Partial<UserProfile>) => void;
    togglePreference: (key: keyof UserProfile['preferences']) => void;
    updatePomodoroSettings: (settings: Partial<UserProfile['preferences']['pomodoro']>) => void;
    updatePassword: (password: string) => void;
    deleteAccount: () => void;
}

const defaultUser: UserProfile = {
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    role: 'Pro Member',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    password: 'password123', // Default password
    preferences: {
        notifications: true,
        darkMode: true,
        pomodoro: {
            workDuration: 25,
            shortBreakDuration: 5,
            longBreakDuration: 15,
        },
    },
};

export const useUserStore = create<UserState>()(
    persist(
        (set, get) => ({
            user: defaultUser,
            isAuthenticated: false,
            login: (email, password) => {
                const { user } = get();
                // Check password (ignoring email for demo simplicity, or matching it if we wanted strictness)
                // But for this specific user request, we want to SUPPORT their email.
                // So if the password is correct, we UPDATE the user's email to what they entered.
                if (password === (user.password || 'password123')) {
                    set((state) => ({
                        isAuthenticated: true,
                        user: {
                            ...state.user,
                            email: email, // Auto-update email to match login
                            // If joinDate is the default hardcoded one, update it to today's date
                            joinDate: state.user.joinDate === 'January 2024' ? new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : state.user.joinDate
                        }
                    }));
                    return true;
                }
                return false;
            },
            logout: () => set({ isAuthenticated: false }),
            updateProfile: (updates) =>
                set((state) => ({
                    user: { ...state.user, ...updates },
                })),
            togglePreference: (key) =>
                set((state) => ({
                    user: {
                        ...state.user,
                        preferences: {
                            ...state.user.preferences,
                            [key]: !state.user.preferences[key],
                        },
                    },
                })),
            updatePomodoroSettings: (settings) =>
                set((state) => ({
                    user: {
                        ...state.user,
                        preferences: {
                            ...state.user.preferences,
                            pomodoro: {
                                ...state.user.preferences.pomodoro,
                                ...settings,
                            },
                        },
                    },
                })),
            updatePassword: (password) => {
                set((state) => ({
                    user: { ...state.user, password }
                }));
            },
            deleteAccount: () =>
                set(() => ({
                    user: defaultUser,
                    isAuthenticated: false
                })),
        }),
        {
            name: 'user-storage',
            version: 2,
            migrate: (persistedState: any, version) => {
                if (version < 2) {
                    return {
                        ...persistedState,
                        isAuthenticated: false,
                        user: {
                            ...persistedState.user,
                            password: 'password123'
                        }
                    };
                }
                return persistedState;
            },
        }
    )
);
