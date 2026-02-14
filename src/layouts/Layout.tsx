import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Settings, User } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useUserStore } from '../store/useUserStore';

const Sidebar = () => {
    return (
        <div className="w-64 bg-card border-r border-border h-screen p-4 flex flex-col">
            <div className="text-2xl font-bold mb-8 text-primary">TaskFlow</div>
            <nav className="flex-1 space-y-2">
                <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
                    }
                >
                    <LayoutDashboard size={20} />
                    Dashboard
                </NavLink>
                <NavLink
                    to="/tasks"
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
                    }
                >
                    <CheckSquare size={20} />
                    Tasks
                </NavLink>
                <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
                    }
                >
                    <User size={20} />
                    Profile
                </NavLink>
            </nav>
            <div className="border-t border-border pt-4">
                <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
                    }
                >
                    <Settings size={20} />
                    Settings
                </NavLink>
            </div>
        </div>
    );
};

const Header = () => {
    const { user } = useUserStore();
    return (
        <header className="h-16 border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between px-6">
            <h1 className="text-xl font-semibold">Overview</h1>
            <div className="flex items-center gap-4">
                <ThemeToggle />
                <NavLink to="/profile" className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary hover:bg-primary/30 transition-colors overflow-hidden">
                    <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
                </NavLink>
            </div>
        </header>
    );
};

import PomodoroTimer from '../components/PomodoroTimer';

const Layout = () => {
    return (
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-auto p-6 relative">
                    <Outlet />
                    <PomodoroTimer />
                </main>
            </div>
        </div>
    );
};

export default Layout;
