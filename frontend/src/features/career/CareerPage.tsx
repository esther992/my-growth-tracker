import { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, Clock3, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import QuickTaskButton from '../../components/tasks/QuickTaskButton';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import type { ApplicationStatus, InterviewDifficulty, InterviewQuestion, InterviewTopic, JobApplication, JobDescription, PortfolioProject, PortfolioStatus, TaskCategory } from '../../types';

const steps=[
 ['01','Collect job descriptions','Save real job descriptions for roles you want to target.'],
 ['02','Find the skills gap','Compare repeated requirements with your current skills.'],
 ['03','Build projects','Create demonstrable AI-powered applications.'],
 ['04','Prepare your profile','Update GitHub, resume and LinkedIn with honest evidence.'],
 ['05','Interview and apply','Track preparation, applications and follow-ups.']
];
interface Reminder { id:string; title:string; detail:string; interval:string; completedAt?:string }
interface Skill {
 id:string;
 name:string;
 level:'Beginner'|'Learning'|'Intermediate'|'Advanced';
 evidence:string;
 nextAction:string;
 jdMatches:number;
}
const initialReminders:Reminder[]=[
 {id:'linkedin',title:'Refresh LinkedIn',detail:'Update headline, recent project, and skills; save 2-3 relevant posts or recruiter searches.',interval:'Every 7 days'},
 {id:'naukri',title:'Update Naukri profile',detail:'Refresh headline, skills, experience, and preferred role; keep the profile active.',interval:'Every 7 days'},
 {id:'applications',title:'Apply or follow up',detail:'Apply to 3 relevant roles, tailor the resume, and follow up on older applications.',interval:'Every week'},
 {id:'calls',title:'Improve job-call readiness',detail:'Prepare a 60-second introduction and review one real job description before reaching out.',interval:'Every 3 days'}
];
const dateValue=(date=new Date())=>date.toISOString().slice(0,10);
const applicationStatuses:ApplicationStatus[]=['Saved','Applied','Screening','Interview','Offer','Rejected','Closed'];
const portfolioStatuses:PortfolioStatus[]=['Idea','In progress','Completed','On hold'];
const interviewTopics:InterviewTopic[]=['Claude/API','Coding','System design','Behavioral','Projects','Other'];
const interviewDifficulties:InterviewDifficulty[]=['Easy','Medium','Hard'];
const skillLevels:Skill['level'][]=['Beginner','Learning','Intermediate','Advanced'];
const emptyApplication:Omit<JobApplication,'id'>={company:'',role:'',status:'Saved',appliedAt:'',followUpAt:'',resumeVersion:'',recruiter:'',notes:''};
const emptyProject:Omit<PortfolioProject,'id'>={name:'',goal:'',githubUrl:'',demoUrl:'',technologies:'',status:'Idea',proof:''};
const emptyQuestion:Omit<InterviewQuestion,'id'>={question:'',topic:'Coding',difficulty:'Medium',answer:'',confidence:3,lastPracticed:''};

const skillTerms=[
 'python','javascript','typescript','react','node','sql','postgresql','mongodb','aws','azure','gcp',
 'docker','kubernetes','git','github','rest api','graphql','machine learning','data structures',
 'system design','testing','automation','prompt engineering','claude','large language models',
 'mcp','agent','api','cloud','linux','security','communication','problem solving'
];

function suggestedSkills(descriptions:JobDescription[]) {
 const text=descriptions.map(item=>item.content.toLowerCase()).join('\n');
 return skillTerms
  .map(name=>({name,count:(text.match(new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`,'g'))||[]).length}))
  .filter(item=>item.count>0)
  .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name))
  .slice(0,12);
}

export default function CareerPage({onAddTask}:{onAddTask:(title:string,category:TaskCategory,date?:string)=>void}) {
 const [reminders,setReminders]=useLocalStorage<Reminder[]>('mgt.career-reminders',initialReminders);
 const [customTitle,setCustomTitle]=useState('');
 const [customInterval,setCustomInterval]=useState('Every 7 days');
 const [applications,setApplications]=useLocalStorage<JobApplication[]>('mgt.job-applications',[]);
 const [application,setApplication]=useState(emptyApplication);
 const [applicationFilter,setApplicationFilter]=useState<'All'|ApplicationStatus>('All');
 const [projects,setProjects]=useLocalStorage<PortfolioProject[]>('mgt.portfolio-projects',[]);
 const [project,setProject]=useState(emptyProject);
 const [questions,setQuestions]=useLocalStorage<InterviewQuestion[]>('mgt.interview-questions',[]);
 const [question,setQuestion]=useState(emptyQuestion);
 const [questionFilter,setQuestionFilter]=useState<'All'|InterviewTopic>('All');
 const [descriptions]=useLocalStorage<JobDescription[]>('mgt.interview-jds',[]);
 const [skills,setSkills]=useLocalStorage<Skill[]>('mgt.career-skills',[]);
 const [skillName,setSkillName]=useState('');
 const [skillLevel,setSkillLevel]=useState<Skill['level']>('Learning');
 const [skillEvidence,setSkillEvidence]=useState('');
 const [skillNextAction,setSkillNextAction]=useState('');
 const suggestions=useMemo(()=>suggestedSkills(descriptions),[descriptions]);

 const completeReminder=(id:string)=>setReminders(reminders.map(reminder=>reminder.id===id?{...reminder,completedAt:dateValue()}:reminder));
 const addReminder=()=>{const title=customTitle.trim();if(!title)return;setReminders([{id:crypto.randomUUID(),title,detail:'Custom career reminder.',interval:customInterval},...reminders]);setCustomTitle('');};
 const saveApplication=()=>{if(!application.company.trim()||!application.role.trim())return;setApplications([{...application,id:crypto.randomUUID(),company:application.company.trim(),role:application.role.trim()},...applications]);setApplication(emptyApplication);};
 const saveProject=()=>{if(!project.name.trim()||!project.goal.trim())return;setProjects([{...project,id:crypto.randomUUID(),name:project.name.trim(),goal:project.goal.trim()},...projects]);setProject(emptyProject);};
 const saveQuestion=()=>{if(!question.question.trim())return;setQuestions([{...question,id:crypto.randomUUID(),question:question.question.trim()},...questions]);setQuestion(emptyQuestion);};
 const updateApplication=(id:string,changes:Partial<JobApplication>)=>setApplications(applications.map(item=>item.id===id?{...item,...changes}:item));
 const updateProject=(id:string,changes:Partial<PortfolioProject>)=>setProjects(projects.map(item=>item.id===id?{...item,...changes}:item));
 const updateQuestion=(id:string,changes:Partial<InterviewQuestion>)=>setQuestions(questions.map(item=>item.id===id?{...item,...changes}:item));
 const practiceQuestion=(id:string)=>updateQuestion(id,{lastPracticed:dateValue()});
 const saveSkill=()=>{
  const name=skillName.trim();
  if(!name)return;
  const suggestion=suggestions.find(item=>item.name===name.toLowerCase());
  setSkills([{id:crypto.randomUUID(),name,level:skillLevel,evidence:skillEvidence.trim(),nextAction:skillNextAction.trim(),jdMatches:suggestion?.count||0},...skills]);
  setSkillName('');setSkillEvidence('');setSkillNextAction('');setSkillLevel('Learning');
 };
 const updateSkill=(id:string,changes:Partial<Skill>)=>setSkills(skills.map(skill=>skill.id===id?{...skill,...changes}:skill));
 const visibleApplications=applications.filter(item=>applicationFilter==='All'||item.status===applicationFilter);
 const followUps=applications.filter(item=>item.followUpAt&&item.followUpAt<=dateValue()&&item.status!== 'Rejected'&&item.status!== 'Closed').length;
 const visibleQuestions=questions.filter(item=>questionFilter==='All'||item.topic===questionFilter);

 return <>
  <PageHeader title="Career switch" subtitle="Prepare for an AI-focused developer role with evidence of practical skills."/>
  <section className="panel"><div className="panelHeading"><div><h2>Career action plan</h2><p>Turn preparation into visible, repeatable steps.</p></div></div>{steps.map(([number,title,description])=><div className="careerRow" key={number}><b>{number}</b><div><h2>{title}</h2><p>{description}</p></div><QuickTaskButton category="Career switch" title={title} onAdd={onAddTask}/></div>)}</section>

  <section className="panel">
   <div className="panelHeading"><div><h2>Skills matrix from saved job descriptions</h2><p>Track what appears repeatedly and build evidence for each skill.</p></div></div>
   {suggestions.length>0&&<div className="skillSuggestions"><small>JD SUGGESTIONS</small>{suggestions.map(item=><button key={item.name} onClick={()=>setSkillName(item.name)}>{item.name}<span>{item.count}</span></button>)}</div>}
   <div className="skillForm">
    <input value={skillName} onChange={event=>setSkillName(event.target.value)} placeholder="Skill name" aria-label="Skill name"/>
    <select value={skillLevel} onChange={event=>setSkillLevel(event.target.value as Skill['level'])}>{skillLevels.map(level=><option key={level}>{level}</option>)}</select>
    <input value={skillEvidence} onChange={event=>setSkillEvidence(event.target.value)} placeholder="Evidence: project, course, or task" aria-label="Skill evidence"/>
    <input value={skillNextAction} onChange={event=>setSkillNextAction(event.target.value)} placeholder="Next practical action" aria-label="Next skill action"/>
   </div>
   <button className="primaryButton" onClick={saveSkill} disabled={!skillName.trim()}><Plus size={15}/> Add skill</button>
   {skills.length===0?<div className="emptyState">No skills tracked yet. Add a skill or choose a suggestion above.</div>:<div className="skillGrid">{skills.map(skill=><article className="skillCard" key={skill.id}>
    <div className="skillCardHeader"><div><h3>{skill.name}</h3>{skill.jdMatches>0&&<small>Found in {skill.jdMatches} JD occurrence{skill.jdMatches===1?'':'s'}</small>}</div><button className="deleteButton" onClick={()=>setSkills(skills.filter(item=>item.id!==skill.id))} aria-label={`Delete ${skill.name}`}><Trash2 size={15}/></button></div>
    <select value={skill.level} onChange={event=>updateSkill(skill.id,{level:event.target.value as Skill['level']})}>{skillLevels.map(level=><option key={level}>{level}</option>)}</select>
    <label>Evidence<input value={skill.evidence} onChange={event=>updateSkill(skill.id,{evidence:event.target.value})} placeholder="Add project, course, or task evidence"/></label>
    <label>Next action<input value={skill.nextAction} onChange={event=>updateSkill(skill.id,{nextAction:event.target.value})} placeholder="Add a small concrete practice step"/></label>
    {skill.nextAction&&<QuickTaskButton category="Career switch" title={`Practice ${skill.name}: ${skill.nextAction}`} onAdd={onAddTask}/>}
   </article>)}</div>}
  </section>

  <section className="panel">
   <div className="panelHeading"><div><h2>Project portfolio</h2><p>Keep interview evidence and resume links in one place.</p></div></div>
   <div className="projectForm">
    <input value={project.name} onChange={event=>setProject({...project,name:event.target.value})} placeholder="Project name" aria-label="Project name"/>
    <select value={project.status} onChange={event=>setProject({...project,status:event.target.value as PortfolioStatus})}>{portfolioStatuses.map(status=><option key={status}>{status}</option>)}</select>
    <textarea value={project.goal} onChange={event=>setProject({...project,goal:event.target.value})} placeholder="What problem does it solve, and why does it matter?" aria-label="Project goal"/>
    <input value={project.githubUrl} onChange={event=>setProject({...project,githubUrl:event.target.value})} placeholder="GitHub URL" aria-label="GitHub URL"/>
    <input value={project.demoUrl} onChange={event=>setProject({...project,demoUrl:event.target.value})} placeholder="Demo or deployed URL" aria-label="Demo URL"/>
    <input value={project.technologies} onChange={event=>setProject({...project,technologies:event.target.value})} placeholder="Technologies, separated by commas" aria-label="Technologies"/>
    <textarea value={project.proof} onChange={event=>setProject({...project,proof:event.target.value})} placeholder="Proof: measurable result, test, screenshot, user outcome, or interview talking point" aria-label="Project proof"/>
   </div>
   <button className="primaryButton" onClick={saveProject} disabled={!project.name.trim()||!project.goal.trim()}><Plus size={15}/> Add project</button>
   {projects.length===0?<div className="emptyState">No portfolio projects yet.</div>:<div className="projectGrid">{projects.map(item=><article className="projectCard" key={item.id}>
    <div className="projectCardHeader"><div><h3>{item.name}</h3><span className={`projectStatus ${item.status.toLowerCase().replace(/ /g,'-')}`}>{item.status}</span></div><button className="deleteButton" onClick={()=>setProjects(projects.filter(project=>project.id!==item.id))} aria-label={`Delete ${item.name}`}><Trash2 size={15}/></button></div>
    <label>Goal<textarea value={item.goal} onChange={event=>updateProject(item.id,{goal:event.target.value})}/></label>
    <div className="projectLinks">
     {item.githubUrl&&<a href={item.githubUrl} target="_blank" rel="noreferrer">GitHub →</a>}
     {item.demoUrl&&<a href={item.demoUrl} target="_blank" rel="noreferrer">Live demo →</a>}
    </div>
    <input value={item.technologies} onChange={event=>updateProject(item.id,{technologies:event.target.value})} placeholder="Technologies"/>
    <textarea value={item.proof} onChange={event=>updateProject(item.id,{proof:event.target.value})} placeholder="Proof or interview evidence"/>
    <QuickTaskButton category="Career switch" title={`Prepare portfolio evidence for ${item.name}`} onAdd={onAddTask}/>
   </article>)}</div>}
  </section>

  <section className="panel">
   <div className="panelHeading"><div><h2>Interview question bank</h2><p>Save important questions, prepare concise answers, and review weak areas.</p></div></div>
   <div className="questionForm">
    <input value={question.question} onChange={event=>setQuestion({...question,question:event.target.value})} placeholder="Interview question" aria-label="Interview question"/>
    <select value={question.topic} onChange={event=>setQuestion({...question,topic:event.target.value as InterviewTopic})}>{interviewTopics.map(topic=><option key={topic}>{topic}</option>)}</select>
    <select value={question.difficulty} onChange={event=>setQuestion({...question,difficulty:event.target.value as InterviewDifficulty})}>{interviewDifficulties.map(difficulty=><option key={difficulty}>{difficulty}</option>)}</select>
    <label>Confidence: {question.confidence}/5<input type="range" min="1" max="5" value={question.confidence} onChange={event=>setQuestion({...question,confidence:Number(event.target.value)})}/></label>
    <textarea value={question.answer} onChange={event=>setQuestion({...question,answer:event.target.value})} placeholder="Key points, structure, example, or answer draft..." aria-label="Answer notes"/>
   </div>
   <button className="primaryButton" onClick={saveQuestion} disabled={!question.question.trim()}><Plus size={15}/> Add question</button>
   <div className="applicationFilters">{(['All',...interviewTopics] as const).map(topic=><button key={topic} className={questionFilter===topic?'selected':''} onClick={()=>setQuestionFilter(topic)}>{topic}</button>)}</div>
   {visibleQuestions.length===0?<div className="emptyState">No interview questions in this view.</div>:<div className="questionGrid">{visibleQuestions.map(item=><article className="questionCard" key={item.id}>
    <div className="questionCardHeader"><div><span className="questionTopic">{item.topic}</span><h3>{item.question}</h3></div><button className="deleteButton" onClick={()=>setQuestions(questions.filter(question=>question.id!==item.id))} aria-label={`Delete ${item.question}`}><Trash2 size={15}/></button></div>
    <div className="questionMeta"><select value={item.difficulty} onChange={event=>updateQuestion(item.id,{difficulty:event.target.value as InterviewDifficulty})}>{interviewDifficulties.map(difficulty=><option key={difficulty}>{difficulty}</option>)}</select><label>Confidence {item.confidence}/5<input type="range" min="1" max="5" value={item.confidence} onChange={event=>updateQuestion(item.id,{confidence:Number(event.target.value)})}/></label></div>
    <textarea value={item.answer} onChange={event=>updateQuestion(item.id,{answer:event.target.value})} placeholder="Answer notes"/>
    <div className="questionFooter"><span>{item.lastPracticed?`Practiced ${item.lastPracticed}`:'Not practiced yet'}</span><button className="primaryButton" onClick={()=>practiceQuestion(item.id)}><CheckCircle2 size={14}/> Practiced today</button></div>
    <QuickTaskButton category="Career switch" title={`Practice interview question: ${item.question}`} onAdd={onAddTask}/>
   </article>)}</div>}
  </section>

  <section className="panel">
   <div className="panelHeading"><div><h2>Application tracker</h2><p>{applications.length} applications · {followUps} follow-up{followUps===1?'':'s'} due</p></div></div>
   <div className="applicationForm">
    <input value={application.company} onChange={event=>setApplication({...application,company:event.target.value})} placeholder="Company" aria-label="Company"/>
    <input value={application.role} onChange={event=>setApplication({...application,role:event.target.value})} placeholder="Role" aria-label="Role"/>
    <select value={application.status} onChange={event=>setApplication({...application,status:event.target.value as ApplicationStatus})}>{applicationStatuses.map(status=><option key={status}>{status}</option>)}</select>
    <input type="date" value={application.appliedAt} onChange={event=>setApplication({...application,appliedAt:event.target.value})} aria-label="Applied date"/>
    <input type="date" value={application.followUpAt} onChange={event=>setApplication({...application,followUpAt:event.target.value})} aria-label="Follow-up date"/>
    <input value={application.resumeVersion} onChange={event=>setApplication({...application,resumeVersion:event.target.value})} placeholder="Resume version" aria-label="Resume version"/>
    <input value={application.recruiter} onChange={event=>setApplication({...application,recruiter:event.target.value})} placeholder="Recruiter / contact" aria-label="Recruiter"/>
    <textarea value={application.notes} onChange={event=>setApplication({...application,notes:event.target.value})} placeholder="Notes, interview preparation, or feedback..." aria-label="Application notes"/>
   </div>
   <button className="primaryButton" onClick={saveApplication} disabled={!application.company.trim()||!application.role.trim()}><Plus size={15}/> Add application</button>
   <div className="applicationFilters">{(['All',...applicationStatuses] as const).map(status=><button key={status} className={applicationFilter===status?'selected':''} onClick={()=>setApplicationFilter(status)}>{status}</button>)}</div>
   {visibleApplications.length===0?<div className="emptyState">No applications in this view.</div>:<div className="applicationList">{visibleApplications.map(item=><article className="applicationCard" key={item.id}>
    <div className="applicationCardHeader"><div><h3>{item.role}</h3><span>{item.company}</span></div><button className="deleteButton" onClick={()=>setApplications(applications.filter(application=>application.id!==item.id))} aria-label={`Delete ${item.role} at ${item.company}`}><Trash2 size={15}/></button></div>
    <div className="applicationFields"><select value={item.status} onChange={event=>updateApplication(item.id,{status:event.target.value as ApplicationStatus})}>{applicationStatuses.map(status=><option key={status}>{status}</option>)}</select><label>Applied<input type="date" value={item.appliedAt} onChange={event=>updateApplication(item.id,{appliedAt:event.target.value})}/></label><label>Follow-up<input type="date" value={item.followUpAt} onChange={event=>updateApplication(item.id,{followUpAt:event.target.value})}/></label><input value={item.resumeVersion} onChange={event=>updateApplication(item.id,{resumeVersion:event.target.value})} placeholder="Resume version"/><input value={item.recruiter} onChange={event=>updateApplication(item.id,{recruiter:event.target.value})} placeholder="Recruiter / contact"/><textarea value={item.notes} onChange={event=>updateApplication(item.id,{notes:event.target.value})} placeholder="Notes"/></div>
    {item.followUpAt&&item.followUpAt<=dateValue()&&item.status!== 'Rejected'&&item.status!== 'Closed'?<div className="followUpDue">Follow-up due · {item.followUpAt}</div>:null}
   </article>)}</div>}
  </section>

  <section className="panel"><div className="panelHeading"><div><h2>Profile and job-call reminders</h2><p>Small weekly actions improve visibility and call readiness.</p></div><BellRing size={20}/></div><div className="reminderGrid">{reminders.map(reminder=>{const done=reminder.completedAt===dateValue();return <article className={`reminderCard ${done?'done':''}`} key={reminder.id}><div className="reminderTop"><span><b>{reminder.title}</b><small>{reminder.interval}</small></span>{done?<CheckCircle2 size={20}/>:<Clock3 size={19}/>}</div><p>{reminder.detail}</p>{done?<span className="reminderDone">Completed today</span>:<button className="primaryButton" onClick={()=>completeReminder(reminder.id)}>Mark complete</button>}</article>;})}</div><div className="customReminder"><input value={customTitle} onChange={event=>setCustomTitle(event.target.value)} placeholder="Add a personal career reminder..." aria-label="Custom career reminder"/><select value={customInterval} onChange={event=>setCustomInterval(event.target.value)}><option>Every 7 days</option><option>Every 3 days</option><option>Every 2 weeks</option><option>Monthly</option></select><button className="primaryButton" onClick={addReminder} disabled={!customTitle.trim()}>Add reminder</button></div></section>
  <div className="infoBanner"><b>Realistic job-call strategy:</b> keep profiles active, tailor applications instead of sending generic ones, apply consistently, and follow up politely. Recruiter calls depend on role fit and market conditions—there is no guaranteed shortcut.</div>
 </>;
}
