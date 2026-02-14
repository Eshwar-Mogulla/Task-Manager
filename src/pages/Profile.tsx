import { useState, useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { useUserStore } from '../store/useUserStore';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Shield, Award, Calendar, LogOut, Edit2, X, Check, Camera } from 'lucide-react';

const Profile = () => {
    const tasks = useTaskStore((state) => state.tasks);
    const { user, updateProfile, logout } = useUserStore();

    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: user.name,
        email: user.email,
        avatar: user.avatar,
    });

    // Sync editForm when user data changes (e.g. after save)
    useEffect(() => {
        setEditForm({
            name: user.name,
            email: user.email,
            avatar: user.avatar,
        });
    }, [user]);

    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'done').length,
        inProgress: tasks.filter(t => t.status === 'in-progress').length,
        highPriority: tasks.filter(t => t.priority === 'high').length
    };

    const handleSave = () => {
        updateProfile(editForm);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditForm({
            name: user.name,
            email: user.email,
            avatar: user.avatar,
        });
        setIsEditing(false);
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
            {/* Header Section */}
            <motion.div variants={item} className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">My Profile</h2>
                    <p className="text-muted-foreground mt-2">Manage your account settings and preferences.</p>
                </div>
                <div className="flex gap-2">
                    {/* Placeholder for Sign Out logic */}
                    <button
                        onClick={() => logout()}
                        className="flex items-center gap-2 px-4 py-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </motion.div>

            <div className="grid gap-8 md:grid-cols-3">
                {/* User Info Card */}
                <motion.div variants={item} className="md:col-span-1 space-y-6">
                    <div className="glass-card p-6 rounded-xl text-center space-y-4 relative group">
                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="absolute top-4 right-4 p-2 rounded-full bg-background/50 hover:bg-background text-muted-foreground hover:text-foreground transition-all opacity-0 group-hover:opacity-100"
                                title="Edit Profile"
                            >
                                <Edit2 size={16} />
                            </button>
                        )}

                        <div className="relative inline-block">
                            <img
                                src={isEditing ? editForm.avatar : user.avatar}
                                alt={user.name}
                                className="w-24 h-24 rounded-full mx-auto border-4 border-primary/20 object-cover"
                            />
                            {isEditing && (
                                <div
                                    className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center cursor-pointer transition-opacity hover:bg-black/50"
                                    onClick={() => document.getElementById('avatar-upload')?.click()}
                                >
                                    <Camera size={24} className="text-white opactiy-80" />
                                </div>
                            )}
                            <div className="absolute bottom-0 right-0 p-1.5 bg-primary rounded-full border-4 border-background">
                                <User size={14} className="text-primary-foreground" />
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {isEditing ? (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-3"
                                >
                                    <div>
                                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block text-left">Name</label>
                                        <input
                                            type="text"
                                            value={editForm.name}
                                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            className="w-full bg-background/50 border border-input rounded px-2 py-1 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block text-left">Email</label>
                                        <input
                                            type="email"
                                            value={editForm.email}
                                            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                            className="w-full bg-background/50 border border-input rounded px-2 py-1 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block text-left">Avatar</label>
                                        <div className="flex items-center gap-4">
                                            <div className="relative group cursor-pointer" onClick={() => document.getElementById('avatar-upload')?.click()}>
                                                <img
                                                    src={editForm.avatar}
                                                    alt="Avatar Preview"
                                                    className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                                                />
                                                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Camera size={16} className="text-white" />
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-xs text-muted-foreground mb-2">Click image to upload. Max 500KB.</p>
                                                <input
                                                    id="avatar-upload"
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            if (file.size > 500000) {
                                                                alert("File is too large! Please choose an image under 500KB.");
                                                                return;
                                                            }
                                                            const reader = new FileReader();
                                                            reader.onloadend = () => {
                                                                setEditForm({ ...editForm, avatar: reader.result as string });
                                                            };
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 justify-center pt-2">
                                        <button
                                            onClick={handleCancel}
                                            className="p-1.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20"
                                        >
                                            <X size={16} />
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            className="p-1.5 rounded-full bg-green-500/10 text-green-600 hover:bg-green-500/20"
                                        >
                                            <Check size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="space-y-1"
                                >
                                    <h3 className="text-xl font-bold">{user.name}</h3>
                                    <p className="text-sm text-muted-foreground">{user.email}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {!isEditing && (
                            <div className="flex items-center justify-center gap-2 pt-2">
                                <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold flex items-center gap-1">
                                    <Award size={12} />
                                    {user.role}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="glass-card p-6 rounded-xl space-y-4">
                        <h4 className="font-semibold flex items-center gap-2">
                            <Shield size={18} className="text-primary" />
                            Account Details
                        </h4>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-3 text-muted-foreground">
                                <Mail size={16} />
                                <span>{user.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-muted-foreground">
                                <Calendar size={16} />
                                <span>Joined {user.joinDate}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Main Content Area */}
                <div className="md:col-span-2 space-y-6">
                    {/* Stats Overview */}
                    <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="glass-card p-4 rounded-xl text-center">
                            <p className="text-2xl font-bold text-primary">{stats.total}</p>
                            <p className="text-xs text-muted-foreground">Total Tasks</p>
                        </div>
                        <div className="glass-card p-4 rounded-xl text-center">
                            <p className="text-2xl font-bold text-green-500">{stats.completed}</p>
                            <p className="text-xs text-muted-foreground">Completed</p>
                        </div>
                        <div className="glass-card p-4 rounded-xl text-center">
                            <p className="text-2xl font-bold text-orange-500">{stats.inProgress}</p>
                            <p className="text-xs text-muted-foreground">In Progress</p>
                        </div>
                        <div className="glass-card p-4 rounded-xl text-center">
                            <p className="text-2xl font-bold text-red-500">{stats.highPriority}</p>
                            <p className="text-xs text-muted-foreground">High Priority</p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default Profile;
