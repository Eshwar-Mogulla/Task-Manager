import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import type { Task } from '../store/useTaskStore';

interface TaskListModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    tasks: Task[];
}

const TaskListModal = ({ isOpen, onClose, title, tasks }: TaskListModalProps) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, x: '-50%', y: '-45%' }}
                        animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
                        exit={{ opacity: 0, scale: 0.95, x: '-50%', y: '-45%' }}
                        className="fixed left-1/2 top-1/2 w-full max-w-md bg-card border border-border rounded-xl shadow-xl z-50 p-6 max-h-[80vh] flex flex-col"
                    >
                        <div className="flex items-center justify-between mb-4 flex-shrink-0">
                            <h2 className="text-xl font-semibold">{title}</h2>
                            <button onClick={onClose} className="p-1 hover:bg-muted rounded text-muted-foreground transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="overflow-y-auto pr-2 custom-scrollbar space-y-3">
                            {tasks.map((task) => (
                                <div key={task.id} className="p-3 rounded-lg border border-border/50 bg-background/50 hover:bg-background/80 transition-colors">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className={`font-medium text-sm line-clamp-1 ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                                            {task.title}
                                        </h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider flex-shrink-0 ${task.priority === 'high' ? 'bg-red-500/20 text-red-500' :
                                                task.priority === 'medium' ? 'bg-orange-500/20 text-orange-500' :
                                                    'bg-blue-500/20 text-blue-500'
                                            }`}>
                                            {task.priority}
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{task.description}</p>
                                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Calendar size={10} />
                                            <span>{task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'No date'}</span>
                                        </div>
                                        <span className={`px-1.5 py-0.5 rounded-full ${task.status === 'done' ? 'bg-green-500/10 text-green-500' :
                                                task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-500' :
                                                    'bg-slate-500/10 text-slate-500'
                                            }`}>
                                            {task.status.replace('-', ' ')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {tasks.length === 0 && (
                                <div className="text-center py-8 text-muted-foreground text-sm">
                                    No tasks found in this category.
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default TaskListModal;
