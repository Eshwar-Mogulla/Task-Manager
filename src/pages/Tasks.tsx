import { useState } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import type { Task } from '../store/useTaskStore';
import { DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, MoreVertical, Calendar, Search, Filter, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import TaskModal from '../components/TaskModal';

// Sortable Task Card
const SortableTaskCard = ({ task, onEdit }: { task: Task, onEdit: (task: Task) => void }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id, data: { task } });
    const { updateTask, deleteTask } = useTaskStore();
    const [showMenu, setShowMenu] = useState(false);

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const toggleStatus = () => {
        const newStatus = task.status === 'done' ? 'todo' : 'done';
        updateTask(task.id, { status: newStatus });
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <div
                onClick={() => onEdit(task)}
                className="glass-card p-4 rounded-lg cursor-grab active:cursor-grabbing group hover:border-primary/50 transition-colors bg-card/60 relative"
            >
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={task.status === 'done'}
                            onChange={toggleStatus}
                            className="w-4 h-4 accent-primary cursor-pointer z-10"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                        // Stop propagation to prevent drag start when clicking checkbox
                        />
                        <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${task.priority === 'high' ? 'bg-red-500/20 text-red-500' :
                            task.priority === 'medium' ? 'bg-orange-500/20 text-orange-500' :
                                'bg-blue-500/20 text-blue-500'
                            }`}>
                            {task.priority}
                        </span>
                    </div>

                    <div className="relative">
                        <button
                            className={`p-1 hover:bg-muted rounded text-muted-foreground transition-opacity ${showMenu ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowMenu(!showMenu);
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                        >
                            <MoreVertical size={16} />
                        </button>
                        {showMenu && (
                            <div className="absolute right-0 top-6 bg-popover border border-border rounded-md shadow-lg z-20 py-1 min-w-[100px] animate-in fade-in zoom-in-95 duration-100">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteTask(task.id);
                                        setShowMenu(false);
                                    }}
                                    className="w-full text-left px-3 py-1.5 text-sm text-destructive hover:bg-muted flex items-center gap-2"
                                    onPointerDown={(e) => e.stopPropagation()}
                                >
                                    <Trash2 size={14} />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                    {showMenu && (
                        <div
                            className="fixed inset-0 z-10"
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowMenu(false);
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                        />
                    )}
                </div>
                <h4 className={`font-medium mb-1 line-clamp-2 ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>{task.title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
                    <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        <span>{task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'No date'}</span>
                    </div>
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] text-primary">
                        U
                    </div>
                </div>
            </div>
        </div>
    );
};

// Overlay Card (for drag preview)
const TaskCardOverlay = ({ task }: { task: Task }) => {
    return (
        <div className="glass-card p-4 rounded-lg cursor-grabbing border-primary shadow-2xl bg-card">
            <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${task.priority === 'high' ? 'bg-red-500/20 text-red-500' :
                    task.priority === 'medium' ? 'bg-orange-500/20 text-orange-500' :
                        'bg-blue-500/20 text-blue-500'
                    }`}>
                    {task.priority}
                </span>
            </div>
            <h4 className="font-medium mb-1 line-clamp-2">{task.title}</h4>
        </div>
    );
};

// Column component with SortableContext
const Column = ({ id, title, tasks, onEditTask }: { id: string, title: string, tasks: Task[], onEditTask: (task: Task) => void }) => {
    const { setNodeRef } = useDroppable({ id });

    return (
        <div ref={setNodeRef} className="flex flex-col h-full max-h-full bg-muted/30 rounded-xl p-4 border border-border/50">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">{title}</h3>
                <span className="bg-background/50 px-2 py-1 rounded text-xs font-mono text-muted-foreground">{tasks.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 min-h-[100px]">
                <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <SortableTaskCard key={task.id} task={task} onEdit={onEditTask} />
                    ))}
                </SortableContext>
            </div>
        </div>
    );
};


const Tasks = () => {
    const { tasks, moveTask } = useTaskStore();
    const [activeId, setActiveId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high'>('all');

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
        return matchesSearch && matchesPriority;
    });

    const todoTasks = filteredTasks.filter((t) => t.status === 'todo');
    const inProgressTasks = filteredTasks.filter((t) => t.status === 'in-progress');
    const doneTasks = filteredTasks.filter((t) => t.status === 'done');

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { over } = event;
        if (!over) return;

        // We only care about moving between columns in dragEnd for simplicity in this demo,
        // but standard dnd-kit logic usually handles reordering here.
        // For a simple Kanban, we can just update status on drop.
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        // Find the container (status) of the over item or if it's a container itself
        let newStatus: Task['status'] | undefined;

        if (overId === 'todo' || overId === 'in-progress' || overId === 'done') {
            newStatus = overId as Task['status'];
        } else {
            // It's a task, find its status
            const overTask = tasks.find(t => t.id === overId);
            if (overTask) {
                newStatus = overTask.status;
            }
        }

        if (newStatus) {
            moveTask(activeId, newStatus);
        }
    };

    const handleEditTask = (task: Task) => {
        setEditingTask(task);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTask(null);
    };

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
                    <p className="text-muted-foreground mt-1">Manage and organize your workflow.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none w-48 sm:w-64 transition-all"
                        />
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <select
                            value={filterPriority}
                            onChange={(e) => setFilterPriority(e.target.value as 'all' | 'low' | 'medium' | 'high')}
                            className="pl-9 pr-8 py-2 bg-background border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer"
                        >
                            <option value="all">All Priorities</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                        <Plus size={18} />
                        New Task
                    </button>
                    <TaskModal
                        isOpen={isModalOpen || !!editingTask}
                        onClose={handleCloseModal}
                        task={editingTask}
                    />
                </div>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 min-h-0">
                    <Column id="todo" title="To Do" tasks={todoTasks} onEditTask={handleEditTask} />
                    <Column id="in-progress" title="In Progress" tasks={inProgressTasks} onEditTask={handleEditTask} />
                    <Column id="done" title="Done" tasks={doneTasks} onEditTask={handleEditTask} />
                </div>
                <DragOverlay>
                    {activeId ? <TaskCardOverlay task={tasks.find(t => t.id === activeId)!} /> : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
};

export default Tasks;
