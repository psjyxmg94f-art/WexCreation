
import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { Plus, Trash2, Archive, Sun, Moon, Sunset, Clock } from 'lucide-react';
import { Category } from '../types';

export const Habits: React.FC = () => {
  const { habits, addHabit, deleteHabit } = useLife();
  const [newHabit, setNewHabit] = useState('');
  const [category, setCategory] = useState<Category>('Health');
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening' | 'anytime'>('anytime');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    addHabit({ title: newHabit, category, timeOfDay });
    setNewHabit('');
  };

  const getTimeIcon = (time: string) => {
    switch(time) {
      case 'morning': return <Sun className="w-4 h-4 text-orange-400" />;
      case 'afternoon': return <Sun className="w-4 h-4 text-yellow-500" />;
      case 'evening': return <Moon className="w-4 h-4 text-indigo-400" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Habit Rituals</h2>
        <p className="text-slate-500">Design your daily flow. Create habits that stick.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Ritual Name</label>
          <input
            type="text"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="e.g., Read 30 mins"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Life Area</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
            >
              <option value="Health">Health</option>
              <option value="Finance">Finance</option>
              <option value="Productivity">Productivity</option>
              <option value="Mindset">Mindset</option>
              <option value="Relationships">Relationships</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Time of Day</label>
            <select
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-10"
            >
              <option value="anytime">Anytime</option>
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </div>
        </div>
        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" /> Add Ritual
        </button>
      </form>

      <div className="space-y-6">
        {['morning', 'afternoon', 'evening', 'anytime'].map(time => {
           const timeHabits = habits.filter(h => h.timeOfDay === time);
           if (timeHabits.length === 0) return null;
           
           return (
             <div key={time}>
                <h3 className="font-semibold text-slate-400 uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                   {getTimeIcon(time)} {time} Rituals
                </h3>
                <div className="space-y-3">
                  {timeHabits.map(habit => (
                    <div key={habit.id} className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 hover:shadow-md transition-all group">
                      <div className="flex items-center gap-4">
                        <div className={`w-2 h-12 rounded-full ${
                          habit.category === 'Health' ? 'bg-green-400' :
                          habit.category === 'Finance' ? 'bg-emerald-400' :
                          habit.category === 'Mindset' ? 'bg-purple-400' :
                          habit.category === 'Relationships' ? 'bg-pink-400' : 'bg-blue-400'
                        }`} />
                        <div>
                          <h3 className="font-semibold text-slate-800">{habit.title}</h3>
                          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{habit.category}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => deleteHabit(habit.id)}
                        className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
             </div>
           )
        })}
      </div>
    </div>
  );
};
