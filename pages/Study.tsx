import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { BookOpen, Clock, Star } from 'lucide-react';

export const Study: React.FC = () => {
  const { studySessions, addStudySession } = useLife();
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState('');

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !duration) return;
    addStudySession({
      date: new Date().toISOString().split('T')[0],
      subject,
      topic,
      durationMinutes: parseInt(duration),
      rating: 4
    });
    setSubject('');
    setTopic('');
    setDuration('');
  };

  const totalHours = studySessions.reduce((acc, s) => acc + s.durationMinutes, 0) / 60;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
          <h3 className="text-indigo-100 font-medium mb-1">Total Study Time</h3>
          <p className="text-4xl font-bold mb-4">{totalHours.toFixed(1)} <span className="text-lg font-normal opacity-70">hrs</span></p>
          <div className="text-xs bg-white/20 inline-block px-2 py-1 rounded">
            {studySessions.length} sessions logged
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
           <h3 className="font-semibold text-slate-800 mb-4">Log Session</h3>
           <form onSubmit={handleLog} className="grid sm:grid-cols-2 gap-4">
             <div className="col-span-2 sm:col-span-1">
               <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Subject</label>
               <input
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="e.g. Biology, React, History"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
               />
             </div>
             <div className="col-span-2 sm:col-span-1">
               <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Duration (min)</label>
               <input
                  type="number"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="60"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
               />
             </div>
             <div className="col-span-2">
               <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Topic / Notes</label>
               <input
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="What specifically did you learn?"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
               />
             </div>
             <div className="col-span-2">
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white w-full py-2 rounded-lg font-medium">Log Study</button>
             </div>
           </form>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
           <h3 className="font-semibold text-slate-800">Study History</h3>
        </div>
        <div className="divide-y divide-slate-100">
           {studySessions.map(s => (
             <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
               <div>
                 <div className="flex items-center gap-2">
                   <h4 className="font-medium text-slate-900">{s.subject}</h4>
                   <span className="text-xs text-slate-500 border border-slate-200 px-2 rounded-full">{s.date}</span>
                 </div>
                 <p className="text-sm text-slate-600">{s.topic}</p>
               </div>
               <div className="flex items-center gap-4 text-sm text-slate-500">
                 <div className="flex items-center gap-1">
                   <Clock className="w-4 h-4" /> {s.durationMinutes} min
                 </div>
               </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};