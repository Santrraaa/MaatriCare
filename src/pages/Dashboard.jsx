import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Activity, Droplet, User, Calendar, PlusCircle } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [data, setData] = useState({
    user: { name: 'Lakshmi', weeks_pregnant: 24, blood_group: 'B+' },
    recent_risk: { risk_level: 'LOW' },
    upcoming_reminders: [],
    today_nutrition: { calories: 1200, iron_mg: 15 }
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/dashboard')
      .then(res => res.json())
      .then(json => {
        if(json.user) setData(json);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="animate-fade-in p-2">
      <header className="flex justify-between items-center mb-8 mt-2">
        <div>
          <h2 className="text-light text-lg">{t('WelcomeBack')}</h2>
          <h1 className="text-3xl font-bold text-dark">{data.user.name}</h1>
        </div>
        <div className="bg-primary-light p-3 rounded-full bg-opacity-20 text-primary">
          <User size={32} />
        </div>
      </header>

      {/* Hero Status Card */}
      <section className="card mb-6 shadow-md" style={{ background: 'var(--primary)', color: 'white', borderRadius: '24px' }}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <span className="text-base opacity-90">{t('PregnancyProgress')}</span>
            <div className="text-3xl font-bold mt-1">{data.user.weeks_pregnant} Weeks</div>
          </div>
          <div className="text-right">
            <span className="text-base opacity-90">{t('BloodGroup')}</span>
            <div className="text-2xl font-bold mt-1">{data.user.blood_group}</div>
          </div>
        </div>
        
        <div className="w-full bg-black bg-opacity-20 flex-col rounded-full h-3 mb-2">
          <div className="bg-white h-3 rounded-full" style={{ width: `${(data.user.weeks_pregnant / 40) * 100}%` }}></div>
        </div>
        <div className="text-sm text-right opacity-90">Estimated 40 weeks</div>
      </section>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 mb-8" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        <div className="card flex flex-col items-center text-center p-6 border-2 border-transparent hover:border-primary cursor-pointer" onClick={() => navigate('/risk')}>
          <div className={`p-4 rounded-full mb-3 ${data.recent_risk?.risk_level === 'HIGH' ? 'bg-danger-light text-danger' : 'bg-secondary text-primary'}`}>
             <Activity size={32} />
          </div>
          <span className="font-bold text-lg text-dark">{t('HealthStatus')}</span>
          <span className="text-md text-light mt-1 font-medium">{data.recent_risk?.risk_level || 'Unknown'} Risk</span>
        </div>
        
        <div className="card flex flex-col items-center text-center p-6 border-2 border-transparent hover:border-primary cursor-pointer" onClick={() => navigate('/nutrition')}>
          <div className="p-4 rounded-full mb-3 bg-secondary text-primary">
             <Droplet size={32} />
          </div>
          <span className="font-bold text-lg text-dark">{t('Nutrition')}</span>
          <span className="text-md text-light mt-1 font-medium">{data.today_nutrition?.calories} kcal</span>
        </div>
      </div>

      {/* Upcoming Reminders */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-xl text-dark">{t('UpcomingCheckups')}</h3>
          <button className="text-primary font-bold text-lg flex items-center gap-2 bg-transparent border-none cursor-pointer" onClick={() => navigate('/reminders')}>
            <PlusCircle size={20} /> {t('Add')}
          </button>
        </div>
        
        {data.upcoming_reminders.length > 0 ? (
          data.upcoming_reminders.map(rem => (
            <div key={rem.id} className="card flex items-center gap-4 mb-4 p-5">
               <div className="bg-secondary p-4 rounded-2xl text-primary">
                  <Calendar size={28} />
               </div>
               <div className="flex-1">
                 <h4 className="font-bold text-lg text-dark mb-1">{rem.title}</h4>
                 <p className="text-md text-light font-medium">{rem.due_date} {rem.due_time}</p>
               </div>
            </div>
          ))
        ) : (
          <div className="card text-center p-8 bg-secondary border-dashed border-2 border-primary-light">
             <Bell size={40} className="text-primary opacity-50 mx-auto mb-3" />
             <p className="text-lg text-primary opacity-80 font-medium">{t('NoReminders')}</p>
          </div>
        )}
      </section>
    </div>
  );
}
