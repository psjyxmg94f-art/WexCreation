
export type Category = 'Health' | 'Finance' | 'Productivity' | 'Mindset' | 'Relationships';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Habit {
  id: string;
  title: string;
  category: Category;
  archived: boolean;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'anytime';
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  completedHabitIds: string[];
  mood: number; // 1-5
  energy: number; // 1-5
  sleepHours: number;
  gratitude: string;
  notes: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
  description: string;
  category: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
}

export interface ExerciseSet {
  weight: number;
  reps: number;
}

export interface Exercise {
  name: string;
  sets: ExerciseSet[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  name: string;
  durationMinutes: number;
  exercises: Exercise[];
  // For easy graphing of "Big 3"
  bestBench?: number;
  bestSquat?: number;
  bestDeadlift?: number;
}

export interface BodyWeightLog {
  date: string;
  weight: number;
}

export interface StudySession {
  id: string;
  date: string;
  subject: string;
  topic: string;
  durationMinutes: number;
  rating: number; // 1-5 comprehension
}

export interface MealLog {
  id: string;
  date: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  amount?: number;
  unit?: string;
}

export interface Goal {
  id: string;
  title: string;
  type: 'short-term' | 'long-term';
  deadline?: string;
  completed: boolean;
  progress: number; // 0-100
}

export interface CalendarEvent {
  id: string;
  date: string;
  time?: string; // HH:mm
  title: string;
  type: 'test' | 'deadline' | 'event' | 'birthday';
}

export interface TimeCapsule {
  id: string;
  createdAt: string;
  unlockDate: string;
  title: string;
  content: string;
  recipient: 'future-self' | 'past-self';
  pinCode?: string; // If set, requires this code to open early
  isLocked: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface LockerItem {
  id: string;
  title: string;
  username?: string;
  encryptedData: string; // The cipher text
  iv: string; // Initialization vector for decryption
  type: 'password' | 'note' | 'code';
}

export interface Sketch {
  id: string;
  date: string;
  imageData: string; // base64 data URL
}

export interface AppState {
  habits: Habit[];
  dailyLogs: Record<string, DailyLog>; // Keyed by YYYY-MM-DD
  transactions: Transaction[];
  tasks: Task[];
  workouts: WorkoutSession[];
  bodyWeights: BodyWeightLog[];
  studySessions: StudySession[];
  meals: MealLog[];
  goals: Goal[];
  events: CalendarEvent[];
  timeCapsules: TimeCapsule[];
  chatHistory: ChatMessage[];
  lockerItems: LockerItem[];
  lockerPinHash: string | null; // Added for PIN verification
  sketches: Sketch[];
  workoutSplitPreference: string;
}

export interface AppContextType extends AppState {
  // Global State
  selectedDate: string;
  setSelectedDate: (date: string) => void;

  // Actions
  addHabit: (habit: Omit<Habit, 'id' | 'archived'>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitForDate: (habitId: string, date: string) => void;
  updateDailyLog: (date: string, data: Partial<DailyLog>) => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addWorkout: (workout: Omit<WorkoutSession, 'id'>) => void;
  addBodyWeight: (weight: number, date: string) => void;
  addStudySession: (session: Omit<StudySession, 'id'>) => void;
  addMeal: (meal: Omit<MealLog, 'id'>) => void;
  deleteMeal: (id: string) => void;
  addGoal: (goal: Omit<Goal, 'id' | 'completed' | 'progress'>) => void;
  toggleGoal: (id: string) => void;
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  addTimeCapsule: (capsule: Omit<TimeCapsule, 'id' | 'createdAt' | 'isLocked'>) => void;
  addChatMessage: (role: 'user' | 'model', text: string) => void;
  clearChat: () => void;
  addLockerItem: (item: Omit<LockerItem, 'id'>) => void;
  deleteLockerItem: (id: string) => void;
  setLockerPinHash: (hash: string) => void; // Action to set PIN
  addSketch: (imageData: string) => void;
  deleteSketch: (id: string) => void;
  setWorkoutSplit: (splitName: string) => void;
  getStreaks: () => { habits: number; workouts: number; study: number; finance: number; gratitude: number };
}
