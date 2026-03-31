import React, { useState, useEffect } from 'react';
import { Apple, PlusCircle, CheckCircle, Search, Droplet, Zap, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function NutritionTracker() {
  const [data, setData] = useState({ logs: [], totals: {}, deficiencies: [], suggestions: [], requirements: {} });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState({});
  const { t } = useLanguage();

  const fetchNutrition = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/nutrition');
      const json = await res.json();
      setData(json);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => {
    fetchNutrition();
  }, []);

  const searchFood = async (q) => {
    setQuery(q);
    if(q.length < 2) return setSearchResults({});
    try {
      const res = await fetch(`http://localhost:5000/api/nutrition/search?q=${q}`);
      setSearchResults(await res.json());
    } catch(e) {}
  };

  const addFood = async (food_item) => {
    try {
      await fetch('http://localhost:5000/api/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ food_item, meal_type: 'snack' })
      });
      setQuery('');
      setSearchResults({});
      fetchNutrition(); // Refresh
    } catch (e) {}
  };

  if (loading) return <div>Loading...</div>;

  const nutrients = [
    { key: 'calories', label: 'Calories', icon: <Zap size={20} />, max: data.requirements.calories, color: 'var(--warning)' },
    { key: 'iron_mg', label: 'Iron (mg)', icon: <Droplet size={20} />, max: data.requirements.iron_mg, color: 'var(--danger)' },
    { key: 'calcium_mg', label: 'Calcium (mg)', icon: <CheckCircle size={20} />, max: data.requirements.calcium_mg, color: 'var(--primary)' },
    { key: 'protein_g', label: 'Protein (g)', icon: <Apple size={20} />, max: data.requirements.protein_g, color: 'var(--success)' },
  ];

  return (
    <div className="animate-fade-in p-2">
      <div className="page-header">
        <h1 className="page-title">{t('Nutrition')}</h1>
        <p className="page-subtitle">Track your daily food & supplements</p>
      </div>

      <div className="card mb-8 shadow-md">
        <div className="flex gap-2 items-center mb-2 input-group relative">
           <Search size={24} className="text-light absolute left-4 top-4" />
           <input 
             type="text" 
             placeholder="Search food (e.g. spinach, iron tablet)" 
             value={query}
             onChange={(e) => searchFood(e.target.value)}
             className="pl-12"
           />
        </div>
        
        {Object.keys(searchResults).length > 0 && (
          <div className="p-2 border rounded max-h-40 overflow-auto bg-white shadow-lg mt-2 absolute z-20 w-full" style={{ maxWidth: 'calc(100% - 2rem)', borderRadius: '16px'}}>
            {Object.keys(searchResults).map(item => (
              <button 
                key={item} 
                className="w-full text-left p-3 hover:bg-secondary rounded-xl capitalize font-bold text-dark border-none bg-transparent cursor-pointer"
                onClick={() => addFood(item)}
              >
                + Add {item}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 mb-8" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {nutrients.map(n => {
           const val = data.totals[n.key] || 0;
           const pct = Math.min((val / n.max) * 100, 100);
           return (
             <div key={n.key} className="card p-4 flex-col items-center flex text-center border-t-4" style={{borderTopColor: n.color}}>
               <div className="flex items-center gap-2 text-lg font-bold mb-3 text-dark">
                 {n.icon} {n.label}
               </div>
               
               <div className="w-full bg-border h-3 rounded-full overflow-hidden mb-2">
                 <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: n.color }}></div>
               </div>
               
               <div className="text-sm font-bold text-light">
                 {val.toFixed(0)} <span className="opacity-70">/ {n.max}</span>
               </div>
             </div>
           );
        })}
      </div>

      {data.suggestions?.length > 0 && (
        <div className="card mb-8 bg-warning bg-opacity-10 border-warning border-l-8">
           <h3 className="font-bold text-lg mb-3 text-warning flex gap-2 items-center">
             <AlertTriangle size={24} /> Dietary Suggestions
           </h3>
           <ul className="text-md pl-6 text-dark font-medium" style={{ listStyleType: 'disc' }}>
             {data.suggestions.map((s, i) => <li key={i} className="mb-2">{s}</li>)}
           </ul>
        </div>
      )}

      <div>
        <h3 className="font-bold text-xl mb-4 text-dark">Today's Log</h3>
        {data.logs.length === 0 ? (
          <div className="card text-center p-8 bg-secondary border-dashed border-2 border-primary-light">
            <p className="text-lg text-primary opacity-80 font-medium">No entries today. Start tracking!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
          {data.logs.map((log, i) => (
            <div key={log.id} className="card p-4 flex justify-between items-center shadow-sm">
              <span className="capitalize font-bold text-lg text-dark">{log.food_item}</span>
              <span className="text-sm font-bold text-primary bg-secondary px-3 py-1 rounded-full">{log.calories} kcal</span>
            </div>
          ))}
          </div>
        )}
      </div>
    </div>
  );
}
