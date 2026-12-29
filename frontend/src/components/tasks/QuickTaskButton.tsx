import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { TaskCategory } from '../../types';

export default function QuickTaskButton({category,title,onAdd}:{category:TaskCategory;title:string;onAdd:(title:string,category:TaskCategory,date?:string)=>void}) {
  const [open,setOpen]=useState(false);
  const [taskTitle,setTaskTitle]=useState(title);
  const save=()=> {
    if (!taskTitle.trim()) return;
    onAdd(taskTitle.trim(),category);
    setTaskTitle(title);
    setOpen(false);
  };
  return <div className="quickTask">
    {open ? <div className="quickTaskForm">
      <input autoFocus value={taskTitle} onChange={event=>setTaskTitle(event.target.value)} onKeyDown={event=>{if(event.key==='Enter')save();if(event.key==='Escape')setOpen(false);}} aria-label="Task title"/>
      <button className="primaryButton" onClick={save}>Add</button>
      <button className="iconButton" onClick={()=>setOpen(false)} aria-label="Cancel task"><X size={15}/></button>
    </div> : <button className="quickTaskButton" onClick={()=>setOpen(true)} aria-label={`Add task for ${title}`}><Plus size={15}/><span>Add task</span></button>}
  </div>;
}
