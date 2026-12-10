import React, { useState } from 'react';
import { CalculationResult, Tariff } from '../types';
import { formatCurrency } from '../utils/calculator';
import { Clock, Euro, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Save, MapPin, Coins, Info } from 'lucide-react';

interface ResultCardProps {
  result: CalculationResult;
  selectedTariff: Tariff;
  isLive: boolean;
  onSaveToHistory: () => void;
  onSetSpotReminder: () => void;
  savedToHistory: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  selectedTariff,
  isLive,
  onSaveToHistory,
  onSetSpotReminder,
  savedToHistory
}) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showCoins, setShowCoins] = useState(false);

  if (result.isInvalidRange) {
    return (
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-6 text-amber-800 dark:text-amber-200 flex items-start gap-3">
        <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-base mb-1">Atenção às Datas e Horas</h3>
          <p className="text-sm opacity-90">{result.errorMessage || 'Verifique as horas de entrada e saída indicadas.'}</p>
        </div>
      </div>
    );
  }

  // Calculate suggested coins for cash payments (e.g., parquímetro)
  const calculateCoinBreakdown = (total: number) => {
    let amountCents = Math.round(total * 100);
    const coins = [
      { label: '2,00 €', val: 200 },
      { label: '1,00 €', val: 100 },
      { label: '0,50 €', val: 50 },
      { label: '0,20 €', val: 20 },
      { label: '0,10 €', val: 10 },
      { label: '0,05 €', val: 5 }
    ];

    const resultCoins: { label: string; count: number }[] = [];
    for (const coin of coins) {
      if (amountCents >= coin.val) {
        const count = Math.floor(amountCents / coin.val);
        amountCents %= coin.val;
        resultCoins.push({ label: coin.label, count });
      }
    }
    return resultCoins;
  };

  const coinList = calculateCoinBreakdown(result.totalCost);

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-sm overflow-hidden transition-all">
      {/* Top Banner - Main Highlights */}
      <div className="p-6 sm:p-8 bg-linear-to-br from-blue-600 to-indigo-700 text-white relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          {/* Duration Section (hh:mm:ss) */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-100 text-xs sm:text-sm font-medium">
              <Clock className="w-4 h-4 text-blue-200" />
              <span>Tempo de Estacionamento</span>
            </div>

            {/* Prominent HH:MM:SS result */}
            <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white drop-shadow-xs">
              {result.formattedHms}
            </div>

            <p className="text-xs text-blue-100/90 font-medium pt-0.5">
              {result.days > 0 ? `${result.days} dia(s), ` : ''}
              {result.hours}h {result.minutes}m {result.seconds}s acumulados
            </p>
          </div>

          {/* Divider line for mobile */}
          <div className="h-px w-full bg-white/20 sm:hidden" />

          {/* Cost Section (€) */}
          <div className="sm:text-right space-y-1">
            <div className="flex items-center sm:justify-end gap-1.5 text-blue-100 text-xs sm:text-sm font-medium">
              <Euro className="w-4 h-4 text-blue-200" />
              <span>Valor Total a Pagar</span>
            </div>

            <div className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {formatCurrency(result.totalCost, selectedTariff.currency)}
            </div>

            <p className="text-xs text-blue-100/90 font-medium">
              Tarifário: <span className="font-semibold text-white">{selectedTariff.name}</span>
              {selectedTariff.maxDailyCap && selectedTariff.maxDailyCap > 0 && (
                <span className="block sm:inline text-blue-200 text-[11px] font-normal sm:ml-1">
                  (Máx: {formatCurrency(selectedTariff.maxDailyCap, selectedTariff.currency)}/24h)
                </span>
              )}
            </p>
            {result.breakdown.some(b => b.type === 'cap') && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 text-[11px] font-semibold">
                  Tecto do Parque Respeitado
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Bar / Toggles */}
      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
        >
          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>{showBreakdown ? 'Ocultar Detalhes do Cálculo' : 'Ver Detalhes das Frações'}</span>
          {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setShowCoins(!showCoins)}
          className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
        >
          <Coins className="w-4 h-4 text-amber-500" />
          <span>{showCoins ? 'Ocultar Moedas' : 'Moedas p/ Parquímetro'}</span>
        </button>
      </div>

      {/* Detailed Fraction Breakdown Drawer */}
      {showBreakdown && (
        <div className="p-5 bg-slate-50/50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-700/60 space-y-2.5 text-xs sm:text-sm">
          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <span>Discriminação do Valor por Frações de 15 Minutos</span>
          </h4>
          {result.breakdown.length === 0 ? (
            <p className="text-slate-500">Sem cobrança para este período.</p>
          ) : (
            <div className="space-y-1.5">
              {result.breakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 shadow-2xs"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{item.title}</span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}



      {/* Optional Coins Suggestion Panel */}
      {showCoins && (
        <div className="p-4 bg-amber-50/60 dark:bg-amber-950/20 border-b border-amber-200/60 dark:border-amber-900/40 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-300 mb-2">
            <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Combinação sugerida de moedas para o parquímetro:</span>
          </div>
          {coinList.length === 0 ? (
            <p className="text-slate-600 dark:text-slate-400">Estacionamento gratuito (0,00 €).</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {coinList.map((c, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-800/80 text-amber-900 dark:text-amber-200 font-medium px-2.5 py-1 rounded-lg shadow-2xs"
                >
                  <span className="font-bold text-amber-600 dark:text-amber-400">{c.count}x</span> {c.label}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
