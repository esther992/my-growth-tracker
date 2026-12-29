export type TaskCategory = 'AI learning' | 'Certifications' | 'Career switch' | 'Personal';
export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  dueDate: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}
export interface ExamTopic { id: string; title: string; completed: boolean }
export interface Certification {
  id: string; month: string; title: string; examDate: string;
  status: 'Upcoming' | 'In progress' | 'Ready' | 'Completed';
  topics: ExamTopic[];
}
export interface ScheduleEntry {
  id: string; day: string; title: string; startTime: string; endTime: string; type: 'Work' | 'Teaching' | 'Personal';
}
export interface Reflection { wins: string; blockers: string; nextWeek: string }
export interface CareerItem { id: string; title: string; description: string; completed: boolean }
export interface JobDescription {
  id: string;
  role: string;
  company: string;
  source: string;
  content: string;
  savedAt: string;
}