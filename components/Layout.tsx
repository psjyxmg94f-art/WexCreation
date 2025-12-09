
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckCircle, Dumbbell, DollarSign, BookOpen, Smile, Menu, X, Bot, Utensils, Calendar, Hourglass, Lock, Coffee, LogOut, User } from 'lucide-react';
import { useLife } from '../context/LifeContext';
import { useAuth } from '../context/AuthContext';

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string; onClick?: () => void }> = ({ to, icon, label, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
          : 'text-slate-500 hover:bg-slate-100 hover:text-indigo-600'
      }`
    }
  >
    {icon}
    <span className="font-medium">{label}</span>
  </NavLink>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { selectedDate, setSelectedDate } = useLife();
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-slate-900 leading-tight">WEX CREATIONS</h1>
                <h2 className="text-xs font-bold text-indigo-600 tracking-wider">LIFE OS</h2>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-2 px-4">Daily</div>
            <NavItem to="/" icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" onClick={() => setIsOpen(false)} />
            <NavItem to="/ai-coach" icon={<Bot className="w-5 h-5" />} label="AI Coach" onClick={() => setIsOpen(false)} />
            
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-4 px-4">Pillars</div>
            <NavItem to="/habits" icon={<CheckCircle className="w-5 h-5" />} label="Habits" onClick={() => setIsOpen(false)} />
            <NavItem to="/workouts" icon={<Dumbbell className="w-5 h-5" />} label="Fitness Lab" onClick={() => setIsOpen(false)} />
            <NavItem to="/nutrition" icon={<Utensils className="w-5 h-5" />} label="Nutrition" onClick={() => setIsOpen(false)} />
            <NavItem to="/finance" icon={<DollarSign className="w-5 h-5" />} label="Money" onClick={() => setIsOpen(false)} />
            <NavItem to="/study" icon={<BookOpen className="w-5 h-5" />} label="Study" onClick={() => setIsOpen(false)} />
            
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-4 px-4">Utilities</div>
            <NavItem to="/calendar" icon={<Calendar className="w-5 h-5" />} label="Calendar" onClick={() => setIsOpen(false)} />
            <NavItem to="/capsule" icon={<Hourglass className="w-5 h-5" />} label="Time Capsule" onClick={() => setIsOpen(false)} />
            <NavItem to="/sketch" icon={<Coffee className="w-5 h-5" />} label="Break Room" onClick={() => setIsOpen(false)} />
            <NavItem to="/locker" icon={<Lock className="w-5 h-5" />} label="Secrets Locker" onClick={() => setIsOpen(false)} />
          </nav>

          <div className="p-4 border-t border-slate-100">
             <div className="flex items-center gap-3 mb-4 px-2">
                 <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                    <User className="w-4 h-4 text-slate-500" />
                 </div>
                 <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                 </div>
             </div>
             <button 
               onClick={logout}
               className="w-full flex items-center gap-2 text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
             >
                <LogOut className="w-4 h-4" /> Logout
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header (Desktop & Mobile) */}
        <div className="bg-white border-b border-slate-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <button onClick={() => setIsOpen(true)} className="lg:hidden text-slate-600 p-1 rounded hover:bg-slate-100">
                    <Menu className="w-6 h-6" />
                </button>
                <span className="lg:hidden font-bold text-slate-800">WEX CREATIONS</span>
            </div>
            
            <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
                    <span className="text-xs font-bold text-slate-400 uppercase hidden sm:inline">Viewing Date:</span>
                    <input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="bg-transparent text-sm font-bold text-slate-800 focus:outline-none"
                    />
                 </div>
            </div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
