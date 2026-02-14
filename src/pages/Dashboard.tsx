import { useTaskStore } from '../store/useTaskStore';
import { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import TaskListModal from '../components/TaskListModal';
import type { Task } from '../store/useTaskStore';

import type { LucideIcon } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, delay, onClick }: { title: string, value: number, icon: LucideIcon, color: string, delay: number, onClick?: () => void }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        onClick={onClick}
        className={`glass-card p-6 rounded-xl flex items-center justify-between ${onClick ? 'cursor-pointer hover:border-primary/50 transition-colors' : ''}`}
    >
        <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg bg-opacity-20 ${color}`}>
            <Icon size={24} className={color.replace('bg-', 'text-')} />
        </div>
    </motion.div>
);

const Dashboard = () => {
    const tasks = useTaskStore((state) => state.tasks);
    const [modalConfig, setModalConfig] = useState<{ title: string, tasks: Task[] } | null>(null);

    const stats = useMemo(() => {
        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === 'done').length;
        const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
        const todo = tasks.filter((t) => t.status === 'todo').length;
        const highPriority = tasks.filter((t) => t.priority === 'high' && t.status !== 'done').length;

        return { total, completed, inProgress, todo, highPriority };
    }, [tasks]);

    const data = [
        { name: 'To Do', value: stats.todo, color: '#94a3b8' }, // slate-400
        { name: 'In Progress', value: stats.inProgress, color: '#3b82f6' }, // blue-500
        { name: 'Completed', value: stats.completed, color: '#22c55e' }, // green-500
    ];

    const handleCardClick = (type: 'total' | 'in-progress' | 'completed' | 'high') => {
        let filteredTasks: Task[] = [];
        let title = '';

        switch (type) {
            case 'total':
                filteredTasks = tasks;
                title = 'All Tasks';
                break;
            case 'in-progress':
                filteredTasks = tasks.filter((t) => t.status === 'in-progress');
                title = 'In Progress Tasks';
                break;
            case 'completed':
                filteredTasks = tasks.filter((t) => t.status === 'done');
                title = 'Completed Tasks';
                break;
            case 'high':
                filteredTasks = tasks.filter((t) => t.priority === 'high' && t.status !== 'done');
                title = 'High Priority (Pending)';
                break;
        }

        setModalConfig({ title, tasks: filteredTasks });
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                <p className="text-muted-foreground mt-2">Welcome back! Here's your productivity overview.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Tasks"
                    value={stats.total}
                    icon={Circle}
                    color="bg-blue-500/10 text-blue-500"
                    delay={0.1}
                    onClick={() => handleCardClick('total')}
                />
                <StatCard
                    title="In Progress"
                    value={stats.inProgress}
                    icon={Clock}
                    color="bg-orange-500/10 text-orange-500"
                    delay={0.2}
                    onClick={() => handleCardClick('in-progress')}
                />
                <StatCard
                    title="Completed"
                    value={stats.completed}
                    icon={CheckCircle2}
                    color="bg-green-500/10 text-green-500"
                    delay={0.3}
                    onClick={() => handleCardClick('completed')}
                />
                <StatCard
                    title="High Priority"
                    value={stats.highPriority}
                    icon={AlertTriangle}
                    color="bg-red-500/10 text-red-500"
                    delay={0.4}
                    onClick={() => handleCardClick('high')}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="col-span-4 glass-card rounded-xl p-6"
                >
                    <h3 className="text-lg font-semibold mb-4">Task Distribution</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                                    itemStyle={{ color: 'var(--foreground)' }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="col-span-3 glass-card rounded-xl p-6"
                >
                    <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                        {tasks.slice(0, 5).map((task) => (
                            <div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                                <div>
                                    <p className="font-medium truncate max-w-[200px]">{task.title}</p>
                                    <p className="text-xs text-muted-foreground">{new Date(task.createdAt).toLocaleDateString()}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs ${task.status === 'done' ? 'bg-green-500/20 text-green-500' :
                                    task.status === 'in-progress' ? 'bg-blue-500/20 text-blue-500' :
                                        'bg-slate-500/20 text-slate-500'
                                    }`}>
                                    {task.status.replace('-', ' ')}
                                </span>
                            </div>
                        ))}
                        {tasks.length === 0 && <p className="text-muted-foreground">No tasks yet.</p>}
                    </div>
                </motion.div>
            </div>

            <TaskListModal
                isOpen={!!modalConfig}
                onClose={() => setModalConfig(null)}
                title={modalConfig?.title || ''}
                tasks={modalConfig?.tasks || []}
            />
        </div>
    );
};

export default Dashboard;
