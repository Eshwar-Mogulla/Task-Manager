import { useState, useEffect } from 'react';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { useUserStore } from '../store/useUserStore';
import { Play, Pause, RotateCcw, SkipForward, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PomodoroTimer = () => {
    const { timeLeft, isActive, mode, start, pause, reset, tick, setMode, skip } = usePomodoroStore();
    const { user } = useUserStore(); // To subscribe to settings changes if needed
    const [isExpanded, setIsExpanded] = useState(false);

    // Sync timer with user settings changes when resetting or changing modes
    // The store's reset/setMode already reads from useUserStore.getState(), 
    // but if the user changes settings *while* the timer is running, we usually don't want to disrupt it.
    // However, if the timer is NOT running, we might want to update the displayed time.
    useEffect(() => {
        if (!isActive) {
            reset();
        }
    }, [user.preferences.pomodoro, isActive]); // Re-run if settings change and timer is inactive

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isActive && timeLeft > 0) {
            interval = setInterval(tick, 1000);
        } else if (timeLeft === 0) {
            // Timer finished
            pause();

            // For now just alert or notification could go here
            if (Notification.permission === 'granted') {
                new Notification("Pomodoro Timer", { body: `${mode === 'work' ? 'Work' : 'Break'} session finished!` });
            }
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, tick, mode, pause]);

    useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted') {
            Notification.requestPermission();
        }
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getModeColor = () => {
        switch (mode) {
            case 'work': return 'text-primary border-primary/20';
            case 'shortBreak': return 'text-green-500 border-green-500/20';
            case 'longBreak': return 'text-blue-500 border-blue-500/20';
            default: return 'text-primary border-primary/20';
        }
    };

    const getBgColor = () => {
        switch (mode) {
            case 'work': return 'bg-primary/10';
            case 'shortBreak': return 'bg-green-500/10';
            case 'longBreak': return 'bg-blue-500/10';
            default: return 'bg-primary/10';
        }
    };

    const progress = () => {
        // Calculate progress percentage for a visual indicator if desired
        // We need the total duration for the current mode to do this accurately
        const duration = mode === 'work' ? user.preferences.pomodoro.workDuration :
            mode === 'shortBreak' ? user.preferences.pomodoro.shortBreakDuration :
                user.preferences.pomodoro.longBreakDuration;
        return ((duration * 60 - timeLeft) / (duration * 60)) * 100;
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className={`fixed bottom-6 right-6 z-50 glass-card backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-300 ${isExpanded ? 'p-6 rounded-2xl w-80' : 'p-3 rounded-full flex items-center gap-4 cursor-pointer hover:scale-105'}`}
            onClick={() => !isExpanded && setIsExpanded(true)}
        >
            <AnimatePresence mode="wait">
                {isExpanded ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded ${getBgColor()} ${getModeColor().split(' ')[0]}`}>
                                {mode === 'work' ? 'Focus' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
                            </span>
                            <div className="flex gap-2">
                                <button onClick={() => setIsExpanded(false)} className="text-muted-foreground hover:text-foreground">
                                    <Minimize2 size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="text-center py-2 relative">
                            {/* Optional Circular Progress could go here */}
                            <div className="text-6xl font-bold tracking-tighter tabular-nums text-foreground drop-shadow-lg">
                                {formatTime(timeLeft)}
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-4">
                            <button
                                onClick={reset}
                                className="p-3 rounded-full hover:bg-muted text-muted-foreground transition-colors"
                                title="Reset"
                            >
                                <RotateCcw size={20} />
                            </button>

                            <button
                                onClick={isActive ? pause : start}
                                className={`p-4 rounded-full ${mode === 'work' ? 'bg-primary text-primary-foreground' : mode === 'shortBreak' ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'} shadow-lg hover:shadow-xl hover:scale-105 transition-all`}
                            >
                                {isActive ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                            </button>

                            <button
                                onClick={skip}
                                className="p-3 rounded-full hover:bg-muted text-muted-foreground transition-colors"
                                title="Skip"
                            >
                                <SkipForward size={20} />
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 mt-4">
                            <button onClick={() => setMode('work')} className={`text-xs py-1 rounded ${mode === 'work' ? 'bg-primary/20 text-primary' : 'hover:bg-muted text-muted-foreground'}`}>Work</button>
                            <button onClick={() => setMode('shortBreak')} className={`text-xs py-1 rounded ${mode === 'shortBreak' ? 'bg-green-500/20 text-green-500' : 'hover:bg-muted text-muted-foreground'}`}>Short</button>
                            <button onClick={() => setMode('longBreak')} className={`text-xs py-1 rounded ${mode === 'longBreak' ? 'bg-blue-500/20 text-blue-500' : 'hover:bg-muted text-muted-foreground'}`}>Long</button>
                        </div>

                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-3 pr-2"
                    >
                        <div className={`relative flex items-center justify-center w-10 h-10 rounded-full ${getBgColor()} ${getModeColor().split(' ')[0]}`}>
                            {isActive ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" strokeOpacity="0.1" />
                                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" strokeDasharray="283" strokeDashoffset={283 - (283 * progress() / 100)} className="transition-all duration-1000 ease-linear" />
                            </svg>
                        </div>
                        <span className="font-bold font-mono tabular-nums text-lg">{formatTime(timeLeft)}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default PomodoroTimer;
