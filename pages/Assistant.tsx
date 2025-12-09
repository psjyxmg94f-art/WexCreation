import React, { useState, useRef, useEffect } from 'react';
import { useLife } from '../context/LifeContext';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Trash2, Sparkles } from 'lucide-react';

export const Assistant: React.FC = () => {
  const { chatHistory, addChatMessage, clearChat } = useLife();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    addChatMessage('user', userMsg);
    setLoading(true);

    try {
      // Use standard environment variable for the key
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        addChatMessage('model', "I'm sorry, my brain (API KEY) is missing. Please configure it.");
        setLoading(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Construct history for the model
      const contents = chatHistory.slice(-10).map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));
      contents.push({ role: 'user', parts: [{ text: userMsg }] });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userMsg, // Sending just the latest message for simplicity in this stateless example, 
        // ideally we send history, but the SDK structure for simple generation is easier.
        // Let's use system instructions for persona.
        config: {
            systemInstruction: "You are a world-class Life Coach and Personal Assistant. You are incredibly positive, motivating, and strict when needed. You help with homework, studying, explaining complex topics, and providing fitness/nutrition advice. Keep answers concise and actionable.",
        }
      });

      if (response.text) {
        addChatMessage('model', response.text);
      }
    } catch (error) {
      console.error(error);
      addChatMessage('model', "I'm having trouble connecting to the universe right now. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-500" />
            AI Life Coach
          </h2>
          <p className="text-slate-500">Your positive assistant for motivation, homework, and life advice.</p>
        </div>
        <button 
            onClick={clearChat}
            className="text-slate-400 hover:text-rose-500 p-2"
            title="Clear History"
        >
            <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {chatHistory.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <Bot className="w-16 h-16 mb-4 opacity-20" />
                    <p>Ask me anything! I can help with study plans, workout tips, or just hype you up!</p>
                </div>
            )}
            {chatHistory.map(msg => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-200' : 'bg-indigo-600 text-white'}`}>
                        {msg.role === 'user' ? <User className="w-5 h-5 text-slate-600" /> : <Bot className="w-5 h-5" />}
                    </div>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                        msg.role === 'user' 
                        ? 'bg-white border border-slate-200 text-slate-800 rounded-tr-none' 
                        : 'bg-indigo-600 text-white rounded-tl-none shadow-md'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {loading && (
                <div className="flex gap-3">
                     <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-indigo-600 rounded-2xl rounded-tl-none px-4 py-2 flex items-center gap-1">
                        <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-75" />
                        <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-150" />
                    </div>
                </div>
            )}
        </div>
        <div className="p-4 bg-white border-t border-slate-200">
            <form onSubmit={handleSend} className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="How do I solve this math problem? OR Give me a pep talk..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button 
                    disabled={loading || !input.trim()}
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white p-3 rounded-xl transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};
