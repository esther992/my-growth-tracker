import type { Task, TaskCategory } from '../types';
import { storageService } from './storageService';
const KEY = 'tasks';
const today = () => new Date().toISOString().slice(0, 10);
export const taskService = {
  getAll: () => storageService.get<Task[]>(KEY, []),
  create(title: string, category: TaskCategory, dueDate = today()): Task {
    const task: Task = { id: crypto.randomUUID(), title: title.trim(), category, dueDate, completed: false, createdAt: new Date().toISOString() };
    storageService.set(KEY, [task, ...this.getAll()]);
    return task;
  },
  toggle(id: string): Task[] {
    const updated = this.getAll().map(task => task.id === id
      ? { ...task, completed: !task.completed, completedAt: !task.completed ? new Date().toISOString() : undefined }
      : task);
    storageService.set(KEY, updated); return updated;
  },
  delete(id: string): Task[] {
    const updated = this.getAll().filter(task => task.id !== id);
    storageService.set(KEY, updated); return updated;
  },
  update(task: Task): Task[] {
    const updated = this.getAll().map(item => item.id === task.id ? task : item);
    storageService.set(KEY, updated); return updated;
  }
};