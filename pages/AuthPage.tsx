
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, CheckCircle, Lock, ArrowRight, UserPlus, LogIn } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      let success = false;
      if (isLogin) {
        success = await login(email, password);
      } else {
        success = await register(email, password, name);
      }

      if (!success) {
        setError(isLogin ? "Invalid email or password." : "User already exists.");
      }
    } catch (e) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Side: Branding */}
        <div className="bg-indigo-600 p-12 text-white flex flex-col justify-between md:w-1/2 relative overflow-hidden">
           <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                 <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <LayoutDashboard className="w-6 h-6 text-white" />
                 </div>
                 <h1 className="text-xl font-bold tracking-tight">WEX CREATIONS</h1>
              </div>
              <h2 className="text-4xl font-bold mb-4">Master Your Daily Flow.</h2>
              <p className="text-indigo-200 text-lg">Track habits, fitness, finance, and goals in one unified dashboard.</p>
           </div>
           
           <div className="relative z-10 space-y-4 mt-12">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-emerald-300" />
                 </div>
                 <span>Local-First Security</span>
              </div>
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-blue-300" />
                 </div>
                 <span>Encrypted Vault</span>
              </div>
           </div>

           {/* Decorative Circles */}
           <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full opacity-50" />
           <div className="absolute top-12 -right-12 w-32 h-32 bg-indigo-400 rounded-full opacity-20" />
        </div>

        {/* Right Side: Form */}
        <div className="p-12 md:w-1/2 flex flex-col justify-center">
           <div className="mb-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">{isLogin ? 'Welcome Back' : 'Create Account'}</h3>
              <p className="text-slate-500">
                {isLogin ? 'Enter your credentials to access your dashboard.' : 'Start your journey to self-mastery today.'}
              </p>
           </div>

           <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                   <input 
                      type="text" 
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="John Doe"
                      required
                   />
                </div>
              )}
              
              <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email or Phone</label>
                 <input 
                    type="text" 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="john@example.com"
                    required
                 />
              </div>

              <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                 <input 
                    type="password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="••••••••"
                    required
                 />
              </div>

              {!isLogin && (
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Confirm Password</label>
                    <input 
                       type="password" 
                       value={confirmPassword}
                       onChange={e => setConfirmPassword(e.target.value)}
                       className={`w-full bg-slate-50 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${password && confirmPassword && password !== confirmPassword ? 'border-rose-300 bg-rose-50' : 'border-slate-200'}`}
                       placeholder="••••••••"
                       required
                    />
                 </div>
              )}

              {error && <p className="text-rose-500 text-sm font-medium">{error}</p>}

              <button 
                disabled={loading}
                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Processing...' : (isLogin ? <>Login <ArrowRight className="w-5 h-5"/></> : <>Create Account <UserPlus className="w-5 h-5"/></>)}
              </button>
           </form>

           <div className="mt-6 text-center">
              <button 
                 onClick={() => { setIsLogin(!isLogin); setError(''); }}
                 className="text-slate-500 hover:text-indigo-600 font-medium text-sm transition-colors"
              >
                 {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
