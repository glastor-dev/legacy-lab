
import React, { useState, useEffect } from 'react';
import { INITIAL_DATA } from './constants';
import { PortfolioData } from './types';
import Builder from './components/Builder';
import Preview from './components/Preview';

const App: React.FC = () => {
  const [data, setData] = useState<PortfolioData>(INITIAL_DATA);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-${data.basics.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <i className="fas fa-layer-group"></i>
          </div>
          <h1 className="font-outfit font-bold text-base sm:text-lg">Legacy<span className="text-indigo-600">-Lab</span></h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className="md:hidden flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
          >
            <i className={`fas fa-${isPreviewMode ? 'edit' : 'eye'}`}></i>
            {isPreviewMode ? 'Edit' : 'Preview'}
          </button>
          
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2 hidden md:block"></div>
          
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-100 transition active:scale-95"
          >
            <i className="fas fa-download"></i>
            <span className="hidden sm:inline">Export JSON</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Editor Pane */}
        <div className={`${isPreviewMode ? 'hidden' : 'block'} md:block w-full md:w-[450px] lg:w-[500px] flex-shrink-0 z-10 shadow-xl dark:shadow-none`}>
          <Builder data={data} onChange={setData} />
        </div>

        {/* Live Preview Pane */}
        <div className={`${!isPreviewMode ? 'hidden' : 'block'} md:block flex-1 bg-slate-950 p-0 md:p-4 overflow-hidden`}>
          <div className="w-full h-full bg-white dark:bg-slate-950 rounded-none md:rounded-2xl shadow-2xl overflow-hidden border border-slate-200/50 dark:border-slate-800">
             <Preview data={data} />
          </div>
        </div>
      </main>

      {/* Floating Action Button (for AI optimization prompt) */}
      <div className="fixed bottom-6 right-6 z-[60] group">
         <div className="absolute bottom-16 right-0 w-64 bg-white p-4 rounded-xl shadow-2xl border border-indigo-100 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all pointer-events-none">
            <p className="text-xs text-slate-500 leading-relaxed italic">
              "Need a professional touch? Look for the <i className="fas fa-wand-magic-sparkles text-indigo-500"></i> AI icons in the editor to polish your content instantly!"
            </p>
         </div>
         <button className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition cursor-help">
            <i className="fas fa-question text-sm"></i>
         </button>
      </div>
    </div>
  );
};

export default App;
