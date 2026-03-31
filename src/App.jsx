import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Home, Stethoscope, Apple, AlertTriangle, MessageCircle, Globe } from 'lucide-react';
import './App.css';
import { useLanguage } from './LanguageContext';

import Dashboard from './pages/Dashboard';
import RiskDetector from './pages/RiskDetector';
import NutritionTracker from './pages/NutritionTracker';
import EmergencySOS from './pages/EmergencySOS';
import ChatPage from './pages/ChatPage';
import Reminders from './pages/Reminders';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { name: t('Home'), path: '/', icon: <Home size={28} /> },
    { name: t('Risk'), path: '/risk', icon: <Stethoscope size={28} /> },
    { name: t('SOS'), path: '/sos', icon: <AlertTriangle size={32} className="text-danger" /> },
    { name: t('Diet'), path: '/nutrition', icon: <Apple size={28} /> },
    { name: t('Chat'), path: '/chat', icon: <MessageCircle size={28} /> },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <button
          key={item.path}
          className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          {item.icon}
          <span className="nav-label">{item.name}</span>
        </button>
      ))}
    </nav>
  );
}

function LanguageSelector() {
  const { setLanguage } = useLanguage();

  React.useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = "Please choose your language. ഭാഷ തിരഞ്ഞെടുക്കുക. भाषा चुनें.";
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-6 min-h-screen app-container" style={{ backgroundColor: 'var(--bg)' }}>
       <div className="card text-center max-w-sm w-full p-8 shadow-lg">
          <Globe size={64} className="text-primary mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-3 text-dark">Welcome</h1>
          <p className="text-lg text-light mb-8">Choose Language / ഭാഷ / भाषा</p>
          
          <div className="flex flex-col gap-4">
            <button className="btn btn-outline p-4 text-xl font-bold rounded-xl" onClick={() => setLanguage('en-US')}>
              English
            </button>
            <button className="btn btn-outline p-4 text-xl font-bold rounded-xl" onClick={() => setLanguage('ml-IN')}>
              മലയാളം (Malayalam)
            </button>
            <button className="btn btn-outline p-4 text-xl font-bold rounded-xl" onClick={() => setLanguage('hi-IN')}>
              हिंदी (Hindi)
            </button>
          </div>
       </div>
    </div>
  );
}

function App() {
  const location = useLocation();
  const { language } = useLanguage();
  const isEmergency = location.pathname === '/sos';

  if (!language) {
    return <LanguageSelector />;
  }

  return (
    <div className={`app-container ${isEmergency ? 'emergency-mode' : ''}`}>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/risk" element={<RiskDetector />} />
          <Route path="/nutrition" element={<NutritionTracker />} />
          <Route path="/sos" element={<EmergencySOS />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/reminders" element={<Reminders />} />
        </Routes>
      </main>
      
      {!isEmergency && <Navbar />}
    </div>
  );
}

export default App;
