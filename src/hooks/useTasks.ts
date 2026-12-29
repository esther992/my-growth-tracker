import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Task, TaskCategory } from '../types';
import { taskService } from '../services/taskService';
export function useTasks() {
 const [tasks, setTasks] = useState<Task[]>(() => taskService.getAll());
 const refresh = useCallback(() => setTasks(taskService.getAll()), []);
 useEffect(() => { const onStorage = () => refresh(); window.addEventListener('storage', onStorage); return () => window.removeEventListener('storage', onStorage); }, [refresh]);
 const addTask = useCallback((title: string, category: TaskCategory, date?: string) => { taskService.create(title, category, date); refresh(); }, [refresh]);
 const toggleTask = useCallback((id: string) => { taskService.toggle(id); refresh(); }, [refresh]);
 const deleteTask = useCallback((id: string) => { taskService.delete(id); refresh(); }, [refresh]);
 const completed = useMemo(() => tasks.filter(t => t.completed), [tasks]);
 const pending = useMemo(() => tasks.filter(t => !t.completed), [tasks]);
 return { tasks, completed, pending, addTask, toggleTask, deleteTask };
}