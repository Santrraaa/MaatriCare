import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: '', due_date: '', due_time: '', reminder_type: 'medication' });

  const fetchReminders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/reminders');
      setReminders(await res.json());
    } catch(e) {}
  };

  useEffect(() => { fetchReminders(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if(!form.title) return;
    try {
      await fetch('http://localhost:5000/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      setShowNew(false);
      setForm({ title: '', due_date: '', due_time: '', reminder_type: 'medication' });
      fetchReminders();
    } catch (err) {}
  };

  const toggleComplete = async (id, currentStatus) => {
    if(currentStatus) return; // Already completed
    try {
      await fetch(`http://localhost:5000/api/reminders/${id}/complete`, { method: 'PUT' });
      fetchReminders();
    } catch(e) {}
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/reminders/${id}`, { method: 'DELETE' });
      fetchReminders();
    } catch(e) {}
  };

  return (
    <div className="animate-fade-in">
       <div className="page-header flex justify-between items-center">
         <div>
           <h1 className="page-title">Reminders</h1>
           <p className="page-subtitle">Meds & Appointments</p>
         </div>
         <button className="btn btn-primary rounded-full p-2" onClick={() => setShowNew(!showNew)}>
           <Plus size={24} />
         </button>
       </div>

       {showNew && (
         <form onSubmit={handleAdd} className="card glass mb-6 bg-white animate-fade-in">
            <h3 className="font-bold mb-3">New Reminder</h3>
            <input 
              type="text" 
              placeholder="Title (e.g. Iron Tablet)" 
              className="mb-3"
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})}
              required 
            />
            <div className="grid grid-cols-2 gap-2 mb-3" style={{display:'flex', gap:'0.5rem'}}>
              <input type="date" className="flex-1" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} required/>
              <input type="time" className="flex-1" value={form.due_time} onChange={e => setForm({...form, due_time: e.target.value})} required/>
            </div>
            <select className="mb-4" value={form.reminder_type} onChange={e => setForm({...form, reminder_type: e.target.value})}>
              <option value="medication">Medication / Supplement</option>
              <option value="checkup">Doctor Checkup</option>
              <option value="vaccine">Vaccination</option>
              <option value="other">Other</option>
            </select>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary flex-1">Add Reminder</button>
              <button type="button" className="btn btn-outline flex-1" onClick={() => setShowNew(false)}>Cancel</button>
            </div>
         </form>
       )}

       <div className="flex flex-col gap-3">
         {reminders.length === 0 && !showNew && (
           <div className="card text-center p-6 text-light bg-transparent border-dashed">
              No reminders set. Tap the + icon to add one.
           </div>
         )}
         
         {reminders.map(r => (
           <div key={r.id} className={`card flex items-center justify-between transition-all ${r.is_completed ? 'opacity-50' : 'bg-white'}`} style={{padding: '1rem'}}>
             <div className="flex items-center gap-3 flex-1 overflow-hidden" onClick={() => toggleComplete(r.id, r.is_completed)}>
               <button className="text-primary hover:scale-110 transition bg-transparent border-none cursor-pointer">
                 {r.is_completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
               </button>
               <div className="flex-1 min-w-0">
                 <h4 className={`font-bold text-sm truncate ${r.is_completed ? 'line-through text-light' : ''}`}>{r.title}</h4>
                 <div className="text-xs text-light flex gap-2 mt-1">
                    <span className="flex items-center gap-1"><Calendar size={12}/> {r.due_date}</span>
                    <span className="flex items-center gap-1"><Clock size={12}/> {r.due_time}</span>
                 </div>
               </div>
             </div>
             
             <button className="text-danger p-2 hover:bg-danger-light rounded ml-2 border-none bg-transparent cursor-pointer" onClick={() => handleDelete(r.id)}>
               <Trash2 size={18} />
             </button>
           </div>
         ))}
       </div>
    </div>
  );
}
