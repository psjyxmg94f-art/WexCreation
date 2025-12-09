
import React, { useState } from 'react';
import { useLife } from '../context/LifeContext';
import { Plus, Trash2, Utensils, Zap, Sparkles, Scale, ChefHat, Clock, Flame } from 'lucide-react';
import { format } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { GoogleGenAI } from '@google/genai';

export const Nutrition: React.FC = () => {
  const { meals, addMeal, deleteMeal } = useLife();
  const [activeTab, setActiveTab] = useState<'log' | 'chef'>('log');

  // Log State
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState('g');
  const [cals, setCals] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Chef State
  const [chefPrompt, setChefPrompt] = useState('');
  const [loadingChef, setLoadingChef] = useState(false);
  const [recipe, setRecipe] = useState<any>(null);

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaysMeals = meals.filter(m => m.date === todayStr);

  const totals = todaysMeals.reduce((acc, m) => ({
    calories: acc.calories + m.calories,
    protein: acc.protein + m.protein,
    carbs: acc.carbs + m.carbs,
    fats: acc.fats + m.fats
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !cals) return;
    addMeal({
      date: todayStr,
      name,
      amount: amount ? parseFloat(amount) : undefined,
      unit: amount ? unit : undefined,
      calories: parseInt(cals) || 0,
      protein: parseInt(protein) || 0,
      carbs: parseInt(carbs) || 0,
      fats: parseInt(fats) || 0
    });
    setName('');
    setAmount('');
    setCals('');
    setProtein('');
    setCarbs('');
    setFats('');
  };

  const handleAutoFill = async () => {
    if (!name) return;
    setLoadingAi(true);
    try {
      const apiKey = process.env.API_KEY || '';
      const ai = new GoogleGenAI({ apiKey });
      
      const quantityStr = amount ? `${amount} ${unit}` : '1 serving';
      const prompt = `Estimate nutrition for: "${quantityStr} of ${name}". 
      Return ONLY a JSON object with these keys: calories (number), protein (number), carbs (number), fats (number). 
      Example: {"calories": 200, "protein": 20, "carbs": 10, "fats": 5}`;
      
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      
      if (result.text) {
        const data = JSON.parse(result.text);
        setCals(data.calories?.toString() || '');
        setProtein(data.protein?.toString() || '');
        setCarbs(data.carbs?.toString() || '');
        setFats(data.fats?.toString() || '');
      }
    } catch (e) {
      alert("Could not auto-detect. Please check your API Key or enter manually.");
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleGenerateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chefPrompt) return;
    setLoadingChef(true);
    setRecipe(null);
    try {
        const apiKey = process.env.API_KEY || '';
        const ai = new GoogleGenAI({ apiKey });
        
        const prompt = `Create a healthy, delicious recipe for: "${chefPrompt}". 
        Return ONLY a JSON object with this structure:
        {
          "title": "Recipe Name",
          "prepTime": "10 mins",
          "cookTime": "20 mins",
          "calories": 500,
          "protein": 30,
          "carbs": 40,
          "fats": 15,
          "ingredients": ["1 cup flour", "2 eggs"],
          "instructions": ["Mix ingredients", "Bake at 350F"]
        }`;

        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });

        if (result.text) {
            setRecipe(JSON.parse(result.text));
        }
    } catch (error) {
        console.error(error);
        alert("Chef is offline. Check API key.");
    } finally {
        setLoadingChef(false);
    }
  };

  const chartData = [
    { name: 'Protein', value: totals.protein * 4, color: '#3b82f6' },
    { name: 'Carbs', value: totals.carbs * 4, color: '#10b981' },
    { name: 'Fats', value: totals.fats * 9, color: '#f43f5e' },
  ];

  const hasData = chartData.some(d => d.value > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Utensils className="w-6 h-6 text-indigo-600" /> Nutrition & Kitchen
         </h2>
         <div className="flex bg-white rounded-lg p-1 border border-slate-200">
            <button onClick={() => setActiveTab('log')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'log' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>Daily Log</button>
            <button onClick={() => setActiveTab('chef')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'chef' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}>AI Chef</button>
         </div>
      </div>

      {activeTab === 'log' && (
        <div className="grid md:grid-cols-3 gap-6">
            {/* Stats Card */}
            <div className="md:col-span-1 space-y-4">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500" /> Daily Macros
                    </h3>
                    <div className="h-48 relative">
                        {hasData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie 
                                        data={chartData} 
                                        innerRadius={40} 
                                        outerRadius={60} 
                                        paddingAngle={5} 
                                        dataKey="value"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-xs text-slate-400">No data</div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                            <span className="text-2xl font-bold text-slate-800">{totals.calories}</span>
                            <span className="text-xs text-slate-500">kcal</span>
                        </div>
                    </div>
                    <div className="space-y-2 mt-4">
                        <div className="flex justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-600"><div className="w-2 h-2 rounded-full bg-blue-500"/> Protein</span>
                            <span className="font-bold">{totals.protein}g</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-600"><div className="w-2 h-2 rounded-full bg-emerald-500"/> Carbs</span>
                            <span className="font-bold">{totals.carbs}g</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-600"><div className="w-2 h-2 rounded-full bg-rose-500"/> Fats</span>
                            <span className="font-bold">{totals.fats}g</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Input & List */}
            <div className="md:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <form onSubmit={handleAdd} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Food Name</label>
                                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Chicken Breast" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            
                            <div className="col-span-2 grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Amount</label>
                                    <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 100" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Unit</label>
                                    <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm h-[38px]">
                                        <option value="g">grams (g)</option>
                                        <option value="oz">ounces (oz)</option>
                                        <option value="lb">pounds (lbs)</option>
                                        <option value="cup">cup</option>
                                        <option value="tbsp">tbsp</option>
                                        <option value="slice">slice</option>
                                        <option value="piece">piece</option>
                                        <option value="serving">serving</option>
                                    </select>
                                </div>
                            </div>

                            <div className="col-span-2">
                                <button 
                                    type="button" 
                                    onClick={handleAutoFill}
                                    disabled={loadingAi || !name}
                                    className="w-full bg-indigo-100 text-indigo-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {loadingAi ? <div className="animate-spin w-4 h-4 border-2 border-indigo-700 border-t-transparent rounded-full" /> : <Sparkles className="w-4 h-4" />}
                                    <span>Auto-Fill with AI {amount ? `(for ${amount}${unit})` : ''}</span>
                                </button>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Calories</label>
                                <input type="number" value={cals} onChange={e => setCals(e.target.value)} placeholder="0" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-3 gap-2 col-span-2 sm:col-span-1">
                                <div>
                                    <label className="text-xs font-bold text-blue-500 uppercase">Pro (g)</label>
                                    <input type="number" value={protein} onChange={e => setProtein(e.target.value)} placeholder="0" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-emerald-500 uppercase">Carb (g)</label>
                                    <input type="number" value={carbs} onChange={e => setCarbs(e.target.value)} placeholder="0" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-rose-500 uppercase">Fat (g)</label>
                                    <input type="number" value={fats} onChange={e => setFats(e.target.value)} placeholder="0" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-sm" />
                                </div>
                            </div>
                        </div>
                        <button className="w-full bg-slate-900 text-white py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                            <Plus className="w-4 h-4" /> Add Food
                        </button>
                    </form>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-4 bg-slate-50 border-b border-slate-200">
                        <h3 className="font-semibold text-slate-800">Today's Meals</h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {todaysMeals.length === 0 && <p className="p-4 text-center text-slate-400 text-sm">No meals logged today.</p>}
                        {todaysMeals.map(meal => (
                            <div key={meal.id} className="p-4 flex justify-between items-center group">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium text-slate-800">{meal.name}</p>
                                        {meal.amount && (
                                            <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                                <Scale className="w-3 h-3" /> {meal.amount}{meal.unit}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {meal.calories} kcal • P: {meal.protein}g C: {meal.carbs}g F: {meal.fats}g
                                    </p>
                                </div>
                                <button onClick={() => deleteMeal(meal.id)} className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      )}

      {activeTab === 'chef' && (
         <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-3 bg-indigo-600 rounded-2xl p-8 text-white flex flex-col items-center text-center shadow-lg shadow-indigo-200">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                   <ChefHat className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-2">What's Cooking?</h2>
                <p className="text-indigo-100 max-w-lg mb-6">Enter a meal name, and I'll generate a complete recipe with ingredients, instructions, and macros.</p>
                <form onSubmit={handleGenerateRecipe} className="w-full max-w-xl relative">
                   <input 
                      type="text" 
                      value={chefPrompt}
                      onChange={e => setChefPrompt(e.target.value)}
                      placeholder="e.g. Spicy Chicken Alfredo or High Protein Pancakes..."
                      className="w-full bg-white text-slate-900 rounded-full py-4 pl-6 pr-14 shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-400 placeholder:text-slate-400 font-medium"
                   />
                   <button 
                     disabled={loadingChef || !chefPrompt}
                     className="absolute right-2 top-2 p-2 bg-indigo-500 rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50"
                   >
                     {loadingChef ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Sparkles className="w-6 h-6 text-white" />}
                   </button>
                </form>
            </div>

            {recipe && (
               <div className="md:col-span-3 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xl">
                      <div className="bg-slate-50 p-6 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4">
                          <div>
                             <h3 className="text-2xl font-bold text-slate-900">{recipe.title}</h3>
                             <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> Prep: {recipe.prepTime}</span>
                                <span className="flex items-center gap-1"><Flame className="w-4 h-4"/> Cook: {recipe.cookTime}</span>
                             </div>
                          </div>
                          <div className="flex gap-4">
                             <div className="text-center px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <span className="block text-xl font-bold text-slate-800">{recipe.calories}</span>
                                <span className="text-xs text-slate-400 uppercase font-bold">Kcal</span>
                             </div>
                             <div className="text-center px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <span className="block text-xl font-bold text-blue-600">{recipe.protein}g</span>
                                <span className="text-xs text-slate-400 uppercase font-bold">Pro</span>
                             </div>
                             <div className="text-center px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <span className="block text-xl font-bold text-emerald-600">{recipe.carbs}g</span>
                                <span className="text-xs text-slate-400 uppercase font-bold">Carb</span>
                             </div>
                             <div className="text-center px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <span className="block text-xl font-bold text-rose-600">{recipe.fats}g</span>
                                <span className="text-xs text-slate-400 uppercase font-bold">Fat</span>
                             </div>
                          </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2">
                          <div className="p-8 border-r border-slate-100">
                             <h4 className="font-bold text-slate-800 mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
                                <Scale className="w-4 h-4 text-indigo-500" /> Ingredients
                             </h4>
                             <ul className="space-y-3">
                                {recipe.ingredients.map((ing: string, i: number) => (
                                   <li key={i} className="flex items-start gap-3 text-slate-700">
                                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 flex-shrink-0" />
                                      {ing}
                                   </li>
                                ))}
                             </ul>
                          </div>
                          <div className="p-8 bg-indigo-50/30">
                             <h4 className="font-bold text-slate-800 mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
                                <ChefHat className="w-4 h-4 text-indigo-500" /> Instructions
                             </h4>
                             <ol className="space-y-4">
                                {recipe.instructions.map((step: string, i: number) => (
                                   <li key={i} className="flex gap-4">
                                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 font-bold text-xs flex items-center justify-center">
                                         {i + 1}
                                      </span>
                                      <p className="text-slate-700 text-sm leading-relaxed">{step}</p>
                                   </li>
                                ))}
                             </ol>
                          </div>
                      </div>
                  </div>
               </div>
            )}
         </div>
      )}
    </div>
  );
};
