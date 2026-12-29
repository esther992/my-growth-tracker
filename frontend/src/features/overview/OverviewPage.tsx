import { useState } from 'react';
import { Award, Brain, BriefcaseBusiness, CheckCircle2, ChevronRight, Flame, Target } from 'lucide-react';
import type { Task } from '../../types';
import type { Page } from '../../components/layout/Sidebar';
import TaskForm from '../../components/tasks/TaskForm';
import TaskList from '../../components/tasks/TaskList';
import PageHeader from '../../components/common/PageHeader';
import { useLocalStorage } from '../../hooks/useLocalStorage';

interface LearningRecord { date: string; note: string }

const learningPrompts = [
  'Learn one concept and explain it in your own words.',
  'Spend 10 minutes exploring the official documentation for a tool you use.',
  'Try a small example, tutorial, or coding exercise.',
  'Review one topic from a certification roadmap.',
  'Read a real job description and note one skill you want to strengthen.',
  'Build or improve one small part of a project.',
  'Teach yourself a concept by writing a short summary.'
];

const localDateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function calculateStreak(dates: string[]) {
  const dateSet = new Set(dates);
  const cursor = new Date();
  if (!dateSet.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dateSet.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function OverviewPage({tasks,onAdd,onToggle,onDelete,onNavigate}:{tasks:Task[];onAdd:any;onToggle:(id:string)=>void;onDelete:(id:string)=>void;onNavigate:(p:Page)=>void}) {
 const today=new Date().toISOString().slice(0,10); const todayTasks=tasks.filter(t=>t.dueDate===today); const completed=todayTasks.filter(t=>t.completed).length;
 const [learningRecords,setLearningRecords]=useLocalStorage<LearningRecord[]>('mgt.learning-records',[]);
 const completedToday=learningRecords.some(record=>record.date===localDateKey());
 const streak=calculateStreak(learningRecords.map(record=>record.date));
 const [learningNote,setLearningNote]=useState('');
 const prompt=learningPrompts[new Date().getDay()];
 const lastSevenDays=Array.from({length:7},(_,index)=>{
  const date=new Date();
  date.setDate(date.getDate()-(6-index));
  const key=localDateKey(date);
  return {key,label:date.toLocaleDateString('en-IN',{weekday:'narrow'}),done:learningRecords.some(record=>record.date===key)};
 });
 const focusAreas=[
  {title:'AI learning',description:'Claude, AI tools and practical experiments',icon:Brain,page:'AI learning' as Page,tone:'lavender'},
  {title:'Certifications',description:'Five exams across January to May',icon:Award,page:'Certifications' as Page,tone:'mint'},
  {title:'Career switch',description:'Job descriptions, skills and projects',icon:BriefcaseBusiness,page:'Career switch' as Page,tone:'peach'}
 ];
 return <><PageHeader title="Your growth, one step at a time" subtitle={new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · Keep your priorities clear and realistic.'}/><section className="hero"><div><small>YOUR 2027 DIRECTION</small><h2>Learn. Build. Move forward.</h2><p>Focus on Claude and practical AI skills, complete your certifications, and prepare for your next role.</p><button className="lightButton" onClick={()=>onNavigate('Certifications')}>View certification roadmap →</button></div><Brain size={78}/></section><div className="stats"><div className="stat"><Target/><small>TODAY'S TASKS</small><b>{completed}/{todayTasks.length}</b><span>completed today</span></div><div className="stat"><Award/><small>CERTIFICATIONS</small><b>5</b><span>January – May 2027</span></div><div className="stat"><BriefcaseBusiness/><small>CAREER GOAL</small><b>2027</b><span>AI-focused developer role</span></div></div><section className="panel learningHabit"><div className="habitCopy"><span className="habitIcon"><Flame size={21}/></span><div><small>A LITTLE EVERY DAY</small><h2>{completedToday?'You learned something today!':'Learn something today'}</h2><p>{prompt} Even 10 minutes counts.</p></div></div><div className="habitProgress"><div className="habitDays">{lastSevenDays.map(day=><div key={day.key} className={day.done?'done':''}><b>{day.done?<CheckCircle2 size={15}/>:<span/>}</b><small>{day.label}</small></div>)}</div>{completedToday?<div className="habitProof"><CheckCircle2 size={15}/><span>{learningRecords.find(record=>record.date===localDateKey())?.note}</span></div>:<div className="habitProofForm"><input value={learningNote} onChange={event=>setLearningNote(event.target.value)} placeholder="What did you learn or complete today?" aria-label="Daily learning proof"/><button className="primaryButton" onClick={()=>{const note=learningNote.trim();if(!note)return;setLearningRecords([...learningRecords,{date:localDateKey(),note}]);setLearningNote('');}} disabled={!learningNote.trim()}><CheckCircle2 size={14}/> Record learning</button></div>}<div className="habitAction"><span><b>{streak}</b> day streak</span></div></div></section><div className="overviewGrid"><section className="panel"><div className="panelHeading"><div><h2>Today's priorities</h2><p>Add tasks and mark them complete as you go.</p></div><span className="pill">{completed}/{todayTasks.length} done</span></div><TaskForm onAdd={onAdd}/><TaskList tasks={todayTasks} onToggle={onToggle} onDelete={onDelete} emptyText="No tasks for today yet. Add your first priority above."/></section><section className="panel focusPanel"><div className="panelHeading"><div><h2>Your focus areas</h2><p>Keep the important things visible.</p></div></div>{focusAreas.map(({title,description,icon:Icon,page,tone})=><button className="focusRow" key={title} onClick={()=>onNavigate(page)}><span className={`focusIcon ${tone}`}><Icon size={19}/></span><span><b>{title}</b><small>{description}</small></span><ChevronRight size={17}/></button>)}</section></div><div className="tip"><CheckCircle2 size={18}/><span><b>Make room for real life.</b> Work and teaching are commitments, not unfinished goals. Plan learning around the time and energy you actually have.</span></div></>;
}