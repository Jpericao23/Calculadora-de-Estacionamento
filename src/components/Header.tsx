import React from 'react';
import { Car, Download, Moon, Sun, Clock, History, Settings, MapPin, Smartphone } from 'lucide-react';

interface HeaderProps {
  activeTab: 'calculator' | 'spot' | 'history' | 'tariffs';
  setActiveTab: (tab: 'calculator' | 'spot' | 'history' | 'tariffs') => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  openInstallGuide: () => void;
  hasActiveSpot: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  canInstallPwa,
  onInstallPwa,
  openInstallGuide,
  hasActiveSpot
}) => {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30 shadow-xs">
      <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo & Name */}
          <div 
            onClick={() => setActiveTab('calculator')} 
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center font-bold text-xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                Calculo de Estacionamento
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tempo & Custo de Estacionamento
              </p>
            </div>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-2">
            {/* PWA Install Button hidden */}

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              aria-label="Alternar modo escuro"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center justify-between border-t border-slate-100 dark:border-slate-700/60 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 py-1 w-full justify-between sm:justify-start sm:gap-2">
            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
                activeTab === 'calculator'
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Calculadora</span>
            </button>

            {/* 'Meu Lugar' tab hidden per user request */}

            {/* 'Histórico' tab hidden per user request */}

            <button
              onClick={() => setActiveTab('tariffs')}
              className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
                activeTab === 'tariffs'
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Tarifários</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};
