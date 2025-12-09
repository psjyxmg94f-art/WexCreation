
import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { format } from 'date-fns';
import { Check, Flame, Battery, Moon, TrendingUp, Book, Plus, Circle, Trash2, CheckCircle } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { habits, dailyLogs, tasks, toggleHabitForDate, updateDailyLog, transactions, getStreaks, addTask, toggleTask, deleteTask } = useLife();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const log = dailyLogs[selectedDate] || { 
    date: selectedDate, completedHabitIds: [], mood: 3, energy: 3, sleepHours: 0, gratitude: '', notes: '' 
  };

  const todayTransactions = transactions.filter(t => t.date === selectedDate);
  const totalSpent = todayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  
  const pendingTasks = tasks.filter(t => !t.completed);
  const streaks = getStreaks();

  const calculateCompletion = () => {
    if (habits.length === 0) return 0;
    return Math.round((log.completedHabitIds.length / habits.length) * 100);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
        title: newTaskTitle,
        dueDate: format(new Date(), 'yyyy-MM-dd'),
        priority: 'medium'
    });
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Good Day, User.</h2>
          <p className="text-slate-500 mt-1">Here is your life snapshot for today.</p>
        </div>
        <input 
          type="date" 
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </header>

      {/* Streaks Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-indigo-600 text-white p-3 rounded-xl flex flex-col items-center">
              <span className="text-xs opacity-80 uppercase tracking-wide">Habits</span>
              <span className="text-2xl font-bold flex items-center gap-1"><Flame className="w-4 h-4" /> {streaks.habits}</span>
          </div>
          <div className="bg-white border border-slate-200 p-3 rounded-xl flex flex-col items-center">
              <span className="text-xs text-slate-500 uppercase tracking-wide">Gym</span>
              <span className="text-xl font-bold text-slate-800">{streaks.workouts} days</span>
          </div>
          <div className="bg-white border border-slate-200 p-3 rounded-xl flex flex-col items-center">
              <span className="text-xs text-slate-500 uppercase tracking-wide">Study</span>
              <span className="text-xl font-bold text-slate-800">{streaks.study} days</span>
          </div>
          <div className="bg-white border border-slate-200 p-3 rounded-xl flex flex-col items-center">
              <span className="text-xs text-slate-500 uppercase tracking-wide">Money</span>
              <span className="text-xl font-bold text-slate-800">{streaks.finance} days</span>
          </div>
          <div className="bg-white border border-slate-200 p-3 rounded-xl flex flex-col items-center">
              <span className="text-xs text-slate-500 uppercase tracking-wide">Gratitude</span>
              <span className="text-xl font-bold text-slate-800">{streaks.gratitude} days</span>
          </div>
      </div>

      {/* Wellness Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5 text-emerald-500" />
            <span className="text-sm font-medium text-slate-600">Energy</span>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(lvl => (
              <button 
                key={lvl}
                onClick={() => updateDailyLog(selectedDate, { energy: lvl })}
                className={`flex-1 h-8 rounded-md text-xs font-bold transition-colors ${
                  log.energy === lvl ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-medium text-slate-600">Mood</span>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(lvl => (
              <button 
                key={lvl}
                onClick={() => updateDailyLog(selectedDate, { mood: lvl })}
                className={`flex-1 h-8 rounded-md text-xs font-bold transition-colors ${
                  log.mood === lvl ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <Moon className="w-5 h-5 text-indigo-500" />
            <span className="text-sm font-medium text-slate-600">Sleep (Hrs)</span>
          </div>
          <input 
            type="number" 
            value={log.sleepHours || ''} 
            onChange={(e) => updateDailyLog(selectedDate, { sleepHours: parseFloat(e.target.value) })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="7.5"
          />
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-rose-500" />
            <span className="text-sm font-medium text-slate-600">Habits Done</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-slate-800">{calculateCompletion()}%</span>
            <div className="flex-1 bg-slate-100 rounded-full h-2 mb-2">
              <div 
                className="bg-rose-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${calculateCompletion()}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Col: Habits & Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Check className="w-5 h-5 text-indigo-500" />
                Daily Rituals
              </h3>
            </div>
            <div className="p-4 grid sm:grid-cols-2 gap-3">
              {habits.map(habit => {
                const isDone = log.completedHabitIds.includes(habit.id);
                return (
                  <div 
                    key={habit.id}
                    onClick={() => toggleHabitForDate(habit.id, selectedDate)}
                    className={`
                      cursor-pointer flex items-center justify-between p-4 rounded-xl border transition-all duration-200
                      ${isDone 
                        ? 'bg-indigo-50 border-indigo-200' 
                        : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-sm'
                      }
                    `}
                  >
                    <div>
                      <h4 className={`font-medium ${isDone ? 'text-indigo-900' : 'text-slate-700'}`}>{habit.title}</h4>
                      <span className="text-xs text-slate-400 capitalize">{habit.category}</span>
                    </div>
                    <div className={`
                      w-6 h-6 rounded-full flex items-center justify-center border transition-colors
                      ${isDone ? 'bg-indigo-500 border-indigo-500' : 'bg-transparent border-slate-300'}
                    `}>
                      {isDone && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                );
              })}
              {habits.length === 0 && (
                <div className="col-span-2 text-center py-8 text-slate-400 text-sm">
                  No habits set. Go to the Habits page to configure.
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800">Tasks & To-Dos</h3>
              <span className="text-xs font-bold bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">{pendingTasks.length} pending</span>
            </div>
            
            {/* Add Task Form */}
            <form onSubmit={handleAddTask} className="p-4 border-b border-slate-50 flex gap-2 bg-slate-50/50">
                <input 
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Add a new task..."
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 font-medium text-sm">
                    <Plus className="w-4 h-4" /> Add
                </button>
            </form>

            <div className="p-4 max-h-96 overflow-y-auto custom-scrollbar">
              {pendingTasks.length > 0 ? (
                <ul className="space-y-2">
                  {pendingTasks.map(task => (
                    <li key={task.id} className="group flex items-center gap-3 text-slate-700 bg-white border border-slate-100 p-3 rounded-xl hover:border-indigo-200 hover:shadow-sm transition-all">
                      <button 
                        onClick={() => toggleTask(task.id)}
                        className="text-slate-300 hover:text-emerald-500 transition-colors"
                        title="Mark Complete"
                      >
                         <Circle className="w-5 h-5" />
                      </button>
                      <div className="flex-1">
                          <span className="block text-sm font-medium text-slate-800">{task.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100 font-medium">
                        Due {format(new Date(task.dueDate), 'MMM d')}
                      </span>
                      <button 
                        onClick={() => deleteTask(task.id)}
                        className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-10">
                    <CheckCircle className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">All tasks completed!</p>
                    <p className="text-slate-400 text-sm mt-1">Enjoy your free time or add more to-dos.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Col: Snapshot & Journal */}
        <div className="space-y-6">
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Book className="w-4 h-4 text-blue-500" />
              Journal & Gratitude
            </h3>
            <textarea
              value={log.gratitude}
              onChange={(e) => updateDailyLog(selectedDate, { gratitude: e.target.value })}
              placeholder="I am grateful for..."
              className="w-full h-32 p-3 bg-yellow-50/50 border border-yellow-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none text-sm mb-3"
            />
            <textarea
              value={log.notes}
              onChange={(e) => updateDailyLog(selectedDate, { notes: e.target.value })}
              placeholder="Daily reflection or notes..."
              className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
            />
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-800 mb-4">Financial Snapshot</h3>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-slate-500">Today's Spend</span>
              <span className="text-lg font-bold text-slate-900">${totalSpent.toFixed(2)}</span>
            </div>
            <div className="text-xs text-slate-400 text-center">
              {todayTransactions.length} transaction(s) logged today.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
