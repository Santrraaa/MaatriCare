import React, { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

export const translations = {
  'en-US': {
    Home: 'Home',
    Risk: 'Risk',
    SOS: 'SOS',
    Diet: 'Diet',
    Chat: 'Chat',
    PregnancyProgress: 'Pregnancy Progress',
    BloodGroup: 'Blood Group',
    HealthStatus: 'Health Status',
    Nutrition: 'Nutrition',
    UpcomingCheckups: 'Upcoming Checkups',
    WelcomeBack: 'Welcome back,',
    ChooseLanguage: 'Choose Language',
    TypeOrSpeak: 'Type or speak a question...',
    AnalyzeSymptoms: 'Analyze Symptoms',
    DescribeSymptoms: 'Describe the patient\'s symptoms',
    DashSubtitle: 'Maternal Healthcare Platform',
    Add: 'Add',
    NoReminders: 'No upcoming reminders'
  },
  'ml-IN': {
    Home: 'വീട്',
    Risk: 'ആരോഗ്യം',
    SOS: 'അടിയന്തരം',
    Diet: 'ഭക്ഷണം',
    Chat: 'സഹായി',
    PregnancyProgress: 'ഗർഭാവസ്ഥ പുരോഗതി',
    BloodGroup: 'രക്തഗ്രൂപ്പ്',
    HealthStatus: 'ആരോഗ്യ നില',
    Nutrition: 'പോഷകാഹാരം',
    UpcomingCheckups: 'വരാനിരിക്കുന്ന പരിശോധനകൾ',
    WelcomeBack: 'സ്വാഗതം,',
    ChooseLanguage: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
    TypeOrSpeak: 'നിങ്ങളുടെ ചോദ്യം പറയുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക...',
    AnalyzeSymptoms: 'ലക്ഷണങ്ങൾ വിശകലനം ചെയ്യുക',
    DescribeSymptoms: 'രോഗിയുടെ ലക്ഷണങ്ങൾ വിവരിക്കുക',
    DashSubtitle: 'മാതൃ ആരോഗ്യ പ്ലാറ്റ്ഫോം',
    Add: 'ചേർക്കുക',
    NoReminders: 'കൂടുതൽ ഓർമ്മപ്പെടുത്തലുകൾ ഇല്ല'
  },
  'hi-IN': {
    Home: 'होम',
    Risk: 'स्वास्थ्य',
    SOS: 'आपातकाल',
    Diet: 'आहार',
    Chat: 'मददगार',
    PregnancyProgress: 'गर्भावस्था की प्रगति',
    BloodGroup: 'रक्त समूह',
    HealthStatus: 'स्वास्थ्य स्थिति',
    Nutrition: 'पोषण',
    UpcomingCheckups: 'आगामी जांच',
    WelcomeBack: 'वापसी पर स्वागत है,',
    ChooseLanguage: 'भाषा चुनें',
    TypeOrSpeak: 'अपना प्रश्न बोलें या टाइप करें...',
    AnalyzeSymptoms: 'लक्षणों का विश्लेषण करें',
    DescribeSymptoms: 'रोगी के लक्षणों का वर्णन करें',
    DashSubtitle: 'मातृ स्वास्थ्य मंच',
    Add: 'जोड़ें',
    NoReminders: 'कोई आगामी अनुस्मारक नहीं'
  }
};

export function LanguageProvider({ children }) {
  // Always start with null to force the App to ask for language first every time.
  const [language, setLanguage] = useState(null);

  const changeLanguage = (langCode) => {
    setLanguage(langCode);
  };

  const t = (key) => {
    if (!language || !translations[language]) return key;
    return translations[language][key] || translations['en-US'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
