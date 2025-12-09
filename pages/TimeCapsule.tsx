import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { Lock, Unlock, Clock, Send } from 'lucide-react';
import { format, isAfter, parseISO } from 'date-fns';

export const TimeCapsulePage: React.FC = () => {
  const { timeCapsules, addTimeCapsule } = useLife();
  const [content, setContent] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [pin, setPin] = useState('');
  const [recipient, setRecipient] = useState<'future-self' | 'past-self'>('future-self');
  
  // Unlock logic state
  const [unlockingId, setUnlockingId] = useState<string | null>(null);
  const [enteredPin, setEnteredPin] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content || !unlockDate) return;
    addTimeCapsule({
        title: `Letter to my ${recipient === 'future-self' ? 'Future' : 'Past'} Self`,
        content,
        unlockDate,
        recipient,
        pinCode: pin || undefined
    });
    setContent('');
    setUnlockDate('');
    setPin('');
  };

  const verifyPin = (capsuleId: string, actualPin?: string) => {
      if (!actualPin || enteredPin === actualPin) {
         // In a real app, we'd update state to mark 'unlocked'. 
         // For V1 local, we just visually reveal it.
         alert("Unlocked!\n\n" + timeCapsules.find(t => t.id === capsuleId)?.content);
         setUnlockingId(null);
         setEnteredPin('');
      } else {
          alert("Incorrect PIN");
      }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Time Capsule</h2>
        <p className="text-slate-500">Send messages through time. Lock them until you are ready.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <Send className="w-5 h-5 text-indigo-600" /> Write Letter
              </h3>
              <form onSubmit={handleCreate} className="space-y-4">
                  <div className="flex gap-2">
                       <button type="button" onClick={() => setRecipient('future-self')} className={`flex-1 py-2 text-sm rounded-lg border ${recipient === 'future-self' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-200'}`}>To Future Self</button>
                       <button type="button" onClick={() => setRecipient('past-self')} className={`flex-1 py-2 text-sm rounded-lg border ${recipient === 'past-self' ? 'bg-amber-50 border-amber-200 text-amber-700' : 'border-slate-200'}`}>To Past Self</button>
                  </div>
                  <div>
                      <label className="text-xs font-bold text-slate-500 uppercase">Message</label>
                      <textarea 
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        className="w-full h-40 bg-slate-50 border border-slate-200 rounded-lg p-3 resize-none focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        placeholder="Dear Future Me, I hope you achieved..."
                      />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="text-xs font-bold text-slate-500 uppercase">Unlock Date</label>
                          <input type="date" value={unlockDate} onChange={e => setUnlockDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" />
                      </div>
                      <div>
                          <label className="text-xs font-bold text-slate-500 uppercase">PIN (Optional)</label>
                          <input type="password" value={pin} onChange={e => setPin(e.target.value)} maxLength={4} placeholder="1234" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" />
                      </div>
                  </div>
                  <button className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold">Seal Capsule</button>
              </form>
          </div>

          <div className="space-y-4">
              <h3 className="font-semibold text-slate-800">Vault</h3>
              {timeCapsules.length === 0 && <p className="text-slate-400">The vault is empty.</p>}
              {timeCapsules.map(capsule => {
                  const isTimeLocked = isAfter(parseISO(capsule.unlockDate), new Date());
                  
                  return (
                      <div key={capsule.id} className="bg-white p-5 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                              <div>
                                  <h4 className="font-bold text-slate-800">{capsule.title}</h4>
                                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                                      <Clock className="w-3 h-3" />
                                      Opens: {capsule.unlockDate}
                                  </div>
                              </div>
                              {isTimeLocked ? <Lock className="w-5 h-5 text-rose-500" /> : <Unlock className="w-5 h-5 text-emerald-500" />}
                          </div>

                          {isTimeLocked ? (
                              <div className="mt-4 p-3 bg-slate-50 rounded-lg flex flex-col gap-2">
                                  <p className="text-xs text-slate-500 text-center italic">This letter is locked until {capsule.unlockDate}</p>
                                  {capsule.pinCode && (
                                      <div className="flex gap-2">
                                          <input 
                                            type="password" 
                                            placeholder="PIN" 
                                            className="w-20 px-2 py-1 text-sm border rounded"
                                            value={unlockingId === capsule.id ? enteredPin : ''}
                                            onChange={e => {
                                                setUnlockingId(capsule.id);
                                                setEnteredPin(e.target.value);
                                            }}
                                          />
                                          <button 
                                            onClick={() => verifyPin(capsule.id, capsule.pinCode)}
                                            className="px-3 py-1 bg-slate-200 text-xs font-bold rounded hover:bg-slate-300"
                                          >
                                              Unlock Early
                                          </button>
                                      </div>
                                  )}
                              </div>
                          ) : (
                              <div className="mt-4 p-3 bg-emerald-50 text-emerald-900 rounded-lg text-sm whitespace-pre-wrap">
                                  {capsule.content}
                              </div>
                          )}
                      </div>
                  );
              })}
          </div>
      </div>
    </div>
  );
};
