import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useUserStore } from './useUserStore';

interface PomodoroState {
    timeLeft: number;
    isActive: boolean;
    mode: 'work' | 'shortBreak' | 'longBreak';
    start: () => void;
    pause: () => void;
    reset: () => void;
    tick: () => void;
    setMode: (mode: 'work' | 'shortBreak' | 'longBreak') => void;
    skip: () => void;
}

export const usePomodoroStore = create<PomodoroState>()(
    persist(
        (set, get) => ({
            timeLeft: 25 * 60,
            isActive: false,
            mode: 'work',
            start: () => set({ isActive: true }),
            pause: () => set({ isActive: false }),
            reset: () => {
                const user = useUserStore.getState().user;
                const { mode } = get();
                let duration = 25;
                if (mode === 'work') duration = user.preferences.pomodoro.workDuration;
                else if (mode === 'shortBreak') duration = user.preferences.pomodoro.shortBreakDuration;
                else duration = user.preferences.pomodoro.longBreakDuration;

                set({ timeLeft: duration * 60, isActive: false });
            },
            tick: () => {
                const { timeLeft, isActive } = get();
                if (!isActive) return;

                if (timeLeft <= 0) {
                    // Timer finished logic can be expanded here (notifications, etc.)
                    set({ isActive: false });
                    // Optionally auto-switch modes or play sound
                    return;
                }

                set({ timeLeft: timeLeft - 1 });
            },
            setMode: (mode) => {
                const user = useUserStore.getState().user;
                let duration = 25;
                if (mode === 'work') duration = user.preferences.pomodoro.workDuration;
                else if (mode === 'shortBreak') duration = user.preferences.pomodoro.shortBreakDuration;
                else duration = user.preferences.pomodoro.longBreakDuration;

                set({ mode, timeLeft: duration * 60, isActive: false });
            },
            skip: () => {
                const { mode, setMode } = get();
                if (mode === 'work') setMode('shortBreak');
                else if (mode === 'shortBreak') setMode('work'); // Simplified cycle
                else setMode('work');
            }
        }),
        {
            name: 'pomodoro-storage',
            version: 1,
        }
    )
);
