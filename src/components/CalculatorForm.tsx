import React from 'react';
import { Tariff } from '../types';
import { formatForDatetimeInput, formatPtDateTime } from '../utils/calculator';
import { Clock, Calendar, RefreshCw, RotateCcw, Settings, Plus, Play, Pause, Zap } from 'lucide-react';

interface CalculatorFormProps {
  entryTime: Date | null;
  setEntryTime: (d: Date | null) => void;
  exitTime: Date | null;
  setExitTime: (d: Date | null) => void;
  isLive: boolean;
  setIsLive: (val: boolean) => void;
  selectedTariff: Tariff;
  setSelectedTariff: (t: Tariff) => void;
  tariffs: Tariff[];
  onOpenNewTariffModal: () => void;
}

const DateTime24Picker: React.FC<{
  value: Date | null;
  onChange: (d: Date | null) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled }) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  
  const isValid = value !== null && value !== undefined && !isNaN(value.getTime());
  const dateStr = isValid ? `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}` : '';
  const hoursStr = isValid ? String(value.getHours()) : '';
  const minutesStr = isValid ? String(value.getMinutes()) : '';

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) {
      onChange(null);
      return;
    }
    const [y, m, d] = val.split('-').map(Number);
    if (!y || !m || !d) return;
    const next = isValid ? new Date(value) : new Date();
    next.setFullYear(y, m - 1, d);
    if (!isValid) {
      next.setHours(12, 0, 0, 0);
    }
    onChange(next);
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '') {
      return;
    }
    const h = parseInt(val, 10);
    const next = isValid ? new Date(value) : new Date();
    next.setHours(h);
    if (!isValid) {
      next.setMinutes(0, 0, 0);
    }
    onChange(next);
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '') {
      return;
    }
    const m = parseInt(val, 10);
    const next = isValid ? new Date(value) : new Date();
    next.setMinutes(m);
    if (!isValid) {
      next.setHours(12, m, 0, 0);
    }
    onChange(next);
  };

  return (
    <div className={`w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}>
      {/* Date input inside dedicated field for full visibility */}
      <div className="flex-1 min-w-[150px] flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2 shadow-2xs focus-within:ring-2 focus-within:ring-blue-500">
        <input
          type="date"
          value={dateStr}
          onChange={handleDateChange}
          disabled={disabled}
          className="w-full bg-transparent border-none text-slate-900 dark:text-white font-medium text-sm focus:outline-hidden focus:ring-0 disabled:cursor-not-allowed cursor-pointer"
        />
      </div>

      {/* Time selects inside dedicated field */}
      <div className="flex items-center justify-between sm:justify-start gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl shadow-2xs shrink-0 focus-within:ring-2 focus-within:ring-blue-500">
        <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mr-0.5" />
        <select
          value={hoursStr}
          onChange={handleHourChange}
          disabled={disabled}
          className="bg-transparent font-bold text-slate-900 dark:text-white text-sm focus:outline-hidden cursor-pointer py-0.5"
        >
          <option value="" className="bg-white dark:bg-slate-800 text-slate-400">--h</option>
          {Array.from({ length: 24 }).map((_, i) => (
            <option key={i} value={i} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              {pad(i)}h
            </option>
          ))}
        </select>
        <span className="font-bold text-slate-400 dark:text-slate-500 text-sm">:</span>
        <select
          value={minutesStr}
          onChange={handleMinuteChange}
          disabled={disabled}
          className="bg-transparent font-bold text-slate-900 dark:text-white text-sm focus:outline-hidden cursor-pointer py-0.5"
        >
          <option value="" className="bg-white dark:bg-slate-800 text-slate-400">--m</option>
          {Array.from({ length: 60 }).map((_, i) => (
            <option key={i} value={i} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              {pad(i)}m
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export const CalculatorForm: React.FC<CalculatorFormProps> = ({
  entryTime,
  setEntryTime,
  exitTime,
  setExitTime,
  isLive,
  setIsLive,
  selectedTariff,
  setSelectedTariff,
  tariffs,
  onOpenNewTariffModal
}) => {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700/60">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>Indique os Tempos de Estacionamento</span>
        </h2>
        <button
          type="button"
          onClick={() => {
            setEntryTime(null);
            setExitTime(null);
            setIsLive(false);
          }}
          title="Limpar todos os campos para nova utilização"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ENTRY TIME BOX */}
        <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Entrada (Início)</span>
            </label>
          </div>

          <DateTime24Picker
            value={entryTime}
            onChange={setEntryTime}
          />
        </div>

        {/* EXIT TIME BOX */}
        <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Saída (Fim)</span>
            </label>
          </div>

          <DateTime24Picker
            value={exitTime}
            onChange={(d) => {
              setExitTime(d);
              setIsLive(false);
            }}
          />
        </div>
      </div>


    </div>
  );
};
