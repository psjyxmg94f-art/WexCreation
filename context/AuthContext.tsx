
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<boolean>;
  register: (email: string, pass: string, name: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Check for existing session on load
  useEffect(() => {
    const session = localStorage.getItem('life-os-session');
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    // Simulating API call
    await new Promise(r => setTimeout(r, 500));
    
    const usersStr = localStorage.getItem('life-os-users-db');
    const users = usersStr ? JSON.parse(usersStr) : {};
    
    const storedUser = users[email];
    
    if (storedUser && storedUser.password === pass) {
      const userObj = { id: storedUser.id, email: storedUser.email, name: storedUser.name };
      setUser(userObj);
      localStorage.setItem('life-os-session', JSON.stringify(userObj));
      return true;
    }
    return false;
  };

  const register = async (email: string, pass: string, name: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 500));

    const usersStr = localStorage.getItem('life-os-users-db');
    const users = usersStr ? JSON.parse(usersStr) : {};

    if (users[email]) {
      return false; // User exists
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password: pass, // In a real app, never store plain text passwords!
      name
    };

    users[email] = newUser;
    localStorage.setItem('life-os-users-db', JSON.stringify(users));
    
    // Auto login
    const userObj = { id: newUser.id, email: newUser.email, name: newUser.name };
    setUser(userObj);
    localStorage.setItem('life-os-session', JSON.stringify(userObj));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('life-os-session');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
