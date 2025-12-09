
import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { Plus, Check, Calendar as CalendarIcon, Target, Flag, Clock } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday } from 'date-fns';

export const CalendarGoals: React.FC = () => {
  const { goals, addGoal, toggleGoal, events, addEvent } = useLife();
  const [activeTab, setActiveTab] = useState<'calendar' | 'goals'>('calendar');

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Goal Form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalType, setGoalType] = useState<'short-term' | 'long-term'>('short-term');

  // Event Form
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [eventTime, setEventTime] = useState('');

  const handleAddGoal = (e: React.FormEvent) => {
      e.preventDefault();
      if (!goalTitle) return;
      addGoal({ title: goalTitle, type: goalType });
      setGoalTitle('');
  };

  const handleAddEvent = (e: React.FormEvent) => {
      e.preventDefault();
      if (!eventTitle) return;
      addEvent({ title: eventTitle, date: eventDate, time: eventTime || undefined, type: 'event' });
      setEventTitle('');
      setEventTime('');
  };

  // Calendar Logic
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Vision & Planning</h2>
        <div className="flex bg-white rounded-lg p-1 border border-slate-200">
            <button onClick={() => setActiveTab('calendar')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'calendar' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Calendar</button>
            <button onClick={() => setActiveTab('goals')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'goals' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Goals</button>
        </div>
      </div>

      {activeTab === 'calendar' && (
        <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl text-slate-800">{format(currentDate, 'MMMM yyyy')}</h3>
                    <div className="flex gap-2">
                        {/* Simplified Month Nav */}
                    </div>
                </div>
                <div className="grid grid-cols-7 gap-2 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                        <div key={d} className="text-center text-xs font-bold text-slate-400">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                    {days.map(day => {
                        const dayEvents = events.filter(e => e.date === format(day, 'yyyy-MM-dd'));
                        return (
                            <div 
                                key={day.toString()} 
                                className={`
                                    min-h-[80px] p-2 rounded-lg border transition-all
                                    ${isToday(day) ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-100'}
                                    hover:border-indigo-300
                                `}
                            >
                                <div className={`text-sm font-medium mb-1 ${isToday(day) ? 'text-indigo-600' : 'text-slate-600'}`}>
                                    {format(day, 'd')}
                                </div>
                                <div className="space-y-1">
                                    {dayEvents.map(e => (
                                        <div key={e.id} className="text-[10px] bg-indigo-100 text-indigo-700 px-1 py-0.5 rounded truncate flex gap-1 items-center">
                                            {e.time && <span className="opacity-75">{e.time}</span>}
                                            {e.title}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
                <h3 className="font-semibold text-slate-800 mb-4">Add Event</h3>
                <form onSubmit={handleAddEvent} className="space-y-4">
                    <input 
                        type="text" 
                        value={eventTitle} 
                        onChange={e => setEventTitle(e.target.value)}
                        placeholder="Event Title"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <input 
                            type="date" 
                            value={eventDate} 
                            onChange={e => setEventDate(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                        />
                         <input 
                            type="time" 
                            value={eventTime} 
                            onChange={e => setEventTime(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                        />
                    </div>
                    <button className="w-full bg-slate-900 text-white py-2 rounded-lg font-medium">Add to Calendar</button>
                </form>

                <div className="mt-8">
                    <h3 className="font-semibold text-slate-800 mb-2">Upcoming</h3>
                    <div className="space-y-2">
                        {events.sort((a,b) => a.date.localeCompare(b.date)).slice(0, 5).map(e => (
                            <div key={e.id} className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg">
                                <div className="text-center bg-white border border-slate-200 rounded p-1 min-w-[40px]">
                                    <span className="block text-[10px] text-slate-400 uppercase">{format(new Date(e.date), 'MMM')}</span>
                                    <span className="block font-bold text-slate-800">{format(new Date(e.date), 'dd')}</span>
                                </div>
                                <div className="flex-1">
                                    <span className="block font-medium">{e.title}</span>
                                    {e.time && <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3"/> {e.time}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      )}

      {activeTab === 'goals' && (
          <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                          <Target className="w-5 h-5 text-indigo-600" /> Short Term Goals
                      </h3>
                      <div className="space-y-3">
                          {goals.filter(g => g.type === 'short-term').map(g => (
                              <div key={g.id} onClick={() => toggleGoal(g.id)} className="flex items-center gap-3 cursor-pointer group">
                                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${g.completed ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'}`}>
                                      {g.completed && <Check className="w-3 h-3 text-white" />}
                                  </div>
                                  <span className={`${g.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>{g.title}</span>
                              </div>
                          ))}
                      </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                          <Flag className="w-5 h-5 text-orange-500" /> Long Term Vision
                      </h3>
                       <div className="space-y-3">
                          {goals.filter(g => g.type === 'long-term').map(g => (
                              <div key={g.id} onClick={() => toggleGoal(g.id)} className="flex items-center gap-3 cursor-pointer group">
                                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${g.completed ? 'bg-orange-500 border-orange-500' : 'border-slate-300 group-hover:border-orange-400'}`}>
                                      {g.completed && <Check className="w-3 h-3 text-white" />}
                                  </div>
                                  <span className={`${g.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>{g.title}</span>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
                  <h3 className="font-semibold text-slate-800 mb-4">Set New Goal</h3>
                  <form onSubmit={handleAddGoal} className="space-y-4">
                      <textarea
                        value={goalTitle}
                        onChange={e => setGoalTitle(e.target.value)}
                        placeholder="What do you want to achieve?"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm h-24 resize-none"
                      />
                      <div className="flex gap-2">
                          <button type="button" onClick={() => setGoalType('short-term')} className={`flex-1 py-2 text-sm rounded-lg border ${goalType === 'short-term' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-200'}`}>Short Term</button>
                          <button type="button" onClick={() => setGoalType('long-term')} className={`flex-1 py-2 text-sm rounded-lg border ${goalType === 'long-term' ? 'bg-orange-50 border-orange-200 text-orange-700' : 'border-slate-200'}`}>Long Term</button>
                      </div>
                      <button className="w-full bg-slate-900 text-white py-2 rounded-lg font-medium">Create Goal</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
