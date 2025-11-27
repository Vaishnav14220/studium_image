import React, { useState, useEffect } from 'react';
import { View } from './types';
import { InteractiveCanvas } from './components/InteractiveCanvas';
import { ChatInterface } from './components/ChatInterface';
import { ImageAnalyzer } from './components/ImageAnalyzer';
import { BookOpen, MessageSquare, Image as ImageIcon, Key } from 'lucide-react';

// Extend Window interface for AI Studio helpers
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.GENERATOR);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    if (window.aistudio) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(hasKey);
    } else {
      // Fallback for dev environments where window.aistudio might not be present
      // Assume configured if not in the specific Google environment
      setHasApiKey(true);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Assume success as per instructions
      setHasApiKey(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                 <BookOpen className="text-white w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                EduGenius AI
              </h1>
            </div>

            {/* View Selector (Desktop) */}
            <nav className="hidden md:flex space-x-1 bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setCurrentView(View.GENERATOR)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                  currentView === View.GENERATOR 
                    ? 'bg-white text-indigo-700 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Interactive Lesson
              </button>
              <button
                onClick={() => setCurrentView(View.CHAT)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                  currentView === View.CHAT 
                    ? 'bg-white text-indigo-700 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                AI Tutor
              </button>
              <button
                onClick={() => setCurrentView(View.ANALYZER)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                  currentView === View.ANALYZER 
                    ? 'bg-white text-indigo-700 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Image Analysis
              </button>
            </nav>

            {!hasApiKey && (
              <button 
                onClick={handleSelectKey}
                className="flex items-center gap-2 text-sm bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full font-medium hover:bg-amber-200 transition"
              >
                <Key size={14} /> Unlock Pro Features
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-white border-b border-slate-200 p-2 flex justify-around">
          <button onClick={() => setCurrentView(View.GENERATOR)} className={`p-2 rounded-lg ${currentView === View.GENERATOR ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}>
            <BookOpen size={24} />
          </button>
          <button onClick={() => setCurrentView(View.CHAT)} className={`p-2 rounded-lg ${currentView === View.CHAT ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}>
            <MessageSquare size={24} />
          </button>
          <button onClick={() => setCurrentView(View.ANALYZER)} className={`p-2 rounded-lg ${currentView === View.ANALYZER ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}>
            <ImageIcon size={24} />
          </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {!hasApiKey ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6">
            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
              <Key size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">API Key Required</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                To use the high-quality image generation and advanced reasoning models (Nano Banana Pro & Gemini 3 Pro), you must select a valid paid API key.
              </p>
            </div>
            <button
              onClick={handleSelectKey}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-lg transition transform hover:-translate-y-0.5"
            >
              Select API Key
            </button>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-indigo-500 hover:underline"
            >
              View Billing Documentation
            </a>
          </div>
        ) : (
          <div className="h-full">
            {currentView === View.GENERATOR && <InteractiveCanvas />}
            {currentView === View.CHAT && <ChatInterface />}
            {currentView === View.ANALYZER && <ImageAnalyzer />}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;