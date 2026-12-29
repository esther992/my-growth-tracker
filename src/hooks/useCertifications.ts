import { useState } from 'react';
import type { Certification } from '../types';
import { certificationService } from '../services/certificationService';
export function useCertifications() {
 const [certifications, setCertifications] = useState<Certification[]>(() => certificationService.getAll());
 const toggleTopic = (examId: string, topicId: string) => setCertifications(current => certificationService.toggleTopic(current, examId, topicId));
 const updateExamDate = (examId: string, examDate: string) => {
   const next = certifications.map(exam => exam.id === examId ? {...exam, examDate} : exam);
   certificationService.save(next); setCertifications(next);
 };
 return { certifications, toggleTopic, updateExamDate };
}