
import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  AppContextType, AppState, DailyLog, Habit, StudySession, Task, Transaction, 
  WorkoutSession, MealLog, Goal, CalendarEvent, TimeCapsule, ChatMessage, LockerItem, Sketch
} from '../types';
import { differenceInCalendarDays, parseISO, subDays, format } from 'date-fns';
import { useAuth } from './AuthContext';

const defaultState: AppState = {
  habits: [
    { id: '1', title: 'Morning Meditation', category: 'Mindset', archived: false, timeOfDay: 'morning' },
    { id: '2', title: 'Read 10 Pages', category: 'Productivity', archived: false, timeOfDay: 'evening' },
    { id: '3', title: 'Take Creatine', category: 'Health', archived: false, timeOfDay: 'morning' },
  ],
  dailyLogs: {},
  transactions: [],
  tasks: [],
  workouts: [],
  bodyWeights: [],
  studySessions: [],
  meals: [],
  goals: [],
  events: [],
  timeCapsules: [],
  chatHistory: [],
  lockerItems: [],
  lockerPinHash: null,
  sketches: [],
  workoutSplitPreference: 'PPL'
};

const LifeContext = createContext<AppContextType | undefined>(undefined);

export const LifeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const [state, setState] = useState<AppState>(defaultState);

  // Load data when user changes
  useEffect(() => {
    if (user) {
      const storageKey = `life-os-data-${user.id}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setState(JSON.parse(saved));
      } else {
        setState(defaultState); // New user gets default state
      }
    } else {
      setState(defaultState);
    }
  }, [user]);

  // Save data when state changes
  useEffect(() => {
    if (user) {
      const storageKey = `life-os-data-${user.id}`;
      localStorage.setItem(storageKey, JSON.stringify(state));
    }
  }, [state, user]);

  // --- Helpers ---
  const generateId = () => crypto.randomUUID();

  // --- Actions ---

  const addHabit = (habit: Omit<Habit, 'id' | 'archived'>) => {
    setState(prev => ({ ...prev, habits: [...prev.habits, { ...habit, id: generateId(), archived: false }] }));
  };

  const deleteHabit = (id: string) => {
    setState(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }));
  };

  const toggleHabitForDate = (habitId: string, date: string) => {
    setState(prev => {
      const currentLog = prev.dailyLogs[date] || { 
        date, completedHabitIds: [], mood: 3, energy: 3, sleepHours: 7, gratitude: '', notes: '' 
      };
      
      const isCompleted = currentLog.completedHabitIds.includes(habitId);
      const newCompleted = isCompleted
        ? currentLog.completedHabitIds.filter(id => id !== habitId)
        : [...currentLog.completedHabitIds, habitId];

      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: { ...currentLog, completedHabitIds: newCompleted }
        }
      };
    });
  };

  const updateDailyLog = (date: string, data: Partial<DailyLog>) => {
    setState(prev => {
      const currentLog = prev.dailyLogs[date] || { 
        date, completedHabitIds: [], mood: 3, energy: 3, sleepHours: 7, gratitude: '', notes: '' 
      };
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: { ...currentLog, ...data }
        }
      };
    });
  };

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    setState(prev => ({ ...prev, transactions: [{ ...tx, id: generateId() }, ...prev.transactions] }));
  };

  const deleteTransaction = (id: string) => {
    setState(prev => ({ ...prev, transactions: prev.transactions.filter(t => t.id !== id) }));
  };

  const addTask = (task: Omit<Task, 'id' | 'completed'>) => {
    setState(prev => ({ ...prev, tasks: [...prev.tasks, { ...task, id: generateId(), completed: false }] }));
  };

  const toggleTask = (id: string) => {
    setState(prev => ({ ...prev, tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t) }));
  };

  const deleteTask = (id: string) => {
    setState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }));
  };

  const addWorkout = (workout: Omit<WorkoutSession, 'id'>) => {
    setState(prev => ({ ...prev, workouts: [{ ...workout, id: generateId() }, ...prev.workouts] }));
  };

  const addBodyWeight = (weight: number, date: string) => {
     setState(prev => ({ ...prev, bodyWeights: [...prev.bodyWeights, { date, weight }].sort((a,b) => a.date.localeCompare(b.date)) }));
  };

  const addStudySession = (session: Omit<StudySession, 'id'>) => {
    setState(prev => ({ ...prev, studySessions: [{ ...session, id: generateId() }, ...prev.studySessions] }));
  };

  const addMeal = (meal: Omit<MealLog, 'id'>) => {
    setState(prev => ({ ...prev, meals: [{ ...meal, id: generateId() }, ...prev.meals] }));
  };

  const deleteMeal = (id: string) => {
    setState(prev => ({ ...prev, meals: prev.meals.filter(m => m.id !== id) }));
  };

  const addGoal = (goal: Omit<Goal, 'id' | 'completed' | 'progress'>) => {
    setState(prev => ({ ...prev, goals: [...prev.goals, { ...goal, id: generateId(), completed: false, progress: 0 }] }));
  };

  const toggleGoal = (id: string) => {
    setState(prev => ({ ...prev, goals: prev.goals.map(g => g.id === id ? { ...g, completed: !g.completed, progress: g.completed ? 0 : 100 } : g) }));
  };

  const addEvent = (event: Omit<CalendarEvent, 'id'>) => {
    setState(prev => ({ ...prev, events: [...prev.events, { ...event, id: generateId() }] }));
  };

  const addTimeCapsule = (capsule: Omit<TimeCapsule, 'id' | 'createdAt' | 'isLocked'>) => {
    setState(prev => ({ 
      ...prev, 
      timeCapsules: [...prev.timeCapsules, { ...capsule, id: generateId(), createdAt: new Date().toISOString(), isLocked: true }] 
    }));
  };

  const addChatMessage = (role: 'user' | 'model', text: string) => {
    setState(prev => ({
      ...prev,
      chatHistory: [...prev.chatHistory, { id: generateId(), role, text, timestamp: Date.now() }]
    }));
  };

  const clearChat = () => {
    setState(prev => ({ ...prev, chatHistory: [] }));
  };

  const addLockerItem = (item: Omit<LockerItem, 'id'>) => {
    setState(prev => ({ ...prev, lockerItems: [...prev.lockerItems, { ...item, id: generateId() }] }));
  };

  const deleteLockerItem = (id: string) => {
    setState(prev => ({ ...prev, lockerItems: prev.lockerItems.filter(i => i.id !== id) }));
  };

  const setLockerPinHash = (hash: string) => {
    setState(prev => ({ ...prev, lockerPinHash: hash }));
  };

  const addSketch = (imageData: string) => {
    setState(prev => ({ ...prev, sketches: [{ id: generateId(), date: new Date().toISOString(), imageData }, ...prev.sketches] }));
  };

  const deleteSketch = (id: string) => {
    setState(prev => ({ ...prev, sketches: prev.sketches.filter(s => s.id !== id) }));
  };

  const setWorkoutSplit = (splitName: string) => {
    setState(prev => ({ ...prev, workoutSplitPreference: splitName }));
  };

  // --- Streak Calculation ---
  const getStreaks = () => {
    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    
    const calculateStreak = (checkFn: (dateStr: string) => boolean) => {
      let streak = 0;
      if (checkFn(todayStr)) {
        streak++;
      }
      let currentCheck = subDays(today, 1);
      while (true) {
        if (checkFn(format(currentCheck, 'yyyy-MM-dd'))) {
          streak++;
          currentCheck = subDays(currentCheck, 1);
        } else {
          if (streak === 0 && checkFn(format(currentCheck, 'yyyy-MM-dd'))) {
             streak = 0;
             let retryDate = subDays(today, 1);
             while(checkFn(format(retryDate, 'yyyy-MM-dd'))) {
               streak++;
               retryDate = subDays(retryDate, 1);
             }
             break;
          }
          break;
        }
      }
      return streak;
    };

    return {
      habits: calculateStreak((d) => (state.dailyLogs[d]?.completedHabitIds?.length || 0) > 0),
      workouts: calculateStreak((d) => state.workouts.some(w => w.date === d)),
      study: calculateStreak((d) => state.studySessions.some(s => s.date === d)),
      finance: calculateStreak((d) => state.transactions.some(t => t.date === d)),
      gratitude: calculateStreak((d) => !!state.dailyLogs[d]?.gratitude),
    };
  };

  return (
    <LifeContext.Provider value={{
      ...state,
      selectedDate,
      setSelectedDate,
      addHabit, deleteHabit, toggleHabitForDate, updateDailyLog,
      addTransaction, deleteTransaction,
      addTask, toggleTask, deleteTask,
      addWorkout, addBodyWeight, addStudySession,
      addMeal, deleteMeal,
      addGoal, toggleGoal, addEvent,
      addTimeCapsule,
      addChatMessage, clearChat,
      addLockerItem, deleteLockerItem, setLockerPinHash,
      addSketch, deleteSketch,
      setWorkoutSplit,
      getStreaks
    }}>
      {children}
    </LifeContext.Provider>
  );
};

export const useLife = () => {
  const context = useContext(LifeContext);
  if (!context) throw new Error("useLife must be used within a LifeProvider");
  return context;
};
