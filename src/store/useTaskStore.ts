import { create } from 'zustand';
import { persist } from 'zustand/middleware';


export interface Task {
    id: string;
    title: string;
    description: string;
    status: 'todo' | 'in-progress' | 'done';
    priority: 'low' | 'medium' | 'high';
    createdAt: string;
    dueDate?: string;
}

interface TaskState {
    tasks: Task[];
    addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;
    deleteTask: (id: string) => void;
    moveTask: (id: string, newStatus: Task['status']) => void;
    clearTasks: () => void;
}

export const useTaskStore = create<TaskState>()(
    persist(
        (set) => ({
            tasks: [
                {
                    id: '1',
                    title: 'Design UI Mockups',
                    description: 'Create high-fidelity mockups for the dashboard.',
                    status: 'todo',
                    priority: 'high',
                    createdAt: new Date().toISOString(),
                    dueDate: new Date(Date.now() + 86400000).toISOString(),
                },
                {
                    id: '2',
                    title: 'Setup Project Repo',
                    description: 'Initialize Git repository and install dependencies.',
                    status: 'done',
                    priority: 'medium',
                    createdAt: new Date().toISOString(),
                },
                {
                    id: '3',
                    title: 'Implement Auth',
                    description: 'Setup JWT authentication using Node.js.',
                    status: 'in-progress',
                    priority: 'high',
                    createdAt: new Date().toISOString(),
                }
            ],
            addTask: (task) =>
                set((state) => ({
                    tasks: [
                        ...state.tasks,
                        { ...task, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
                    ],
                })),
            updateTask: (id, updates) =>
                set((state) => ({
                    tasks: state.tasks.map((task) =>
                        task.id === id ? { ...task, ...updates } : task
                    ),
                })),
            deleteTask: (id) =>
                set((state) => ({
                    tasks: state.tasks.filter((task) => task.id !== id),
                })),
            moveTask: (id, newStatus) =>
                set((state) => ({
                    tasks: state.tasks.map((task) =>
                        task.id === id ? { ...task, status: newStatus } : task
                    ),
                })),
            clearTasks: () => set({ tasks: [] }),
        }),
        {
            name: 'task-storage',
        }
    )
);
