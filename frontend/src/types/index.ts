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
export type ApplicationStatus = 'Saved' | 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Rejected' | 'Closed';
export interface JobApplication {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  appliedAt: string;
  followUpAt: string;
  resumeVersion: string;
  recruiter: string;
  notes: string;
}
export type PortfolioStatus = 'Idea' | 'In progress' | 'Completed' | 'On hold';
export interface PortfolioProject {
  id: string;
  name: string;
  goal: string;
  githubUrl: string;
  demoUrl: string;
  technologies: string;
  status: PortfolioStatus;
  proof: string;
}
export interface JobDescription {
  id: string;
  role: string;
  company: string;
  source: string;
  content: string;
  savedAt: string;
}
export type InterviewTopic = 'Claude/API' | 'Coding' | 'System design' | 'Behavioral' | 'Projects' | 'Other';
export type InterviewDifficulty = 'Easy' | 'Medium' | 'Hard';
export interface InterviewQuestion {
  id: string;
  question: string;
  topic: InterviewTopic;
  difficulty: InterviewDifficulty;
  answer: string;
  confidence: number;
  lastPracticed: string;
}
export interface CareerAnalysisResult {
  keyRequirements: string[];
  skillGaps: string[];
  projectMatches: Array<{
    project: string;
    requirementsAddressed: string[];
    missingEvidence: string[];
  }>;
  sevenDayPlan: string[];
  linkedinDraft: string;
  naukriDraft: string;
}