import { useState } from 'react';
import { useUserStore } from '../store/useUserStore';
import { useThemeStore } from '../store/useThemeStore';
import { useTaskStore } from '../store/useTaskStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Moon, Lock, Clock, AlertTriangle, Trash2, User, Settings as SettingsIcon } from 'lucide-react';

const Settings = () => {
    const { user, togglePreference, updatePomodoroSettings, updatePassword, deleteAccount } = useUserStore();
    const { theme, toggleTheme } = useThemeStore();
    const { clearTasks } = useTaskStore();

    const [passwordForm, setPasswordForm] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    const [showPasswordSection, setShowPasswordSection] = useState(false);

    const handlePasswordUpdate = () => {
        if (passwordForm.new !== passwordForm.confirm) {
            alert("New passwords do not match!");
            return;
        }
        if (passwordForm.new.length < 6) {
            alert("Password must be at least 6 characters");
            return;
        }
        updatePassword(passwordForm.new);
        alert("Password updated successfully!");
        setPasswordForm({ current: '', new: '', confirm: '' });
        setShowPasswordSection(false);
    };

    const handleDeleteAccount = () => {
        if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            deleteAccount();
            window.location.reload(); // Reset app state
        }
    };

    const handleClearTasks = () => {
        if (confirm("Are you sure you want to clear all tasks? This cannot be undone.")) {
            clearTasks();
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-4xl mx-auto space-y-8"
        >
            <motion.div variants={item}>
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground mt-2">Manage your preferences and account settings.</p>
            </motion.div>

            <motion.div variants={item} className="glass-card rounded-xl overflow-hidden">
                <div className="p-6 border-b border-border/50">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                        <SettingsIcon size={20} className="text-primary" />
                        App Settings
                    </h3>
                </div>
                <div className="p-6 space-y-8">
                    {/* Theme & Notifications */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Appearance & Notifications</h4>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <h4 className="font-medium flex items-center gap-2">
                                    <Bell size={16} />
                                    Notifications
                                </h4>
                                <p className="text-xs text-muted-foreground">Receive updates about your tasks</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={user.preferences.notifications}
                                    onChange={() => togglePreference('notifications')}
                                />
                                <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <h4 className="font-medium flex items-center gap-2">
                                    <Moon size={16} />
                                    Dark Mode
                                </h4>
                                <p className="text-xs text-muted-foreground">Toggle application theme</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={theme === 'dark'}
                                    onChange={toggleTheme}
                                />
                                <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>
                    </div>

                    {/* Productivity Settings */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Productivity (Pomodoro)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Work Duration (min)</label>
                                <div className="flex items-center gap-2 bg-background/50 p-2 rounded-lg border border-input">
                                    <Clock size={16} className="text-primary" />
                                    <input
                                        type="number"
                                        min="1"
                                        max="60"
                                        value={user.preferences.pomodoro?.workDuration ?? 25}
                                        onChange={(e) => updatePomodoroSettings({ workDuration: parseInt(e.target.value) || 25 })}
                                        className="w-full bg-transparent outline-none text-sm"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Short Break (min)</label>
                                <div className="flex items-center gap-2 bg-background/50 p-2 rounded-lg border border-input">
                                    <Clock size={16} className="text-green-500" />
                                    <input
                                        type="number"
                                        min="1"
                                        max="30"
                                        value={user.preferences.pomodoro?.shortBreakDuration ?? 5}
                                        onChange={(e) => updatePomodoroSettings({ shortBreakDuration: parseInt(e.target.value) || 5 })}
                                        className="w-full bg-transparent outline-none text-sm"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Long Break (min)</label>
                                <div className="flex items-center gap-2 bg-background/50 p-2 rounded-lg border border-input">
                                    <Clock size={16} className="text-blue-500" />
                                    <input
                                        type="number"
                                        min="1"
                                        max="60"
                                        value={user.preferences.pomodoro?.longBreakDuration ?? 15}
                                        onChange={(e) => updatePomodoroSettings({ longBreakDuration: parseInt(e.target.value) || 15 })}
                                        className="w-full bg-transparent outline-none text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Security Settings */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Security</h4>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-medium flex items-center gap-2">
                                        <Lock size={16} />
                                        Password
                                    </h4>
                                    <p className="text-xs text-muted-foreground">Update your account password</p>
                                </div>
                                <button
                                    onClick={() => setShowPasswordSection(!showPasswordSection)}
                                    className="text-sm text-primary hover:underline"
                                >
                                    {showPasswordSection ? 'Cancel' : 'Change Password'}
                                </button>
                            </div>

                            <AnimatePresence>
                                {showPasswordSection && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="space-y-3 bg-background/30 p-4 rounded-lg border border-border/50"
                                    >
                                        <div>
                                            <input
                                                type="password"
                                                placeholder="Current Password"
                                                value={passwordForm.current}
                                                onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                                                className="w-full bg-background border border-input rounded p-2 text-sm outline-none focus:border-primary"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                type="password"
                                                placeholder="New Password"
                                                value={passwordForm.new}
                                                onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                                                className="w-full bg-background border border-input rounded p-2 text-sm outline-none focus:border-primary"
                                            />
                                            <input
                                                type="password"
                                                placeholder="Confirm New"
                                                value={passwordForm.confirm}
                                                onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                                                className="w-full bg-background border border-input rounded p-2 text-sm outline-none focus:border-primary"
                                            />
                                        </div>
                                        <button
                                            onClick={handlePasswordUpdate}
                                            className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                                        >
                                            Update Password
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="space-y-4 pt-4 border-t border-destructive/20">
                        <h4 className="text-sm font-semibold text-destructive uppercase tracking-wider flex items-center gap-2">
                            <AlertTriangle size={16} />
                            Danger Zone
                        </h4>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="p-4 border border-destructive/20 rounded-lg bg-destructive/5 space-y-3">
                                <div className="flex items-center gap-2 text-destructive font-medium">
                                    <Trash2 size={16} />
                                    Clear Data
                                </div>
                                <p className="text-xs text-muted-foreground">Delete all your tasks permanently.</p>
                                <button
                                    onClick={handleClearTasks}
                                    className="w-full py-2 border border-destructive/30 text-destructive rounded-lg text-sm hover:bg-destructive/10 transition-colors"
                                >
                                    Clear All Tasks
                                </button>
                            </div>
                            <div className="p-4 border border-destructive/20 rounded-lg bg-destructive/5 space-y-3">
                                <div className="flex items-center gap-2 text-destructive font-medium">
                                    <User size={16} />
                                    Delete Account
                                </div>
                                <p className="text-xs text-muted-foreground">Permanently remove your account.</p>
                                <button
                                    onClick={handleDeleteAccount}
                                    className="w-full py-2 bg-destructive text-destructive-foreground rounded-lg text-sm hover:bg-destructive/90 transition-colors"
                                >
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Settings;
