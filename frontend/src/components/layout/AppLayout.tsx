import type { ReactNode } from 'react';
import { CalendarDays } from 'lucide-react';
import Sidebar, { type Page } from './Sidebar';
export default function AppLayout({page,onNavigate,children}:{page:Page;onNavigate:(p:Page)=>void;children:ReactNode}) {
 return <div className="appShell"><Sidebar page={page} onNavigate={onNavigate}/><main className="mainArea"><header className="topbar"><span>PERSONAL / <b>{page.toUpperCase()}</b></span><span className="date"><CalendarDays size={15}/>{new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span></header><div className="content">{children}<footer>MY GROWTH TRACKER · Built for steady progress, not perfection.</footer></div></main></div>;
}