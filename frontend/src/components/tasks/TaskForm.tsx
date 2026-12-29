import { useState } from 'react';
import type { TaskCategory } from '../../types';
export default function TaskForm({onAdd}:{onAdd:(title:string,category:TaskCategory,date?:string)=>void}) {
 const [title,setTitle]=useState(''); const [category,setCategory]=useState<TaskCategory>('AI learning'); const [date,setDate]=useState(new Date().toISOString().slice(0,10));
 const submit=(e:React.FormEvent)=>{e.preventDefault();if(!title.trim())return;onAdd(title,category,date);setTitle('');};
 return <form className="taskForm" onSubmit={submit}><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="What would you like to accomplish?" aria-label="Task title" required/><select value={category} onChange={e=>setCategory(e.target.value as TaskCategory)}><option>AI learning</option><option>Certifications</option><option>Career switch</option><option>Personal</option></select><input type="date" value={date} onChange={e=>setDate(e.target.value)}/><button className="primaryButton">Add task</button></form>;
}