import { useMemo, useState } from 'react';
import { BarChart3, BriefcaseBusiness, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import QuickTaskButton from '../../components/tasks/QuickTaskButton';
import type { JobDescription, TaskCategory } from '../../types';

const stopWords = new Set('a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why with would you your yours yourself yourselves'.split(' '));

function analyseDescriptions(descriptions: JobDescription[]) {
  const counts = new Map<string, number>();
  const documents = descriptions.map(item => item.content.toLowerCase());
  const combined = documents.join('\n');
  const words = combined.match(/[a-z][a-z+#.-]{2,}/g) || [];

  words.forEach(word => {
    const normalized = word.replace(/^\.+|\.+$/g, '');
    if (normalized.length >= 3 && !stopWords.has(normalized)) {
      counts.set(normalized, (counts.get(normalized) || 0) + 1);
    }
  });

  const phrases = [
    'machine learning','artificial intelligence','prompt engineering','large language models',
    'software development','system design','cloud computing','continuous integration',
    'continuous deployment','data structures','problem solving','api development',
    'unit testing','automated testing','code review','project management','team leadership',
    'customer experience','cross functional','production support','database design',
    'information security','application security','data analysis','data engineering'
  ];
  phrases.forEach(phrase => {
    const pattern = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
    const count = combined.match(pattern)?.length || 0;
    if (count) counts.set(phrase, count);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 24)
    .map(([keyword, count]) => ({ keyword, count }));
}

export default function InterviewPrepPage({onAddTask}:{onAddTask:(title:string,category:TaskCategory,date?:string)=>void}) {
  const [descriptions, setDescriptions] = useLocalStorage<JobDescription[]>('mgt.interview-jds', []);
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [source, setSource] = useState('');
  const [content, setContent] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const analysis = useMemo(() => analyseDescriptions(descriptions), [descriptions]);

  const saveDescription = () => {
    if (!role.trim() || !content.trim()) return;
    setDescriptions([
      {
        id: crypto.randomUUID(),
        role: role.trim(),
        company: company.trim(),
        source: source.trim(),
        content: content.trim(),
        savedAt: new Date().toISOString()
      },
      ...descriptions
    ]);
    setRole('');
    setCompany('');
    setSource('');
    setContent('');
  };

  const removeDescription = (id: string) => {
    setDescriptions(descriptions.filter(item => item.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  return <>
    <PageHeader title="Interview preparation" subtitle="Paste job descriptions for roles you want to apply for, then review the recurring skills and topics." />
    <section className="panel">
      <div className="panelHeading"><div><h2>Add a job description</h2><p>Save each role separately for easier comparison and later review.</p></div><BriefcaseBusiness size={20}/></div>
      <div className="jdFields">
        <input value={role} onChange={event => setRole(event.target.value)} placeholder="Role title (required)" aria-label="Role title"/>
        <input value={company} onChange={event => setCompany(event.target.value)} placeholder="Company (optional)" aria-label="Company"/>
        <input value={source} onChange={event => setSource(event.target.value)} placeholder="Job link or source (optional)" aria-label="Job source"/>
        <textarea value={content} onChange={event => setContent(event.target.value)} placeholder="Paste the complete job description here..." aria-label="Job description"/>
      </div>
      <button className="primaryButton" onClick={saveDescription} disabled={!role.trim() || !content.trim()}><Plus size={15}/> Save job description</button>
    </section>

    <section className="panel">
      <div className="panelHeading"><div><h2>Recurring keywords and topics</h2><p>Local analysis across all saved descriptions. Longer/technical phrases are grouped when recognised.</p></div><BarChart3 size={20}/></div>
      {analysis.length ? <div className="keywordGrid">
        {analysis.map(({ keyword, count }) => <div className="keywordCard" key={keyword}><b>{keyword}</b><span>{count} occurrence{count === 1 ? '' : 's'}</span></div>)}
      </div> : <div className="emptyState">Save at least one job description to see recurring keywords.</div>}
    </section>

    <section className="panel">
      <div className="panelHeading"><div><h2>Saved job descriptions</h2><p>{descriptions.length} saved role{descriptions.length === 1 ? '' : 's'}</p></div></div>
      {descriptions.length === 0 ? <div className="emptyState">No job descriptions saved yet.</div> : descriptions.map(item => <article className="jdCard" key={item.id}>
        <div className="jdCardHeader">
          <div><h3>{item.role}</h3><small>{[item.company, item.source].filter(Boolean).join(' · ') || 'No company or source added'}</small></div>
          <button className="deleteButton" onClick={() => removeDescription(item.id)} aria-label={`Delete ${item.role}`}><Trash2 size={15}/></button>
        </div>
        <QuickTaskButton category="Career switch" title={`Prepare for ${item.role}`} onAdd={onAddTask}/>
        <button className="textButton" onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>{expandedId === item.id ? 'Hide description' : 'View description'}</button>
        {expandedId === item.id && <pre className="jdContent">{item.content}</pre>}
      </article>)}
    </section>
  </>;
}
