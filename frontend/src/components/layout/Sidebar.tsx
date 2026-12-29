import { Award, BarChart3, BriefcaseBusiness, CalendarDays, LayoutDashboard, Brain, Bookmark, ClipboardList, Sparkles } from 'lucide-react';
export type Page = 'Overview' | 'Tasks' | 'My schedule' | 'Certifications' | 'AI learning' | 'Career switch' | 'Interview prep' | 'Weekly review' | 'Later ideas';
const items = [
 ['Overview',LayoutDashboard],['Tasks',BarChart3],['My schedule',CalendarDays],['Certifications',Award],
 ['AI learning',Brain],['Career switch',BriefcaseBusiness],['Interview prep',ClipboardList],['Weekly review',BarChart3],['Later ideas',Bookmark]
] as const;
export default function Sidebar({page,onNavigate}:{page:Page;onNavigate:(page:Page)=>void}) {
 return <aside className="sidebar"><div className="brand"><div className="brandIcon"><Sparkles/></div><div><b>My Growth Tracker</b><small>PERSONAL WORKSPACE</small></div></div><p className="navCaption">WORKSPACE</p>
 {items.map(([label,Icon])=><button key={label} className={`navItem ${page===label?'active':''}`} onClick={()=>onNavigate(label)}><Icon size={18}/>{label}</button>)}
 <div className="sidebarFoot"><b>Small steps count.</b><p>Build consistency without overloading your day.</p><small>Your data stays in this browser.</small></div></aside>;
}