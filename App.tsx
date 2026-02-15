
import React, { useState, useRef, useEffect } from 'react';
import { HedgehogIcon } from './components/HedgehogIcon';
import AgeWheel from './components/AgeWheel';
import SummaryCard from './components/SummaryCard';
import HistorySidebar from './components/HistorySidebar';
import { ChatMessage } from './types';
import { getAgeAppropriateResponse } from './services/geminiService';

const App: React.FC = () => {
  // States
  const [age, setAge] = useState<number>(20);
  const [language, setLanguage] = useState<'ru' | 'en'>('ru');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('ezhy_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('ezhy_history', JSON.stringify(history));
  }, [history]);

  // Localization
  const t = {
    ru: {
      title: 'ezhy',
      subtitle: 'Что тебя интересует?',
      description: 'Ezhy ответит так, чтобы тебе было понятно.',
      placeholder: 'Введи свой вопрос здесь...',
      ask: 'Спросить',
      mode: 'РЕЖИМ',
      kidsMode: '🛡️ Безопасный режим',
      adultMode: '🎓 Взрослый режим',
      ageYears: 'лет',
      welcome: '"Привет! Я Ezhy. Настрой мой возраст слева и спроси меня о чем угодно в окошке справа!"',
      you: 'Вы',
      ezhy: 'Ezhy',
      history: 'История',
    },
    en: {
      title: 'ezhy',
      subtitle: 'What interests you?',
      description: 'Ezhy will answer so you can understand.',
      placeholder: 'Type your question here...',
      ask: 'Ask',
      mode: 'MODE',
      kidsMode: '🛡️ Kids Mode',
      adultMode: '🎓 Adult Mode',
      ageYears: 'years',
      welcome: '"Hi! I\'m Ezhy. Set my age on the left and ask me anything in the box on the right!"',
      you: 'You',
      ezhy: 'Ezhy',
      history: 'History',
    }
  }[language];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const addToHistory = (query: string) => {
    setHistory(prev => {
      const filtered = prev.filter(q => q !== query);
      return [query, ...filtered].slice(0, 50); // Keep last 50
    });
  };

  const handleSelectFromHistory = (query: string) => {
    setInput(query);
    setIsHistoryOpen(false);
    // Submit immediately
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) form.requestSubmit();
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const query = input.trim();
    addToHistory(query);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      ageAtTime: age
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const response = await getAgeAppropriateResponse(query, age, language);

    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response.mainAnswer,
      summaryPoints: response.summaryPoints,
      ageAtTime: age
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'ru' ? 'en' : 'ru');
  };

  // Helper to format age display label based on the value
  const getAgeLabel = (val: number) => {
    if (val === 7) return `3-10 ${t.ageYears}`;
    if (val === 13) return `11-15 ${t.ageYears}`;
    if (val === 20) return `16-25 ${t.ageYears}`;
    if (val === 35) return `25-50 ${t.ageYears}`;
    return `50+ ${t.ageYears}`;
  };

  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto px-4 py-8 relative">
      {/* History Sidebar */}
      <HistorySidebar 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleSelectFromHistory}
        onClear={() => setHistory([])}
        onRemove={(q) => setHistory(prev => prev.filter(item => item !== q))}
        language={language}
      />

      {/* Header */}
      <header className="relative flex flex-col items-center mb-6">
        {/* Left Toggle - History */}
        <button 
          onClick={() => setIsHistoryOpen(true)}
          className="absolute top-0 left-0 mt-2 ml-2 bg-white/90 backdrop-blur-md border-2 border-orange-300 text-orange-600 px-4 py-1.5 rounded-full text-sm font-black hover:bg-orange-100 transition-colors shadow-md flex items-center gap-2 z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="hidden sm:inline">{t.history}</span>
        </button>

        <div className="bg-orange-500 p-3 rounded-3xl shadow-lg mb-2 flex items-center justify-center border-2 border-orange-400">
          <HedgehogIcon className="text-3xl" />
        </div>
        <h1 className="text-4xl font-black text-orange-600 tracking-tighter drop-shadow-[0_2px_2px_rgba(255,255,255,0.8)]">{t.title}</h1>
        
        {/* Language Switcher */}
        <button 
          onClick={toggleLanguage}
          className="absolute top-0 right-0 mt-2 mr-2 bg-white/90 backdrop-blur-md border-2 border-orange-300 text-orange-600 px-4 py-1.5 rounded-full text-sm font-black hover:bg-orange-100 transition-colors shadow-md z-10"
        >
          {language === 'ru' ? '🇷🇺 RU' : '🇺🇸 EN'}
        </button>
      </header>

      {/* Control Panel: Wheel + Input Side by Side */}
      <section className="bg-white/60 backdrop-blur-2xl rounded-[40px] p-8 mb-8 shadow-2xl border-2 border-white flex flex-col md:flex-row items-center gap-8">
        {/* Left Side: Wheel */}
        <div className="flex-shrink-0 flex flex-col items-center">
          <AgeWheel selectedAge={age} onChange={setAge} />
        </div>

        {/* Right Side: Query Input */}
        <div className="flex-grow w-full flex flex-col gap-4">
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-black text-orange-700">{t.subtitle}</h2>
            <p className="text-base font-bold text-slate-700">{t.description}</p>
          </div>
          
          <form 
            onSubmit={handleSubmit}
            className="relative bg-white/95 rounded-3xl shadow-lg border-2 border-orange-200 p-3 flex flex-col gap-2 transition-all focus-within:ring-4 focus-within:ring-orange-200"
          >
            <textarea 
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              className="w-full bg-transparent px-4 py-2 outline-none text-slate-800 text-lg font-bold placeholder:text-slate-400 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <div className="flex items-center justify-between px-2 pb-1">
              <div className="text-xs text-slate-500 font-black uppercase tracking-widest flex items-center gap-2">
                {age < 16 ? t.kidsMode : t.adultMode}
              </div>
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className={`flex items-center gap-2 px-8 py-3 rounded-full font-black transition-all duration-200 text-base ${
                  isLoading || !input.trim() 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-orange-500 text-white hover:bg-orange-600 hover:scale-105 active:scale-95 shadow-lg'
                }`}
              >
                <span>{t.ask}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 stroke-[3px]" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </div>
          </form>
          
          <div className="mt-2 text-xs text-center md:text-left text-orange-600 font-black tracking-tight flex items-center justify-center md:justify-start gap-2">
            <span className="bg-orange-100/90 backdrop-blur-sm px-3 py-1 rounded-lg uppercase border border-orange-200 shadow-sm">{t.mode}: {getAgeLabel(age)}</span>
          </div>
        </div>
      </section>

      {/* Chat Area */}
      <main className="flex-grow flex flex-col space-y-10 pb-24 overflow-y-auto hide-scrollbar p-2">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="bg-white/60 backdrop-blur-lg p-8 rounded-full mb-6 border-2 border-white shadow-2xl">
              <HedgehogIcon className="text-7xl animate-bounce" />
            </div>
            <p className="text-slate-800 font-black text-center px-10 text-xl italic max-w-lg drop-shadow-[0_1px_2px_rgba(255,255,255,1)]">
              {t.welcome}
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-6 duration-300`}
          >
            <div 
              className={`max-w-[85%] px-7 py-5 rounded-[32px] shadow-xl text-lg md:text-xl leading-relaxed font-bold ${
                msg.role === 'user' 
                  ? 'bg-orange-500 text-white rounded-tr-none border-2 border-orange-600' 
                  : 'bg-white/90 backdrop-blur-md text-slate-800 border-2 border-white rounded-tl-none shadow-orange-900/5'
              }`}
            >
              {msg.content}
            </div>
            
            {msg.role === 'assistant' && msg.summaryPoints && (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                {msg.summaryPoints.map((point, idx) => (
                  <SummaryCard key={idx} point={point} index={idx} />
                ))}
              </div>
            )}
            
            <div className="flex items-center space-x-2 mt-3 px-4">
              <span className="text-xs text-slate-600 uppercase font-black tracking-widest drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                {msg.role === 'user' ? t.you : t.ezhy}
              </span>
              <span className="text-xs text-orange-400 font-black">•</span>
              <span className="text-xs text-orange-700 font-black tracking-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">{getAgeLabel(msg.ageAtTime || 20)}</span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start">
            <div className="bg-white/90 backdrop-blur-md border-2 border-white px-6 py-4 rounded-3xl rounded-tl-none shadow-xl flex items-center space-x-3">
              <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
              <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </main>
    </div>
  );
};

export default App;
