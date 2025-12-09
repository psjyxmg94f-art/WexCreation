
import React, { useRef, useState, useEffect } from 'react';
import { useLife } from '../context/LifeContext';
import { PenTool, Trash2, Download, Eraser, Save, Coffee, Volume2, Wind, Gamepad2, Play, Pause, Timer, X, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// --- SOUND ENGINE ---
class SoundEngine {
  ctx: AudioContext | null = null;
  oscillator: OscillatorNode | null = null;
  gainNode: GainNode | null = null;
  noiseNode: AudioBufferSourceNode | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  stop() {
    if (this.oscillator) { try { this.oscillator.stop(); } catch(e){} this.oscillator = null; }
    if (this.noiseNode) { try { this.noiseNode.stop(); } catch(e){} this.noiseNode = null; }
    if (this.gainNode) { this.gainNode.disconnect(); this.gainNode = null; }
  }

  playPop() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Frequency sweep for "pop" sound
    osc.frequency.setValueAtTime(350, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.08);
    
    // Quick decay
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  playWhiteNoise() {
    this.init();
    if (!this.ctx) return;
    this.stop();
    
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.noiseNode = this.ctx.createBufferSource();
    this.noiseNode.buffer = buffer;
    this.noiseNode.loop = true;
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0.05;
    
    this.noiseNode.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);
    this.noiseNode.start();
  }

  playBrownNoise() {
    this.init();
    if (!this.ctx) return;
    this.stop();

    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; 
    }

    this.noiseNode = this.ctx.createBufferSource();
    this.noiseNode.buffer = buffer;
    this.noiseNode.loop = true;
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0.1;
    
    this.noiseNode.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);
    this.noiseNode.start();
  }

  playBinaural() {
    this.init();
    if (!this.ctx) return;
    this.stop();
    // Simple 40hz Gamma (Focus)
    // Left: 400hz, Right: 440hz
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const merger = this.ctx.createChannelMerger(2);
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0.1;

    osc1.frequency.value = 200;
    osc2.frequency.value = 205; // 5hz Theta beat (Relaxation)

    osc1.connect(merger, 0, 0); // Left
    osc2.connect(merger, 0, 1); // Right
    merger.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    this.oscillator = osc1; // just to track active
  }
}

const soundEngine = new SoundEngine();

export const Sketchpad: React.FC = () => {
  const { sketches, addSketch, deleteSketch } = useLife();
  const navigate = useNavigate();
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'sketch' | 'zen' | 'fidget' | 'gallery'>('zen');

  // --- TIMER LOGIC ---
  const [timerActive, setTimerActive] = useState(false);
  const [minutes, setMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);

  useEffect(() => {
    let interval: any;
    if (timerActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (timerActive && secondsLeft === 0) {
      soundEngine.stop();
      alert("Break is over! Time to get back to greatness.");
      setTimerActive(false);
      navigate('/');
    }
    return () => clearInterval(interval);
  }, [timerActive, secondsLeft, navigate]);

  const toggleTimer = () => {
    if (timerActive) {
      setTimerActive(false);
    } else {
      setSecondsLeft(minutes * 60);
      setTimerActive(true);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // --- AUDIO LOGIC ---
  const [activeSound, setActiveSound] = useState<'none' | 'white' | 'brown' | 'binaural'>('none');

  const toggleSound = (type: 'white' | 'brown' | 'binaural') => {
    if (activeSound === type) {
      soundEngine.stop();
      setActiveSound('none');
    } else {
      if (type === 'white') soundEngine.playWhiteNoise();
      if (type === 'brown') soundEngine.playBrownNoise();
      if (type === 'binaural') soundEngine.playBinaural();
      setActiveSound(type);
    }
  };

  // --- SKETCH LOGIC ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);

  useEffect(() => { return () => soundEngine.stop(); }, []); // Cleanup audio on unmount

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let clientX, clientY;
    if ('touches' in e) {
       const touch = e.touches[0];
       clientX = touch.clientX;
       clientY = touch.clientY;
    } else {
       clientX = (e as React.MouseEvent).clientX;
       clientY = (e as React.MouseEvent).clientY;
    }
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let clientX, clientY;
    if ('touches' in e) {
       const touch = e.touches[0];
       clientX = touch.clientX;
       clientY = touch.clientY;
    } else {
       clientX = (e as React.MouseEvent).clientX;
       clientY = (e as React.MouseEvent).clientY;
    }
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const saveSketch = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    addSketch(dataUrl);
    alert('Sketch saved to Gallery!');
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  // --- FIDGET LOGIC (Bubble Wrap) ---
  const [bubbles, setBubbles] = useState(Array(30).fill(false));
  const popBubble = (idx: number) => {
    const newBubbles = [...bubbles];
    newBubbles[idx] = !newBubbles[idx];
    setBubbles(newBubbles);
    soundEngine.playPop(); // Play pop sound
  };

  // --- BREATHING LOGIC ---
  const [breathPhase, setBreathPhase] = useState<'idle' | 'inhale' | 'hold1' | 'exhale' | 'hold2'>('idle');
  const [breathText, setBreathText] = useState('Ready');

  useEffect(() => {
    if (breathPhase === 'idle') {
      setBreathText('Ready');
      return;
    }

    let timeout: any;

    const runCycle = () => {
       if (breathPhase === 'inhale') {
         setBreathText('Inhale...');
         timeout = setTimeout(() => setBreathPhase('hold1'), 4000);
       } else if (breathPhase === 'hold1') {
         setBreathText('Hold');
         timeout = setTimeout(() => setBreathPhase('exhale'), 4000);
       } else if (breathPhase === 'exhale') {
         setBreathText('Exhale...');
         timeout = setTimeout(() => setBreathPhase('hold2'), 4000);
       } else if (breathPhase === 'hold2') {
         setBreathText('Hold');
         timeout = setTimeout(() => setBreathPhase('inhale'), 4000);
       }
    };

    runCycle();

    return () => clearTimeout(timeout);
  }, [breathPhase]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Coffee className="w-6 h-6 text-indigo-500" /> Break Room
           </h2>
           <p className="text-slate-500">Relax, reset, and recharge.</p>
        </div>
        
        {/* Break Timer Control */}
        <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="flex items-center gap-2">
                <Timer className={`w-4 h-4 ${timerActive ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
                {timerActive ? (
                   <span className="font-mono text-xl font-bold text-slate-800">{formatTime(secondsLeft)}</span>
                ) : (
                   <select 
                      value={minutes} 
                      onChange={(e) => setMinutes(parseInt(e.target.value))}
                      className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer"
                   >
                      <option value="1">1 min</option>
                      <option value="5">5 mins</option>
                      <option value="10">10 mins</option>
                      <option value="15">15 mins</option>
                      <option value="20">20 mins</option>
                   </select>
                )}
            </div>
            <button 
               onClick={toggleTimer}
               className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${timerActive ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-600'}`}
            >
               {timerActive ? 'End Break' : 'Start Timer'}
            </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex bg-white rounded-lg p-1 border border-slate-200 overflow-x-auto">
          <button onClick={() => setActiveTab('zen')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'zen' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>
              <Volume2 className="w-4 h-4" /> Soundscapes
          </button>
          <button onClick={() => setActiveTab('fidget')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'fidget' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>
              <Gamepad2 className="w-4 h-4" /> Fidgets
          </button>
          <button onClick={() => setActiveTab('sketch')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'sketch' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>
              <PenTool className="w-4 h-4" /> Sketchpad
          </button>
          <button onClick={() => setActiveTab('gallery')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'gallery' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>
              <Save className="w-4 h-4" /> Gallery
          </button>
      </div>

      {/* --- ZEN MODE (SOUNDS) --- */}
      {activeTab === 'zen' && (
        <div className="grid md:grid-cols-3 gap-6">
            <div 
              onClick={() => toggleSound('white')}
              className={`cursor-pointer rounded-2xl p-6 border-2 transition-all flex flex-col items-center justify-center text-center gap-4 h-48
                ${activeSound === 'white' ? 'border-indigo-500 bg-indigo-50 shadow-md' : 'border-slate-200 bg-white hover:border-indigo-300'}
              `}
            >
               <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${activeSound === 'white' ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Wind className="w-6 h-6" />
               </div>
               <div>
                 <h3 className="font-bold text-slate-800">White Noise</h3>
                 <p className="text-xs text-slate-500 mt-1">Constant static to block out distractions.</p>
               </div>
            </div>

            <div 
              onClick={() => toggleSound('brown')}
              className={`cursor-pointer rounded-2xl p-6 border-2 transition-all flex flex-col items-center justify-center text-center gap-4 h-48
                ${activeSound === 'brown' ? 'border-amber-500 bg-amber-50 shadow-md' : 'border-slate-200 bg-white hover:border-amber-300'}
              `}
            >
               <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${activeSound === 'brown' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Coffee className="w-6 h-6" />
               </div>
               <div>
                 <h3 className="font-bold text-slate-800">Brown Noise</h3>
                 <p className="text-xs text-slate-500 mt-1">Deep, rumbling sound like heavy rain.</p>
               </div>
            </div>

            <div 
              onClick={() => toggleSound('binaural')}
              className={`cursor-pointer rounded-2xl p-6 border-2 transition-all flex flex-col items-center justify-center text-center gap-4 h-48
                ${activeSound === 'binaural' ? 'border-purple-500 bg-purple-50 shadow-md' : 'border-slate-200 bg-white hover:border-purple-300'}
              `}
            >
               <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${activeSound === 'binaural' ? 'bg-purple-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Volume2 className="w-6 h-6" />
               </div>
               <div>
                 <h3 className="font-bold text-slate-800">Binaural Beats</h3>
                 <p className="text-xs text-slate-500 mt-1">Theta waves for deep relaxation.</p>
               </div>
            </div>
        </div>
      )}

      {/* --- FIDGET MODE --- */}
      {activeTab === 'fidget' && (
         <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                   <Gamepad2 className="w-5 h-5 text-indigo-500" /> Virtual Bubble Wrap
                </h3>
                <div className="grid grid-cols-6 gap-3">
                   {bubbles.map((popped, i) => (
                      <button 
                        key={i}
                        onClick={() => popBubble(i)}
                        className={`aspect-square rounded-full transition-all duration-150 shadow-inner
                          ${popped ? 'bg-indigo-100 scale-90 shadow-none' : 'bg-indigo-500 hover:bg-indigo-400 shadow-indigo-700/50 hover:scale-105 active:scale-95'}
                        `}
                      />
                   ))}
                </div>
                <button onClick={() => setBubbles(bubbles.map(() => false))} className="mt-4 text-xs text-slate-400 hover:text-indigo-600 underline w-full text-center">
                   Reset Bubbles
                </button>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
                <h3 className="font-semibold text-slate-800 mb-6 flex items-center gap-2">
                   <Wind className="w-5 h-5 text-emerald-500" /> Box Breathing
                </h3>
                <div className="relative flex items-center justify-center h-48 w-full">
                    <div 
                        className={`
                            rounded-full flex items-center justify-center transition-all duration-[4000ms] ease-linear shadow-xl
                            ${breathPhase === 'inhale' ? 'w-48 h-48 bg-emerald-500 shadow-emerald-200' : ''}
                            ${breathPhase === 'hold1' ? 'w-48 h-48 bg-emerald-600 shadow-emerald-300 scale-105' : ''}
                            ${breathPhase === 'exhale' ? 'w-24 h-24 bg-emerald-400 shadow-emerald-100' : ''}
                            ${breathPhase === 'hold2' ? 'w-24 h-24 bg-emerald-300 shadow-emerald-100 scale-95' : ''}
                            ${breathPhase === 'idle' ? 'w-32 h-32 bg-emerald-100' : ''}
                        `}
                    >
                       <span className={`font-bold transition-colors ${breathPhase === 'idle' ? 'text-emerald-700' : 'text-white'}`}>
                          {breathText}
                       </span>
                    </div>
                </div>
                
                <button 
                    onClick={() => setBreathPhase(breathPhase === 'idle' ? 'inhale' : 'idle')}
                    className={`mt-8 px-6 py-2 rounded-full font-bold transition-all ${
                        breathPhase === 'idle' 
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                >
                    {breathPhase === 'idle' ? 'Start Exercise' : 'Stop Exercise'}
                </button>
                <p className="text-xs text-slate-400 mt-4 text-center">
                   Inhale (4s) • Hold (4s) • Exhale (4s) • Hold (4s)
                </p>
            </div>
         </div>
      )}

      {/* --- SKETCH MODE --- */}
      {activeTab === 'sketch' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-4 bg-slate-50">
            <input 
              type="color" 
              value={color} 
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border-none bg-transparent"
            />
            <div className="flex items-center gap-2">
               <span className="text-xs font-bold text-slate-500 uppercase">Size</span>
               <input 
                 type="range" 
                 min="1" 
                 max="20" 
                 value={lineWidth} 
                 onChange={(e) => setLineWidth(parseInt(e.target.value))}
                 className="w-24 accent-indigo-600"
               />
            </div>
            <div className="h-6 w-px bg-slate-300 mx-2" />
            <button onClick={() => {
                const canvas = canvasRef.current;
                const ctx = canvas?.getContext('2d');
                ctx?.clearRect(0, 0, canvas!.width, canvas!.height);
            }} className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Clear">
               <RotateCcw className="w-5 h-5" />
            </button>
            <button onClick={() => setColor('#ffffff')} className="p-2 text-slate-500 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors" title="Eraser">
               <Eraser className="w-5 h-5" />
            </button>
            <div className="flex-1" />
            <button onClick={saveSketch} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
               <Save className="w-4 h-4" /> Save
            </button>
          </div>
          <div className="relative w-full h-[500px] bg-white cursor-crosshair">
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              className="w-full h-full touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={() => setIsDrawing(false)}
              onMouseLeave={() => setIsDrawing(false)}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={() => setIsDrawing(false)}
            />
          </div>
        </div>
      )}

      {/* --- GALLERY MODE --- */}
      {activeTab === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
           {sketches.length === 0 && (
             <div className="col-span-full text-center py-12 text-slate-400">
               No sketches saved yet. Go draw something!
             </div>
           )}
           {sketches.map(s => (
             <div key={s.id} className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm group">
               <div className="aspect-video bg-slate-50 rounded-xl overflow-hidden mb-2 border border-slate-100 relative">
                 <img src={s.imageData} alt="Sketch" className="w-full h-full object-contain" />
                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <a href={s.imageData} download={`sketch-${s.date}.png`} className="p-2 bg-white rounded-full text-slate-800 hover:text-indigo-600">
                        <Download className="w-5 h-5" />
                    </a>
                 </div>
               </div>
               <div className="flex justify-between items-center px-2">
                 <span className="text-xs text-slate-400">{new Date(s.date).toLocaleDateString()}</span>
                 <button onClick={() => deleteSketch(s.id)} className="text-slate-300 hover:text-rose-500">
                   <Trash2 className="w-4 h-4" />
                 </button>
               </div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
};
