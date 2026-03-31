import React, { useState, useEffect } from 'react';
import { PhoneCall, ShieldAlert, ArrowRight, HeartPulse, Mic, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function EmergencySOS() {
  const [scenarios, setScenarios] = useState([]);
  const [activeScenario, setActiveScenario] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { language, t } = useLanguage();

  useEffect(() => {
    const langParam = language ? language : 'en';
    fetch(`http://localhost:5000/api/emergency-steps?lang=${langParam}`)
      .then(res => res.json())
      .then(data => setScenarios(data))
      .catch(err => console.error(err));
  }, [language]);

  const speakScenario = (scenario) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      let textToSpeak = `${scenario.title}. `;
      scenario.steps.forEach(s => {
          textToSpeak += `Step ${s.step}. ${s.instruction}. ${s.detail}. `;
      });
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = language || 'en-US';
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleSpeech = () => {
      if (isSpeaking) {
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
      } else {
          speakScenario(activeScenario);
      }
  };

  // Play audio automatically when a scenario is clicked
  useEffect(() => {
    if (activeScenario) {
        speakScenario(activeScenario);
    }
    return () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
  }, [activeScenario]);

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SpeechRecognition) return alert("Voice input not supported in this browser.");
    
    const recognition = new SpeechRecognition();
    recognition.lang = language || 'en-US';
    recognition.continuous = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      try {
        const langParam = language || 'en';
        const res = await fetch(`http://localhost:5000/api/emergency/search?query=${transcript}&lang=${langParam}`);
        const data = await res.json();
        if (data.matched_id) {
           const scenario = scenarios.find(s => s.id === data.matched_id);
           if (scenario) setActiveScenario(scenario);
        } else {
           alert("Could not identify the emergency from voice. Please select manually.");
        }
      } catch (e) { console.error(e); }
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  if (!activeScenario) {
    return (
      <div className="animate-fade-in p-4 text-center h-full flex flex-col justify-center" style={{ minHeight: '80vh' }}>
        <ShieldAlert size={80} className="text-danger mx-auto mb-6" />
        <h1 className="text-4xl font-black text-danger mb-2 tracking-tight">SHADOW MIDWIFE</h1>
        <p className="text-lg text-light mb-8 font-bold opacity-80">{t('SOS')}</p>

        <button 
          onClick={startVoiceSearch}
          className={`flex-col p-6 rounded-3xl mx-auto mb-6 transition-all border-none ${isListening ? 'bg-danger text-white animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.5)]' : 'bg-danger-light text-danger shadow-md'}`}
        >
           <Mic size={48} className="mx-auto mb-2" />
           <span className="font-bold text-lg">{isListening ? 'Listening...' : 'Tap & Say Emergency'}</span>
        </button>

        <p className="font-bold text-xl mb-4 text-left px-2 text-dark">Or select manually:</p>
        
        <div className="flex flex-col gap-4">
          {scenarios.map(s => (
            <button 
              key={s.id} 
              className="btn flex justify-between p-5 bg-white shadow-md hover:shadow-lg transition-all"
              style={{ borderLeft: '8px solid var(--danger)' }}
              onClick={() => setActiveScenario(s)}
            >
              <span className="flex items-center gap-4 text-xl font-bold text-dark">
                <span className="text-3xl">{s.icon}</span> 
                <span>{s.title}</span>
              </span>
              <ArrowRight size={28} className="text-danger" />
            </button>
          ))}
        </div>

        <button className="btn btn-danger w-full mt-auto p-5 text-xl font-bold rounded-2xl shadow-lg mt-8" onClick={() => window.open('tel:108')}>
          <PhoneCall size={24} className="animate-pulse" /> CALL AMBULANCE (108)
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in p-2">
       <button className="btn btn-outline mb-6 text-md font-bold bg-white rounded-full px-6" onClick={() => setActiveScenario(null)}>
         &larr; Back to Emergencies
       </button>
       
       <div className="card p-6 mb-8 shadow-lg" style={{ backgroundColor: 'var(--danger)', color: 'white', border: 'none' }}>
         <h1 className="text-3xl font-black flex items-center gap-3 mb-4 leading-tight">
           {activeScenario.icon} {activeScenario.title}
         </h1>
         <div className="flex justify-between items-center">
             <span className="bg-white text-danger px-4 py-2 rounded-full text-md font-black tracking-widest uppercase">
               {activeScenario.severity} RISK
             </span>
             <div className="flex gap-2">
                 <button onClick={toggleSpeech} className="bg-white rounded-full p-3 border-none shadow-sm cursor-pointer hover:scale-105 transition-all">
                    {isSpeaking ? <VolumeX size={24} className="text-danger animate-pulse" /> : <Volume2 size={24} className="text-danger" />}
                 </button>
                 <button className="bg-white rounded-full p-3 border-none shadow-sm cursor-pointer hover:scale-105 transition-all" onClick={() => window.open('tel:108')}>
                    <PhoneCall size={24} className="text-danger" />
                 </button>
             </div>
         </div>
       </div>

       <div className="px-2">
         <h3 className="font-black text-xl mb-6 text-danger flex items-center gap-3">
            <HeartPulse size={28} /> Follow these steps exactly:
         </h3>
         
         <div className="flex flex-col gap-6 relative pl-6 border-l-4 ml-4" style={{ borderColor: 'var(--danger)'}}>
            {activeScenario.steps.map((step, idx) => (
               <div key={idx} className="relative animate-fade-in bg-white p-5 rounded-2xl shadow-sm border" style={{ animationDelay: `${idx * 0.15}s` }}>
                 <div className="absolute w-10 h-10 rounded-full flex items-center justify-center font-black text-lg shadow-md" 
                      style={{ backgroundColor: 'var(--danger)', color: 'white', left: '-50px', top: '10px' }}>
                   {step.step}
                 </div>
                 <h4 className="font-black text-xl leading-snug mb-2 text-dark">{step.instruction}</h4>
                 <p className="text-lg opacity-90 text-light font-medium">{step.detail}</p>
               </div>
            ))}
         </div>
       </div>
    </div>
  );
}
