
import React from 'react';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: string[];
  onSelect: (query: string) => void;
  onClear: () => void;
  onRemove: (query: string) => void;
  language: 'ru' | 'en';
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  isOpen, 
  onClose, 
  history, 
  onSelect, 
  onClear, 
  onRemove,
  language 
}) => {
  const t = {
    ru: {
      title: 'ИСТОРИЯ',
      clear: 'ОЧИСТИТЬ ВСЁ',
      empty: 'Здесь пока пусто...',
    },
    en: {
      title: 'HISTORY',
      clear: 'CLEAR ALL',
      empty: 'Nothing here yet...',
    }
  }[language];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-orange-900/20 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-80 bg-[#fcf9f2] border-r-4 border-orange-200 z-50 transform transition-transform duration-300 ease-out shadow-2xl flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b-4 border-orange-100 flex items-center justify-between bg-orange-50">
          <h2 className="text-2xl font-black text-orange-600 tracking-tighter">{t.title}</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-orange-100 rounded-full text-orange-600 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-3 hide-scrollbar">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 opacity-40">
              <span className="text-6xl mb-4">📜</span>
              <p className="font-black text-slate-500 text-center">{t.empty}</p>
            </div>
          ) : (
            history.map((query, index) => (
              <div 
                key={index} 
                className="group relative bg-white border-2 border-orange-100 p-4 rounded-2xl shadow-sm hover:shadow-md hover:border-orange-300 transition-all cursor-pointer"
                onClick={() => onSelect(query)}
              >
                <p className="text-slate-800 font-black text-sm line-clamp-2 pr-6">
                  {query}
                </p>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(query);
                  }}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 text-slate-400 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div className="p-4 border-t-4 border-orange-100 bg-orange-50">
            <button 
              onClick={onClear}
              className="w-full py-3 bg-red-100 hover:bg-red-200 text-red-600 font-black rounded-xl transition-colors text-sm uppercase tracking-widest"
            >
              {t.clear}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default HistorySidebar;
