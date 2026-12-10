import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { CalculatorForm } from './components/CalculatorForm';
import { ResultCard } from './components/ResultCard';
import { ParkingSpotReminder } from './components/ParkingSpotReminder';
import { HistoryList } from './components/HistoryList';
import { TariffManager } from './components/TariffManager';
import { PwaInstallGuideModal } from './components/PwaInstallGuideModal';
import { PRESET_TARIFFS } from './data/presetTariffs';
import { Tariff, ParkingHistoryItem, SpotReminder } from './types';
import { calculateParking, formatCurrency } from './utils/calculator';
import { Info, Sparkles, Smartphone, ShieldCheck } from 'lucide-react';

export default function App() {
  // Navigation & UI tabs
  const [activeTab, setActiveTab] = useState<'calculator' | 'spot' | 'history' | 'tariffs'>('calculator');
  const [showInstallGuideModal, setShowInstallGuideModal] = useState(false);

  // Dark Mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('estacionar_dark_mode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('estacionar_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Date and Time state
  const [entryTime, setEntryTime] = useState<Date | null>(() => {
    const d = new Date();
    d.setHours(d.getHours() - 1); // default entry 1h ago
    return d;
  });
  const [exitTime, setExitTime] = useState<Date | null>(() => new Date());
  const [isLive, setIsLive] = useState<boolean>(false);

  // Tariffs State
  const [tariffs, setTariffs] = useState<Tariff[]>(() => {
    const saved = localStorage.getItem('estacionar_tariffs');
    if (saved) {
      try {
        const parsed: Tariff[] = JSON.parse(saved);
        const customOnly = parsed.filter(t => t.id && !t.id.startsWith('preset-'));
        return [PRESET_TARIFFS[0], ...customOnly];
      } catch (e) {
        console.error('Failed to parse saved tariffs:', e);
      }
    }
    return PRESET_TARIFFS;
  });

  const [selectedTariff, setSelectedTariff] = useState<Tariff>(PRESET_TARIFFS[0]);

  // Keep PRESET_TARIFFS[0] updated if selected
  useEffect(() => {
    if (selectedTariff.id === PRESET_TARIFFS[0].id) {
      if (JSON.stringify(selectedTariff) !== JSON.stringify(PRESET_TARIFFS[0])) {
        setSelectedTariff(PRESET_TARIFFS[0]);
      }
    }
  }, [selectedTariff]);

  useEffect(() => {
    localStorage.setItem('estacionar_tariffs', JSON.stringify(tariffs));
  }, [tariffs]);

  useEffect(() => {
    if (selectedTariff) {
      localStorage.setItem('estacionar_selected_tariff_id', selectedTariff.id);
    }
  }, [selectedTariff]);

  // Parking History State
  const [history, setHistory] = useState<ParkingHistoryItem[]>(() => {
    const saved = localStorage.getItem('estacionar_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse history:', e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('estacionar_history', JSON.stringify(history));
  }, [history]);

  // Saved to history feedback flag
  const [savedToHistory, setSavedToHistory] = useState<boolean>(false);

  // Parking Spot State
  const [spot, setSpot] = useState<SpotReminder | null>(() => {
    const saved = localStorage.getItem('estacionar_spot');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse spot:', e);
      }
    }
    return null;
  });

  useEffect(() => {
    if (spot) {
      localStorage.setItem('estacionar_spot', JSON.stringify(spot));
    } else {
      localStorage.removeItem('estacionar_spot');
    }
  }, [spot]);

  // PWA Install Prompt Event
  const [pwaPrompt, setPwaPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = () => {
    if (pwaPrompt) {
      pwaPrompt.prompt();
      pwaPrompt.userChoice.then(() => setPwaPrompt(null));
    } else {
      setShowInstallGuideModal(true);
    }
  };

  // Main calculation memo
  const calculationResult = useMemo(() => {
    return calculateParking(entryTime, exitTime, selectedTariff);
  }, [entryTime, exitTime, selectedTariff]);

  // Actions
  const handleSaveToHistory = () => {
    if (calculationResult.isInvalidRange || !entryTime || !exitTime) return;

    const newItem: ParkingHistoryItem = {
      id: `hist-${Date.now()}`,
      title: spot?.locationName || `Estacionamento em ${selectedTariff.name}`,
      entryTime: entryTime.toISOString(),
      exitTime: exitTime.toISOString(),
      durationHms: calculationResult.formattedHms,
      totalCost: calculationResult.totalCost,
      tariffName: selectedTariff.name,
      tariffId: selectedTariff.id,
      spotLocation: spot ? `${spot.locationName} (${spot.floor || 'Geral'})` : undefined,
      createdAt: new Date().toISOString()
    };

    setHistory((prev) => [newItem, ...prev]);
    setSavedToHistory(true);
    setTimeout(() => setSavedToHistory(false), 3000);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    if (window.confirm('Tem a certeza que deseja apagar todo o histórico de estacionamentos?')) {
      setHistory([]);
    }
  };

  const handleSaveTariff = (tariffToSave: Tariff) => {
    setTariffs((prev) => {
      const idx = prev.findIndex((t) => t.id === tariffToSave.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = tariffToSave;
        return updated;
      }
      return [...prev, tariffToSave];
    });
    setSelectedTariff(tariffToSave);
  };

  const handleDeleteTariff = (id: string) => {
    setTariffs((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (selectedTariff?.id === id) {
        if (remaining.length > 0) {
          setSelectedTariff(remaining[0]);
        }
      }
      return remaining;
    });
  };

  const handleClearAllTariffs = () => {
    if (window.confirm('Tem a certeza de que deseja remover todos os tarifários para criar o seu tarifário único?')) {
      setTariffs([]);
      localStorage.removeItem('estacionar_tariffs');
      localStorage.removeItem('estacionar_selected_tariff_id');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Top Sticky Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        canInstallPwa={!!pwaPrompt}
        onInstallPwa={handleInstallPwa}
        openInstallGuide={() => setShowInstallGuideModal(true)}
        hasActiveSpot={!!spot}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl xl:max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* TAB 1: CALCULATOR */}
        {activeTab === 'calculator' && (
          <div className="max-w-4xl mx-auto space-y-6 w-full">
            {/* Input Form Controls */}
            <CalculatorForm
              entryTime={entryTime}
              setEntryTime={setEntryTime}
              exitTime={exitTime}
              setExitTime={setExitTime}
              isLive={isLive}
              setIsLive={setIsLive}
              selectedTariff={selectedTariff}
              setSelectedTariff={setSelectedTariff}
              tariffs={tariffs}
              onOpenNewTariffModal={() => setActiveTab('tariffs')}
            />

            {/* Calculation Result Hero Display (Below the form, full width aligned) */}
            <ResultCard
              result={calculationResult}
              selectedTariff={selectedTariff}
              isLive={isLive}
              onSaveToHistory={handleSaveToHistory}
              onSetSpotReminder={() => setActiveTab('spot')}
              savedToHistory={savedToHistory}
            />
          </div>
        )}

        {/* TAB 2: PARKING SPOT REMINDER */}
        {activeTab === 'spot' && (
          <div className="max-w-4xl mx-auto">
            <ParkingSpotReminder
              spot={spot}
              onSaveSpot={(s) => setSpot(s)}
              onClearSpot={() => setSpot(null)}
              entryTime={entryTime}
            />
          </div>
        )}

        {/* TAB 3: HISTORY */}
        {activeTab === 'history' && (
          <div className="max-w-4xl mx-auto">
            <HistoryList
              history={history}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
            />
          </div>
        )}

        {/* TAB 4: TARIFFS MANAGEMENT */}
        {activeTab === 'tariffs' && (
          <div className="max-w-4xl mx-auto">
            <TariffManager
              tariffs={tariffs}
              selectedTariffId={selectedTariff?.id || ''}
              onSelectTariff={(t) => {
                setSelectedTariff(t);
                setActiveTab('calculator');
              }}
              onSaveTariff={handleSaveTariff}
              onDeleteTariff={handleDeleteTariff}
              onClearAllTariffs={handleClearAllTariffs}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 mt-12 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Calculo de Estacionamento &bull; Funciona Offline</span>
          </div>

          <div className="font-medium text-slate-700 dark:text-slate-300">
            © 2026 João Filipe Pericão. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      {/* PWA Installation Modal */}
      <PwaInstallGuideModal
        isOpen={showInstallGuideModal}
        onClose={() => setShowInstallGuideModal(false)}
        canInstallPwaDirectly={!!pwaPrompt}
        onTriggerInstall={handleInstallPwa}
      />
    </div>
  );
}
