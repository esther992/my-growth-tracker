import { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import type { Page } from '../components/layout/Sidebar';
import { useTasks } from '../hooks/useTasks';
import OverviewPage from '../features/overview/OverviewPage';
import TasksPage from '../features/tasks/TasksPage';
import CertificationsPage from '../features/certifications/CertificationsPage';
import AiLearningPage from '../features/ai-learning/AiLearningPage';
import CareerPage from '../features/career/CareerPage';
import SchedulePage from '../features/schedule/SchedulePage';
import WeeklyReviewPage from '../features/review/WeeklyReviewPage';
import LaterIdeasPage from '../features/later/LaterIdeasPage';
import InterviewPrepPage from '../features/interview/InterviewPrepPage';
export default function App(){
 const [page,setPage]=useState<Page>('Overview'); const {tasks,addTask,toggleTask,deleteTask}=useTasks();
 const content=()=>{
  switch(page){
   case 'Overview': return <OverviewPage tasks={tasks} onAdd={addTask} onToggle={toggleTask} onDelete={deleteTask} onNavigate={setPage}/>;
   case 'Tasks': return <TasksPage tasks={tasks} onAdd={addTask} onToggle={toggleTask} onDelete={deleteTask}/>;
   case 'Certifications': return <CertificationsPage onAddTask={addTask}/>;
   case 'AI learning': return <AiLearningPage onAddTask={addTask}/>;
   case 'Career switch': return <CareerPage onAddTask={addTask}/>;
   case 'Interview prep': return <InterviewPrepPage onAddTask={addTask}/>;
   case 'My schedule': return <SchedulePage/>;
   case 'Weekly review': return <WeeklyReviewPage tasks={tasks} onToggle={toggleTask} onDelete={deleteTask}/>;
   case 'Later ideas': return <LaterIdeasPage/>;
  }
 };
 return <AppLayout page={page} onNavigate={setPage}>{content()}</AppLayout>;
}