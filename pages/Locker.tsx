
import React, { useState, useEffect } from 'react';
import { useLife } from '../context/LifeContext';
import { Lock, Unlock, Key, Eye, EyeOff, Plus, Trash2, Copy, ShieldCheck, Check } from 'lucide-react';
import { LockerItem } from '../types';

// Simple crypto utilities using Web Crypto API
async function deriveKey(password: string, salt: Uint8Array) {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptData(data: string, password: string) {
  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  
  const encrypted = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    key,
    enc.encode(data)
  );

  // Combine salt + iv + encrypted data for storage
  // Format: hex(salt):hex(iv):hex(encrypted)
  // Fix: Accept both ArrayBuffer and Uint8Array
  const toHex = (buf: ArrayBuffer | Uint8Array) => 
    Array.from(new Uint8Array(buf as any)).map(b => b.toString(16).padStart(2, '0')).join('');
  
  return `${toHex(salt)}:${toHex(iv)}:${toHex(encrypted)}`;
}

async function decryptData(cipherText: string, password: string) {
  try {
      const [saltHex, ivHex, dataHex] = cipherText.split(':');
      if (!saltHex || !ivHex || !dataHex) throw new Error("Invalid format");
      
      const fromHex = (hex: string) => new Uint8Array(hex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
      
      const salt = fromHex(saltHex);
      const iv = fromHex(ivHex);
      const data = fromHex(dataHex);
      
      const key = await deriveKey(password, salt);
      const decrypted = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv },
        key,
        data
      );
      
      return new TextDecoder().decode(decrypted);
  } catch (e) {
      return null;
  }
}

async function hashPin(pin: string) {
  const enc = new TextEncoder();
  const hash = await crypto.subtle.digest('SHA-256', enc.encode(pin));
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export const Locker: React.FC = () => {
  const { lockerItems, addLockerItem, deleteLockerItem, lockerPinHash, setLockerPinHash } = useLife();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [sessionPin, setSessionPin] = useState('');
  
  // Setup State
  const [setupStep, setSetupStep] = useState<'enter' | 'confirm'>('enter');
  const [setupPin1, setSetupPin1] = useState('');
  const [setupPin2, setSetupPin2] = useState('');

  // Unlock State
  const [unlockInput, setUnlockInput] = useState('');
  const [unlockError, setUnlockError] = useState(false);

  // New Item Form
  const [newItemType, setNewItemType] = useState<LockerItem['type']>('password');
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemUser, setNewItemUser] = useState('');
  const [newItemSecret, setNewItemSecret] = useState('');

  // UI State
  const [visibleSecrets, setVisibleSecrets] = useState<Record<string, string>>({});

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (setupPin1 !== setupPin2) {
      alert("PINs do not match!");
      return;
    }
    const hash = await hashPin(setupPin1);
    setLockerPinHash(hash);
    setSessionPin(setupPin1); // Auto unlock after setup
    setIsUnlocked(true);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockInput) return;
    
    const hash = await hashPin(unlockInput);
    if (hash === lockerPinHash) {
       setSessionPin(unlockInput);
       setIsUnlocked(true);
       setUnlockError(false);
    } else {
       setUnlockError(true);
       setUnlockInput('');
       setTimeout(() => setUnlockError(false), 2000);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle || !newItemSecret) return;
    
    const encrypted = await encryptData(newItemSecret, sessionPin);
    
    addLockerItem({
      title: newItemTitle,
      username: newItemUser,
      type: newItemType,
      encryptedData: encrypted,
      iv: 'embedded',
    });
    
    setNewItemTitle('');
    setNewItemUser('');
    setNewItemSecret('');
  };

  const toggleReveal = async (item: LockerItem) => {
    if (visibleSecrets[item.id]) {
        const newVisible = { ...visibleSecrets };
        delete newVisible[item.id];
        setVisibleSecrets(newVisible);
    } else {
        const secret = await decryptData(item.encryptedData, sessionPin);
        if (secret) {
            setVisibleSecrets({ ...visibleSecrets, [item.id]: secret });
        } else {
            alert("Decryption failed. Data corruption or wrong pin context.");
        }
    }
  };

  // --- VIEW: Setup Mode (First time) ---
  if (!lockerPinHash) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center space-y-8">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto">
          <ShieldCheck className="w-10 h-10 text-indigo-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Create Secure PIN</h2>
          <p className="text-slate-500">Set a master code to protect your secrets.</p>
        </div>
        <form onSubmit={handleSetup} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-4 text-left">
           <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Enter PIN</label>
              <input 
                type="password" 
                value={setupPin1}
                onChange={e => setSetupPin1(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-center text-lg font-bold tracking-widest focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="••••"
                maxLength={6}
                required
              />
           </div>
           <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Confirm PIN</label>
              <input 
                type="password" 
                value={setupPin2}
                onChange={e => setSetupPin2(e.target.value)}
                className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-center text-lg font-bold tracking-widest focus:ring-2 focus:ring-indigo-500 outline-none ${setupPin1 && setupPin2 && setupPin1 !== setupPin2 ? 'border-rose-300 bg-rose-50' : 'border-slate-200'}`}
                placeholder="••••"
                maxLength={6}
                required
              />
           </div>
           <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
             <Check className="w-5 h-5" /> Set Master PIN
           </button>
        </form>
      </div>
    );
  }

  // --- VIEW: Locked Mode ---
  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center space-y-8">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
          <Lock className="w-10 h-10 text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Locker is Locked</h2>
          <p className="text-slate-500">Enter your PIN to decrypt your vault.</p>
        </div>
        <form onSubmit={handleUnlock} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-4">
           <input 
             type="password" 
             value={unlockInput}
             onChange={e => setUnlockInput(e.target.value)}
             className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-center text-lg font-bold tracking-widest focus:ring-2 focus:ring-indigo-500 outline-none ${unlockError ? 'border-rose-500 bg-rose-50 animate-pulse' : 'border-slate-200'}`}
             placeholder="••••"
             autoFocus
           />
           {unlockError && <p className="text-xs text-rose-500 font-bold">Incorrect PIN</p>}
           <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2">
             <Unlock className="w-5 h-5" /> Unlock
           </button>
        </form>
      </div>
    );
  }

  // --- VIEW: Unlocked Vault ---
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
               <ShieldCheck className="w-6 h-6 text-emerald-500" /> Secure Locker
            </h2>
            <p className="text-slate-500">AES-256 Encrypted Storage</p>
         </div>
         <button onClick={() => { setIsUnlocked(false); setSessionPin(''); }} className="text-sm text-slate-500 hover:text-rose-500 flex items-center gap-1">
            <Lock className="w-4 h-4" /> Lock Vault
         </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
         {/* Add Item */}
         <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <h3 className="font-semibold text-slate-800 mb-4">Add Secret</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
               <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
                  <div className="flex gap-2 mt-1">
                     <button type="button" onClick={() => setNewItemType('password')} className={`flex-1 py-1 text-xs rounded border ${newItemType === 'password' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-200'}`}>Login</button>
                     <button type="button" onClick={() => setNewItemType('code')} className={`flex-1 py-1 text-xs rounded border ${newItemType === 'code' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-200'}`}>Code</button>
                     <button type="button" onClick={() => setNewItemType('note')} className={`flex-1 py-1 text-xs rounded border ${newItemType === 'note' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-200'}`}>Note</button>
                  </div>
               </div>
               <input 
                 value={newItemTitle} 
                 onChange={e => setNewItemTitle(e.target.value)}
                 className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                 placeholder="Title (e.g. Netflix)"
               />
               {newItemType === 'password' && (
                 <input 
                   value={newItemUser} 
                   onChange={e => setNewItemUser(e.target.value)}
                   className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
                   placeholder="Username / Email"
                 />
               )}
               <textarea 
                 value={newItemSecret} 
                 onChange={e => setNewItemSecret(e.target.value)}
                 className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm h-20 resize-none"
                 placeholder="Secret / Password..."
               />
               <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2">
                 <Plus className="w-4 h-4" /> Encrypt & Save
               </button>
            </form>
         </div>

         {/* List */}
         <div className="md:col-span-2 space-y-4">
            {lockerItems.length === 0 && (
               <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-slate-200 border-dashed">
                  Vault is empty.
               </div>
            )}
            {lockerItems.map(item => (
               <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                           {item.type === 'password' ? <Key className="w-5 h-5 text-indigo-500" /> : <Lock className="w-5 h-5 text-emerald-500" />}
                        </div>
                        <div>
                           <h4 className="font-bold text-slate-800">{item.title}</h4>
                           {item.username && <p className="text-xs text-slate-500">{item.username}</p>}
                        </div>
                     </div>
                     <button onClick={() => deleteLockerItem(item.id)} className="text-slate-300 hover:text-rose-500">
                        <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
                  
                  <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between gap-3 font-mono text-sm border border-slate-200">
                     <span className={`break-all ${visibleSecrets[item.id] ? 'text-slate-800' : 'text-slate-400 tracking-widest blur-sm select-none'}`}>
                        {visibleSecrets[item.id] || "••••••••••••••••"}
                     </span>
                     <div className="flex gap-2">
                        <button onClick={() => toggleReveal(item)} className="text-slate-400 hover:text-indigo-600">
                           {visibleSecrets[item.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        {visibleSecrets[item.id] && (
                           <button onClick={() => navigator.clipboard.writeText(visibleSecrets[item.id])} className="text-slate-400 hover:text-emerald-600">
                              <Copy className="w-4 h-4" />
                           </button>
                        )}
                     </div>
                  </div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};
