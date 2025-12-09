
import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { Plus, Dumbbell, Calendar, Activity, ChevronRight, BicepsFlexed, Check, ArrowLeft, Info } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend } from 'recharts';
import { format } from 'date-fns';

// --- Data & Configuration ---

const MUSCLE_GROUPS = {
  traps: {
    label: 'Trapezius (Traps)',
    description: 'The kite-shaped muscle spanning the neck and upper back. Essential for posture and "yoke" look.',
    exercises: [
      { name: 'Barbell Shrugs', sets: '4', reps: '10-15', note: 'Heavy load, focus on upper traps' },
      { name: 'Rack Pulls', sets: '3', reps: '4-8', note: 'Overload for total trap thickness' },
      { name: 'Face Pulls', sets: '4', reps: '15-20', note: 'Hits lower/mid traps & rear delts' }
    ]
  },
  delts: {
    label: 'Deltoids (Shoulders)',
    description: 'Composed of Front, Side, and Rear heads. The key to a wide V-taper frame.',
    exercises: [
      { name: 'Overhead Press', sets: '4', reps: '6-10', note: 'Main mass builder (Front/Side)' },
      { name: 'Lateral Raises', sets: '5', reps: '12-20', note: 'Crucial for width (Side head)' },
      { name: 'Rear Delt Fly', sets: '4', reps: '15-20', note: 'Essential for shoulder health (Rear)' }
    ]
  },
  pecs: {
    label: 'Pectoralis Major (Chest)',
    description: 'The large chest muscles. Requires pressing angles to target Clavicular (Upper) and Sternal (Lower) heads.',
    exercises: [
      { name: 'Incline Bench Press', sets: '4', reps: '6-10', note: 'Prioritize for upper chest fullness' },
      { name: 'Flat Dumbbell Press', sets: '3', reps: '8-12', note: 'Great stretch and contraction' },
      { name: 'Cable Crossovers', sets: '3', reps: '12-15', note: 'Constant tension for inner chest' },
      { name: 'Dips', sets: '3', reps: 'Failure', note: 'Lower chest and triceps' }
    ]
  },
  lats: {
    label: 'Latissimus Dorsi (Lats)',
    description: 'The widest muscle in the human body. Gives the "wings" appearance.',
    exercises: [
      { name: 'Weighted Pull-Ups', sets: '4', reps: '6-8', note: 'King of back width' },
      { name: 'Barbell Rows', sets: '4', reps: '8-10', note: 'Thickness and density' },
      { name: 'Lat Pulldowns', sets: '3', reps: '10-12', note: 'Controlled stretch and squeeze' },
      { name: 'Straight Arm Pulldown', sets: '3', reps: '15', note: 'Isolation and mind-muscle connection' }
    ]
  },
  biceps: {
    label: 'Biceps Brachii',
    description: 'Two-headed muscle on the front of the arm. Requires supination (twisting wrist) to fully contract.',
    exercises: [
      { name: 'Barbell Curl', sets: '3', reps: '8-10', note: 'Heavy mass builder' },
      { name: 'Incline DB Curl', sets: '3', reps: '10-12', note: 'Stretch emphasis (Long head)' },
      { name: 'Preacher Curl', sets: '3', reps: '12-15', note: 'Short head isolation' },
      { name: 'Hammer Curl', sets: '3', reps: '10-12', note: 'Brachialis width' }
    ]
  },
  triceps: {
    label: 'Triceps Brachii',
    description: 'Makes up 2/3 of the upper arm. Three heads: Long, Lateral, Medial.',
    exercises: [
      { name: 'Skullcrushers', sets: '3', reps: '8-12', note: 'Hits the big Long Head' },
      { name: 'Tricep Pushdown', sets: '3', reps: '12-15', note: 'Lateral head focus' },
      { name: 'Close Grip Bench', sets: '3', reps: '6-8', note: 'Heavy compound mass' },
      { name: 'Overhead Extension', sets: '3', reps: '10-12', note: 'Maximum stretch' }
    ]
  },
  forearms: {
    label: 'Forearms',
    description: 'Responsible for grip strength and aesthetic vascularity.',
    exercises: [
      { name: 'Farmers Carry', sets: '3', reps: '60s', note: 'Functional grip strength' },
      { name: 'Reverse Curls', sets: '3', reps: '12-15', note: 'Brachioradialis' },
      { name: 'Wrist Curls', sets: '3', reps: '15-20', note: 'Flexors' },
      { name: 'Deadhangs', sets: '3', reps: 'Max', note: 'Endurance' }
    ]
  },
  abs: {
    label: 'Rectus Abdominis',
    description: 'The "Six Pack". Flexes the spine. Made in the gym, revealed in the kitchen.',
    exercises: [
      { name: 'Hanging Leg Raises', sets: '4', reps: '10-15', note: 'Lower abs focus' },
      { name: 'Cable Crunch', sets: '4', reps: '12-15', note: 'Upper abs/weighted flexion' },
      { name: 'Ab Wheel', sets: '3', reps: '8-12', note: 'Anti-extension stability' }
    ]
  },
  obliques: {
    label: 'Obliques',
    description: 'The muscles on the side of the waist. Responsible for rotation and stability.',
    exercises: [
      { name: 'Russian Twists', sets: '3', reps: '20', note: 'Rotational control' },
      { name: 'Woodchoppers', sets: '3', reps: '12-15', note: 'Power and aesthetics' },
      { name: 'Side Planks', sets: '3', reps: '45s', note: 'Isometric stability' }
    ]
  },
  lowerback: {
    label: 'Erector Spinae',
    description: 'Runs up the spine. Critical for protecting the back during heavy lifts.',
    exercises: [
      { name: 'Deadlift', sets: '3', reps: '3-5', note: 'The ultimate posterior chain builder' },
      { name: 'Back Extensions', sets: '3', reps: '12-15', note: 'Isolation without heavy load' },
      { name: 'Good Mornings', sets: '3', reps: '8-10', note: 'Hamstring/Lower back tie-in' }
    ]
  },
  glutes: {
    label: 'Gluteus Maximus',
    description: 'The largest muscle in the body. The engine for athletic power.',
    exercises: [
      { name: 'Hip Thrusts', sets: '4', reps: '8-12', note: 'Best isolation for growth' },
      { name: 'Deep Squats', sets: '3', reps: '5-8', note: 'Stretch under load' },
      { name: 'Glute Kickbacks', sets: '3', reps: '15', note: 'Targeting / shaping' }
    ]
  },
  quads: {
    label: 'Quadriceps',
    description: 'The four muscles on front of the thigh. The primary knee extensors.',
    exercises: [
      { name: 'Barbell Squat', sets: '4', reps: '6-8', note: 'Overall leg mass' },
      { name: 'Leg Press', sets: '3', reps: '10-15', note: 'Volume without back strain' },
      { name: 'Leg Extensions', sets: '3', reps: '15-20', note: 'Rectus Femoris isolation' },
      { name: 'Bulgarian Split Squat', sets: '3', reps: '10', note: 'Unilateral growth' }
    ]
  },
  hams: {
    label: 'Hamstrings',
    description: 'Back of the thigh. Knee flexion and hip extension.',
    exercises: [
      { name: 'Romanian Deadlift', sets: '4', reps: '8-10', note: 'Stretch focus' },
      { name: 'Seated Leg Curl', sets: '3', reps: '12-15', note: 'Isolation flexion' },
      { name: 'Lying Leg Curl', sets: '3', reps: '12-15', note: 'Peak contraction' }
    ]
  },
  calves: {
    label: 'Calves (Gastrocnemius)',
    description: 'The lower leg. Stubborn muscle requiring high frequency and stretch.',
    exercises: [
      { name: 'Standing Calf Raise', sets: '4', reps: '15-20', note: 'Straight leg for Gastrocnemius' },
      { name: 'Seated Calf Raise', sets: '4', reps: '15-20', note: 'Bent knee for Soleus' },
      { name: 'Jump Rope', sets: '10m', reps: 'Continuous', note: 'Athleticism and conditioning' }
    ]
  }
};

const SPLIT_PROGRAMS = {
  PPL: {
    id: 'PPL',
    name: 'Push / Pull / Legs',
    description: 'The gold standard for aesthetics and strength. Rotating 6-day schedule.',
    bestFor: 'Intermediate',
    schedule: [
      { day: 'Day 1: Push', focus: 'Chest, Shoulders, Triceps', workout: ['Bench Press 3x6-8', 'OHP 3x8-10', 'Incline DB Press 3x10-12', 'Lateral Raises 4x15', 'Tricep Pushdowns 3x12'] },
      { day: 'Day 2: Pull', focus: 'Back, Rear Delts, Biceps', workout: ['Deadlift 1x5', 'Pullups 3xAMRAP', 'Cable Rows 3x10-12', 'Face Pulls 4x15', 'Barbell Curls 3x10'] },
      { day: 'Day 3: Legs', focus: 'Quads, Hamstrings, Calves', workout: ['Squat 3x5', 'RDL 3x8-10', 'Leg Press 3x12', 'Leg Curls 3x15', 'Calf Raises 4x20'] },
      { day: 'Day 4', focus: 'Rest or Repeat', workout: ['Active Recovery', 'Stretching'] }
    ]
  },
  BroSplit: {
    id: 'BroSplit',
    name: 'Body Part Split',
    description: 'Focus on one muscle group per day to obliterate it with high volume.',
    bestFor: 'Hypertrophy',
    schedule: [
      { day: 'Monday', focus: 'Chest', workout: ['Bench Press 4x8', 'Incline DB Press 4x10', 'Cable Flys 4x15', 'Dips 3xFailure'] },
      { day: 'Tuesday', focus: 'Back', workout: ['Pullups 4x10', 'Barbell Rows 4x10', 'Lat Pulldown 3x12', 'Deadlift 3x5'] },
      { day: 'Wednesday', focus: 'Legs', workout: ['Squat 4x8', 'Leg Press 4x12', 'Extensions 3x15', 'Lunges 3x12'] },
      { day: 'Thursday', focus: 'Shoulders', workout: ['Seated DB Press 4x10', 'Lateral Raises 5x15', 'Front Raises 3x12', 'Shrugs 4x12'] },
      { day: 'Friday', focus: 'Arms', workout: ['Barbell Curl 4x10', 'Skullcrushers 4x10', 'Hammer Curls 3x12', 'Tricep Pushdowns 3x15'] }
    ]
  },
  UpperLower: {
    id: 'UpperLower',
    name: 'Upper / Lower',
    description: 'Great for frequency, hitting everything twice a week.',
    bestFor: 'Athletes / Busy Schedules',
    schedule: [
      { day: 'Day 1: Upper', focus: 'Strength', workout: ['Bench Press 3x5', 'Barbell Row 3x6', 'OHP 3x6', 'Pullups 3x8'] },
      { day: 'Day 2: Lower', focus: 'Strength', workout: ['Squat 3x5', 'RDL 3x8', 'Leg Press 3x10', 'Calf Raise 4x15'] },
      { day: 'Day 3: Rest', focus: 'Recovery', workout: [] },
      { day: 'Day 4: Upper', focus: 'Hypertrophy', workout: ['Incline DB Press 3x10', 'Lat Pulldown 3x12', 'Lateral Raise 4x15', 'Arm Supersets'] },
      { day: 'Day 5: Lower', focus: 'Hypertrophy', workout: ['Front Squat 3x10', 'Lunges 3x12', 'Leg Extensions 3x15', 'Leg Curls 3x15'] }
    ]
  },
  FullBody: {
    id: 'FullBody',
    name: 'Full Body',
    description: 'Hit everything every session. High frequency, lower per-session volume.',
    bestFor: 'Beginners',
    schedule: [
      { day: 'Workout A', focus: 'Compound Basics', workout: ['Squat 3x5', 'Bench Press 3x5', 'Barbell Row 3x5'] },
      { day: 'Rest', focus: 'Recovery', workout: [] },
      { day: 'Workout B', focus: 'Compound Variation', workout: ['Deadlift 1x5', 'Overhead Press 3x5', 'Pullups 3xAMRAP'] }
    ]
  }
};

// --- Components ---

const MuscleMapSVG: React.FC<{ selected: string, onSelect: (id: string) => void }> = ({ selected, onSelect }) => {
  const getFill = (id: string) => selected === id ? '#4f46e5' : '#cbd5e1'; // indigo-600 vs slate-300
  const getHover = "cursor-pointer hover:opacity-80 transition-all duration-200 stroke-white stroke-[0.5]";

  // Detailed paths for realistic anatomy
  return (
    <div className="flex justify-center gap-8 h-full select-none">
      {/* --- FRONT VIEW --- */}
      <svg viewBox="0 0 200 480" className="h-[500px] w-auto drop-shadow-2xl">
         <defs>
           <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
             <feGaussianBlur stdDeviation="2" result="blur" />
             <feComposite in="SourceGraphic" in2="blur" operator="over" />
           </filter>
         </defs>

         {/* Head */}
         <path d="M88,25 C88,10 112,10 112,25 C112,35 108,42 100,42 C92,42 88,35 88,25 Z" fill="#e2e8f0" />

         {/* Traps (Front) */}
         <path 
            d="M85,45 Q100,50 115,45 L125,58 L75,58 Z" 
            fill={getFill('traps')} 
            className={getHover} 
            onClick={() => onSelect('traps')} 
         />

         {/* Delts (Shoulders) */}
         <path 
            d="M75,58 C65,60 55,68 52,80 C50,88 52,95 55,100 L68,90 C70,80 72,70 75,58 Z" 
            fill={getFill('delts')} 
            className={getHover} 
            onClick={() => onSelect('delts')} 
         />
         <path 
            d="M125,58 C135,60 145,68 148,80 C150,88 148,95 145,100 L132,90 C130,80 128,70 125,58 Z" 
            fill={getFill('delts')} 
            className={getHover} 
            onClick={() => onSelect('delts')} 
         />

         {/* Pecs (Chest) */}
         <path 
            d="M75,60 C75,60 100,65 125,60 L125,85 C125,100 100,105 100,105 C100,105 75,100 75,85 Z" 
            fill={getFill('pecs')} 
            className={getHover} 
            onClick={() => onSelect('pecs')} 
         />
         {/* Pecs Line Detail */}
         <path d="M100,65 L100,105" stroke="white" strokeWidth="0.5" fill="none" pointerEvents="none"/>

         {/* Lats (Visible from front) */}
         <path 
            d="M75,85 L75,120 L60,105 Q65,90 75,85 Z" 
            fill={getFill('lats')} 
            className={getHover} 
            onClick={() => onSelect('lats')} 
         />
         <path 
            d="M125,85 L125,120 L140,105 Q135,90 125,85 Z" 
            fill={getFill('lats')} 
            className={getHover} 
            onClick={() => onSelect('lats')} 
         />

         {/* Biceps */}
         <path 
            d="M55,100 L50,135 L65,135 C70,120 70,110 68,90 Z" 
            fill={getFill('biceps')} 
            className={getHover} 
            onClick={() => onSelect('biceps')} 
         />
         <path 
            d="M145,100 L150,135 L135,135 C130,120 130,110 132,90 Z" 
            fill={getFill('biceps')} 
            className={getHover} 
            onClick={() => onSelect('biceps')} 
         />

         {/* Forearms */}
         <path 
            d="M50,135 L40,175 L58,175 L65,135 Z" 
            fill={getFill('forearms')} 
            className={getHover} 
            onClick={() => onSelect('forearms')} 
         />
         <path 
            d="M150,135 L160,175 L142,175 L135,135 Z" 
            fill={getFill('forearms')} 
            className={getHover} 
            onClick={() => onSelect('forearms')} 
         />

         {/* Abs */}
         <path 
            d="M85,105 L115,105 L112,150 L88,150 Z" 
            fill={getFill('abs')} 
            className={getHover} 
            onClick={() => onSelect('abs')} 
         />
         {/* Ab lines */}
         <path d="M85,120 L115,120 M87,135 L113,135 M100,105 L100,150" stroke="white" strokeWidth="0.5" fill="none" pointerEvents="none"/>

         {/* Obliques */}
         <path 
            d="M75,105 L85,105 L88,150 L75,145 L70,125 Z" 
            fill={getFill('obliques')} 
            className={getHover} 
            onClick={() => onSelect('obliques')} 
         />
         <path 
            d="M125,105 L115,105 L112,150 L125,145 L130,125 Z" 
            fill={getFill('obliques')} 
            className={getHover} 
            onClick={() => onSelect('obliques')} 
         />

         {/* Quads */}
         <path 
            d="M75,150 L125,150 L120,200 L125,240 L100,250 L75,240 L80,200 Z" 
            fill={getFill('quads')} 
            className={getHover} 
            onClick={() => onSelect('quads')} 
         />
         {/* Quad separation */}
         <path d="M100,150 L100,220 M100,220 L85,240 M100,220 L115,240" stroke="white" strokeWidth="0.5" fill="none" pointerEvents="none"/>

         {/* Calves */}
         <path 
            d="M80,260 C70,270 70,290 75,310 L85,340 L95,340 L95,260 Z" 
            fill={getFill('calves')} 
            className={getHover} 
            onClick={() => onSelect('calves')} 
         />
         <path 
            d="M120,260 C130,270 130,290 125,310 L115,340 L105,340 L105,260 Z" 
            fill={getFill('calves')} 
            className={getHover} 
            onClick={() => onSelect('calves')} 
         />
      </svg>

      {/* --- BACK VIEW --- */}
      <svg viewBox="0 0 200 480" className="h-[500px] w-auto drop-shadow-2xl">
         {/* Head */}
         <path d="M88,25 C88,10 112,10 112,25 C112,35 108,42 100,42 C92,42 88,35 88,25 Z" fill="#e2e8f0" />

         {/* Traps (Back - Diamond Shape) */}
         <path 
            d="M100,42 L125,55 L115,90 L100,110 L85,90 L75,55 Z" 
            fill={getFill('traps')} 
            className={getHover} 
            onClick={() => onSelect('traps')} 
         />

         {/* Delts (Rear) */}
         <path 
            d="M75,55 L55,60 C52,70 52,85 55,95 L70,85 L80,65 Z" 
            fill={getFill('delts')} 
            className={getHover} 
            onClick={() => onSelect('delts')} 
         />
         <path 
            d="M125,55 L145,60 C148,70 148,85 145,95 L130,85 L120,65 Z" 
            fill={getFill('delts')} 
            className={getHover} 
            onClick={() => onSelect('delts')} 
         />

         {/* Triceps (Horseshoe) */}
         <path 
            d="M55,95 L50,130 L65,130 C70,115 70,105 70,85 Z" 
            fill={getFill('triceps')} 
            className={getHover} 
            onClick={() => onSelect('triceps')} 
         />
         <path 
            d="M145,95 L150,130 L135,130 C130,115 130,105 130,85 Z" 
            fill={getFill('triceps')} 
            className={getHover} 
            onClick={() => onSelect('triceps')} 
         />

         {/* Lats (Back Wings) */}
         <path 
            d="M85,90 L70,85 L65,110 L80,140 L100,140 L120,140 L135,110 L130,85 L115,90 L100,110 Z" 
            fill={getFill('lats')} 
            className={getHover} 
            onClick={() => onSelect('lats')} 
         />

         {/* Lower Back (Christmas Tree) */}
         <path 
            d="M80,140 L100,140 L120,140 L115,160 L85,160 Z" 
            fill={getFill('lowerback')} 
            className={getHover} 
            onClick={() => onSelect('lowerback')} 
         />

         {/* Glutes */}
         <path 
            d="M85,160 L115,160 L125,190 C125,205 100,210 100,210 C100,210 75,205 75,190 Z" 
            fill={getFill('glutes')} 
            className={getHover} 
            onClick={() => onSelect('glutes')} 
         />
         <path d="M100,160 L100,210" stroke="white" strokeWidth="0.5" fill="none" pointerEvents="none"/>

         {/* Hamstrings */}
         <path 
            d="M75,210 L100,210 L100,260 L80,260 C75,240 75,220 75,210 Z" 
            fill={getFill('hams')} 
            className={getHover} 
            onClick={() => onSelect('hams')} 
         />
         <path 
            d="M125,210 L100,210 L100,260 L120,260 C125,240 125,220 125,210 Z" 
            fill={getFill('hams')} 
            className={getHover} 
            onClick={() => onSelect('hams')} 
         />

         {/* Calves (Back - Diamond) */}
         <path 
            d="M80,265 C70,275 70,300 80,320 L90,340 L95,340 L95,265 Z" 
            fill={getFill('calves')} 
            className={getHover} 
            onClick={() => onSelect('calves')} 
         />
         <path 
            d="M120,265 C130,275 130,300 120,320 L110,340 L105,340 L105,265 Z" 
            fill={getFill('calves')} 
            className={getHover} 
            onClick={() => onSelect('calves')} 
         />
      </svg>
    </div>
  );
};


export const Workouts: React.FC = () => {
  const { workouts, addWorkout, bodyWeights, addBodyWeight, workoutSplitPreference, setWorkoutSplit } = useLife();
  const [activeTab, setActiveTab] = useState<'log' | 'stats' | 'body' | 'splits'>('log');
  
  // Split Details View State
  const [viewingSplitId, setViewingSplitId] = useState<string | null>(null);

  // Body Map State
  const [selectedMuscle, setSelectedMuscle] = useState<keyof typeof MUSCLE_GROUPS>('pecs');

  // Form State
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [weight, setWeight] = useState('');
  const [bestBench, setBestBench] = useState('');
  const [bestSquat, setBestSquat] = useState('');
  const [bestDead, setBestDead] = useState('');

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    addWorkout({
      date: format(new Date(), 'yyyy-MM-dd'),
      name,
      durationMinutes: 60,
      exercises: [{ name: notes, sets: [] }],
      bestBench: bestBench ? parseFloat(bestBench) : undefined,
      bestSquat: bestSquat ? parseFloat(bestSquat) : undefined,
      bestDeadlift: bestDead ? parseFloat(bestDead) : undefined,
    });
    
    if (weight) {
        addBodyWeight(parseFloat(weight), format(new Date(), 'yyyy-MM-dd'));
    }

    setName('');
    setNotes('');
    setWeight('');
    setBestBench('');
    setBestSquat('');
    setBestDead('');
    setActiveTab('stats');
  };

  // Prepare Data for Charts
  const liftData = workouts
    .filter(w => w.bestBench || w.bestSquat || w.bestDeadlift)
    .slice(0, 30) // More data points
    .reverse()
    .map(w => ({
        date: format(new Date(w.date), 'MM/dd'),
        Bench: w.bestBench,
        Squat: w.bestSquat,
        Deadlift: w.bestDeadlift
    }));

  const bodyWeightData = bodyWeights
    .slice(-30)
    .map(w => ({ date: format(new Date(w.date), 'MM/dd'), weight: w.weight }));

  // --- Render Split Detail View ---
  if (viewingSplitId) {
    const split = SPLIT_PROGRAMS[viewingSplitId as keyof typeof SPLIT_PROGRAMS];
    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <button 
          onClick={() => setViewingSplitId(null)}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Laboratory
        </button>
        
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div>
               <h2 className="text-3xl font-bold text-slate-900">{split.name}</h2>
               <p className="text-lg text-slate-500 mt-2">{split.description}</p>
            </div>
            <div className="text-right">
              <span className="inline-block bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">
                {split.bestFor}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {split.schedule.map((day, idx) => (
              <div key={idx} className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                 <h3 className="font-bold text-slate-800 text-lg mb-1">{day.day}</h3>
                 <span className="text-xs font-semibold uppercase text-indigo-500 tracking-wider mb-3 block">{day.focus}</span>
                 {day.workout.length > 0 ? (
                   <ul className="space-y-2">
                     {day.workout.map((ex, i) => (
                       <li key={i} className="flex items-center gap-2 text-slate-700 text-sm">
                         <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                         {ex}
                       </li>
                     ))}
                   </ul>
                 ) : (
                   <div className="text-slate-400 italic text-sm">Rest & Recover</div>
                 )}
              </div>
            ))}
          </div>
          
          <div className="mt-8 flex justify-end">
             <button 
               onClick={() => {
                 setWorkoutSplit(split.id);
                 setViewingSplitId(null);
               }}
               className={`px-6 py-3 rounded-xl font-bold transition-all ${
                 workoutSplitPreference === split.id 
                   ? 'bg-emerald-500 text-white cursor-default' 
                   : 'bg-indigo-600 text-white hover:bg-indigo-700'
               }`}
             >
               {workoutSplitPreference === split.id ? 'Current Plan' : 'Adopt This Plan'}
             </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Render Main Tabbed View ---
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Fitness Laboratory</h2>
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 overflow-x-auto">
            <button onClick={() => setActiveTab('log')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'log' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Log</button>
            <button onClick={() => setActiveTab('stats')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'stats' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Graphs</button>
            <button onClick={() => setActiveTab('body')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'body' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Body Map</button>
            <button onClick={() => setActiveTab('splits')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'splits' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Splits</button>
        </div>
      </div>

      {/* --- LOG TAB --- */}
      {activeTab === 'log' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-800 mb-4">Log Session</h3>
                <form onSubmit={handleLog} className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Session Name</label>
                        <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Heavy Push Day" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Bodyweight (lbs)</label>
                        <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="185" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" />
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <label className="text-xs font-bold text-blue-500 uppercase">Max Bench</label>
                            <input type="number" value={bestBench} onChange={e => setBestBench(e.target.value)} placeholder="lbs" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-indigo-500 uppercase">Max Squat</label>
                            <input type="number" value={bestSquat} onChange={e => setBestSquat(e.target.value)} placeholder="lbs" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-rose-500 uppercase">Max Dead</label>
                            <input type="number" value={bestDead} onChange={e => setBestDead(e.target.value)} placeholder="lbs" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2" />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Notes</label>
                        <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 h-24 resize-none" placeholder="How did it feel?" />
                    </div>
                    <button className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors">Complete Workout</button>
                </form>
            </div>
            
            <div className="space-y-4">
                <h3 className="font-semibold text-slate-800">Recent History</h3>
                {workouts.length === 0 && <p className="text-slate-400">No workouts logged yet.</p>}
                {workouts.map(w => (
                    <div key={w.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center hover:shadow-md transition-shadow">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-800">{w.name}</span>
                                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{w.date}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1 space-x-3 flex">
                                {w.bestBench && <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500" /> B: {w.bestBench}</span>}
                                {w.bestSquat && <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-500" /> S: {w.bestSquat}</span>}
                                {w.bestDeadlift && <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-rose-500" /> D: {w.bestDeadlift}</span>}
                            </div>
                        </div>
                        <Check className="w-5 h-5 text-emerald-500" />
                    </div>
                ))}
            </div>
          </div>
      )}

      {/* --- GRAPHS TAB --- */}
      {activeTab === 'stats' && (
          <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-96">
                  <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-indigo-600" /> The Big 3 Progression
                  </h3>
                  {liftData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={liftData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} domain={['auto', 'auto']} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend />
                            <Line name="Bench" type="monotone" dataKey="Bench" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} connectNulls />
                            <Line name="Squat" type="monotone" dataKey="Squat" stroke="#6366f1" strokeWidth={3} dot={{r: 4}} connectNulls />
                            <Line name="Deadlift" type="monotone" dataKey="Deadlift" stroke="#f43f5e" strokeWidth={3} dot={{r: 4}} connectNulls />
                        </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400">Log some lifts to see your gains!</div>
                  )}
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-96">
                  <h3 className="font-semibold text-slate-800 mb-4">Bodyweight Trend</h3>
                  {bodyWeightData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={bodyWeightData}>
                            <defs>
                                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} domain={['auto', 'auto']} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Area type="monotone" dataKey="weight" stroke="#10b981" fillOpacity={1} fill="url(#colorWeight)" strokeWidth={3} />
                        </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400">Log bodyweight to track trends.</div>
                  )}
              </div>
          </div>
      )}

      {/* --- BODY MAP TAB --- */}
      {activeTab === 'body' && (
          <div className="flex flex-col lg:flex-row gap-8 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm min-h-[600px]">
              <div className="flex-1 flex flex-col items-center">
                  <h3 className="text-slate-500 font-bold uppercase text-xs mb-4 tracking-widest">Interactive Anatomy (Front & Back)</h3>
                  <MuscleMapSVG selected={selectedMuscle} onSelect={(id) => setSelectedMuscle(id as any)} />
                  <p className="text-xs text-slate-400 mt-4">Click specific muscles to see exercises</p>
              </div>
              
              <div className="lg:w-96 border-l border-slate-100 pl-8 flex flex-col justify-center">
                  <div className="mb-6">
                      <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Selected Group</span>
                      <h3 className="text-3xl font-bold text-slate-900 mt-1">{MUSCLE_GROUPS[selectedMuscle].label}</h3>
                      <p className="text-slate-500 mt-2 text-sm leading-relaxed">{MUSCLE_GROUPS[selectedMuscle].description}</p>
                  </div>
                  
                  <div className="space-y-3">
                      {MUSCLE_GROUPS[selectedMuscle].exercises.map((ex, i) => (
                          <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors">
                              <div className="flex justify-between items-start mb-1">
                                  <span className="font-bold text-slate-800">{ex.name}</span>
                                  <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                                      {ex.sets} x {ex.reps}
                                  </span>
                              </div>
                              <p className="text-xs text-slate-400">{ex.note}</p>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* --- SPLITS TAB --- */}
      {activeTab === 'splits' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="md:col-span-2 text-center mb-4">
            <h3 className="text-xl font-bold text-slate-900">Choose Your Path</h3>
            <p className="text-slate-500">Select a split to view the full detailed schedule.</p>
          </div>
          {Object.values(SPLIT_PROGRAMS).map(split => {
            const isSelected = workoutSplitPreference === split.id;
            return (
              <div 
                key={split.id} 
                className={`
                  p-6 rounded-2xl border-2 transition-all cursor-pointer group relative overflow-hidden
                  ${isSelected ? 'border-indigo-600 bg-indigo-50/30' : 'border-slate-200 bg-white hover:border-indigo-300'}
                `}
                onClick={() => setViewingSplitId(split.id)}
              >
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{split.name}</h4>
                    {isSelected && <div className="bg-indigo-600 text-white rounded-full p-1"><Check className="w-4 h-4"/></div>}
                  </div>
                  <p className="text-slate-600 text-sm mb-4 min-h-[40px]">{split.description}</p>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                     <span>{split.bestFor}</span>
                     <span>•</span>
                     <span>{split.schedule.length} Sessions / Week</span>
                  </div>
                </div>
                {/* Decoration */}
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-50 rounded-full group-hover:bg-indigo-100 transition-colors z-0" />
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
};
