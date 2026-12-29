import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import TaskForm from '../../components/tasks/TaskForm';
import TaskList from '../../components/tasks/TaskList';
import type { Task, TaskCategory } from '../../types';
export default function TasksPage({tasks,onAdd,onToggle,onDelete}:{tasks:Task[];onAdd:(title:string,category:TaskCategory,date?:string)=>void;onToggle:(id:string)=>void;onDelete:(id:string)=>void}) {
 const [filter,setFilter]=useState<'All'|'Pending'|'Completed'>('All'); const [search,setSearch]=useState('');
 const visible=useMemo(()=>tasks.filter(t=>(filter==='All'||(filter==='Completed'?t.completed:!t.completed))&&t.title.toLowerCase().includes(search.toLowerCase())),[tasks,filter,search]);
 return <><PageHeader title="All tasks" subtitle="Your complete task history, including completed and pending work."/><section className="panel"><TaskForm onAdd={onAdd}/><div className="filterBar"><input placeholder="Search tasks..." value={search} onChange={e=>setSearch(e.target.value)}/><div>{(['All','Pending','Completed'] as const).map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f} ({f==='All'?tasks.length:f==='Completed'?tasks.filter(t=>t.completed).length:tasks.filter(t=>!t.completed).length})</button>)}</div></div><TaskList tasks={visible} onToggle={onToggle} onDelete={onDelete} emptyText="No tasks match this view."/></section></>;
}