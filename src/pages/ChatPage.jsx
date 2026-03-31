import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, User, Bot, Globe } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const { language, setLanguage, t } = useLanguage();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, interimText]);

  useEffect(() => {
    const initializeChat = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/chat/history');
        const data = await res.json();
        
        const hist = [];
        data.forEach(d => {
          hist.push({ sender: 'user', text: d.message, id: `u-${d.id}` });
          hist.push({ sender: 'bot', text: d.response, id: `b-${d.id}` });
        });
        
        if(hist.length === 0) {
          const welcomeMessage = "Hello, I am your maternal health assistant. How can I guide you today?";
          const welcomeReq = await fetch('http://localhost:5000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: welcomeMessage, language })
          });
          const welcomeData = await welcomeReq.json();
          setMessages([{ sender: 'bot', text: welcomeData.response, id: 'welcome' }]);
          speakText(welcomeData.response, language);
        } else {
          setMessages(hist.reverse());
        }
      } catch (e) {
        setMessages([{ sender: 'bot', text: 'Backend unavailable.', id: 'err'}]);
      }
    };
    if(language) initializeChat();
  }, [language]);

  const speakText = (text, langCode) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    
    const userMsg = { sender: 'user', text, id: Date.now() + 'u' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setInterimText('');

    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { sender: 'bot', text: data.response, id: Date.now() + 'b' }]);
      speakText(data.response, language);
    } catch(e) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Offline mode active.', id: Date.now() + 'e' }]);
    }
  };

  const toggleVoice = () => {
    if (isListening) return; // Wait to finish if already listening
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SpeechRecognition) {
      alert("Voice input not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language || 'en-US';
    recognition.continuous = false; // Stop when they stop speaking
    recognition.interimResults = true; // Show text *while* speaking
    
    recognition.onstart = () => {
      setIsListening(true);
      setInterimText('');
    };
    
    recognition.onresult = (event) => {
      let finalTranscript = '';
      let currentInterim = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          currentInterim += event.results[i][0].transcript;
        }
      }
      
      setInterimText(currentInterim);
      if (finalTranscript) {
        setInput(input + ' ' + finalTranscript);
        setInterimText('');
        sendMessage(finalTranscript); // auto send on finish
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setInterimText('');
    };
    recognition.onend = () => {
      setIsListening(false);
      if(interimText.trim() !== '') {
        setInput(input + ' ' + interimText);
      }
      setInterimText('');
    };
    
    recognition.start();
  };

  return (
    <div className="flex flex-col h-full absolute inset-0 pb-[70px] animate-fade-in" style={{ backgroundColor: 'var(--bg)' }}>
      <header className="p-4 bg-primary text-white font-bold flex justify-between items-center shadow-md z-10 sticky top-0" style={{ backgroundColor: 'var(--primary)' }}>
        <div className="flex items-center text-xl">
          <Bot size={28} className="mr-3" /> ASHA Copilot
        </div>
        <button onClick={() => setLanguage(null)} className="btn btn-outline bg-transparent border-none text-white opacity-80 hover:opacity-100 flex items-center gap-1 font-bold">
          <Globe size={20} /> 
          {language ? language.split('-')[0].toUpperCase() : 'LAN'}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={m.id || i} className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
             <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${m.sender === 'user' ? 'bg-secondary text-primary' : 'bg-primary text-white'}`}>
              {m.sender === 'user' ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className={`p-4 rounded-3xl text-lg leading-relaxed shadow-sm ${
              m.sender === 'user' 
                ? 'bg-primary-light text-white rounded-tr-none font-medium' 
                : 'bg-white text-dark rounded-tl-none border border-border'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        
        {/* Live typing preview */}
        {isListening && interimText && (
          <div className="flex gap-3 max-w-[85%] ml-auto flex-row-reverse opacity-70">
             <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
               <Mic size={20} className="text-danger animate-pulse" />
             </div>
             <div className="p-4 rounded-3xl text-lg bg-gray-200 text-dark rounded-tr-none italic">
               {interimText}...
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t sticky bottom-0 z-10 w-full shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex bg-bg rounded-2xl p-2 items-center" style={{ border: '2px solid var(--border)' }}>
          <button 
            className={`p-4 rounded-full ${isListening ? 'bg-danger text-white animate-pulse' : 'text-primary hover:bg-secondary'} transition border-none bg-transparent cursor-pointer`}
            onClick={toggleVoice}
          >
            <Mic size={24} />
          </button>
          
          <input 
            type="text" 
            placeholder={t('TypeOrSpeak')} 
            className="flex-1 bg-transparent border-none focus:ring-0 shadow-none px-3 text-lg"
            style={{boxShadow:'none', outline:'none'}}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
          />
          
          <button 
            className="p-4 bg-primary text-white rounded-2xl hover:bg-primary-dark transition border-none cursor-pointer"
            onClick={() => sendMessage(input)}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
