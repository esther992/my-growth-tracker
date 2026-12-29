import type { Certification } from '../types';
import { storageService } from './storageService';
const KEY = 'certifications';
const topics = (names: string[]) => names.map(title => ({ id: crypto.randomUUID(), title, completed: false }));
const defaults: Certification[] = [
 {id:'jan-associate',month:'JAN',title:'Claude Associate',examDate:'',status:'In progress',topics:topics(['Claude fundamentals','Prompting and context','Responsible use','Practice questions'])},
 {id:'feb-developer',month:'FEB',title:'Claude Developer',examDate:'',status:'Upcoming',topics:topics(['Developer concepts','Claude API basics','Prompt and response handling','Practice questions'])},
 {id:'mar-professional',month:'MAR',title:'Claude Professional',examDate:'',status:'Upcoming',topics:topics(['Professional concepts','Applied workflows','Advanced practice','Revision'])},
 {id:'apr-architect-developer',month:'APR',title:'Claude Architect Developer',examDate:'',status:'Upcoming',topics:topics(['Architecture foundations','Application design','Tool integrations','Practice questions'])},
 {id:'may-architect-professional',month:'MAY',title:'Claude Architect Professional',examDate:'',status:'Upcoming',topics:topics(['Advanced architecture','System design','Evaluation and safety','Final revision'])}
];
export const certificationService = {
 getAll: () => storageService.get<Certification[]>(KEY, defaults),
 save: (items: Certification[]) => storageService.set(KEY, items),
 toggleTopic(items: Certification[], examId: string, topicId: string) {
   const next = items.map(exam => exam.id !== examId ? exam : {
     ...exam, topics: exam.topics.map(topic => topic.id === topicId ? {...topic, completed: !topic.completed} : topic)
   });
   this.save(next); return next;
 }
};