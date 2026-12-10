import React, { useState } from 'react';
import { ParkingHistoryItem } from '../types';
import { formatCurrency, formatFriendlyDate } from '../utils/calculator';
import { History, Trash2, Download, Search, Calendar, Clock, Euro, Car, FileSpreadsheet } from 'lucide-react';

interface HistoryListProps {
  history: ParkingHistoryItem[];
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  history,
  onDeleteHistoryItem,
  onClearHistory
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = history.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(term) ||
      item.tariffName.toLowerCase().includes(term) ||
      (item.spotLocation && item.spotLocation.toLowerCase().includes(term))
    );
  });

  // Calculate totals
  const totalCostOverall = history.reduce((acc, item) => acc + item.totalCost, 0);
  const totalParkingsCount = history.length;

  // Export CSV
  const handleExportCsv = () => {
    if (history.length === 0) return;

    const headers = ['Data Entrada', 'Data Saída', 'Duração (hh:mm:ss)', 'Valor (€)', 'Tarifário', 'Local/Lugar'];
    const rows = history.map((item) => [
      `"${new Date(item.entryTime).toLocaleString('pt-PT')}"`,
      `"${new Date(item.exitTime).toLocaleString('pt-PT')}"`,
      `"${item.durationHms}"`,
      `"${item.totalCost.toFixed(2)}"`,
      `"${item.tariffName}"`,
      `"${item.spotLocation || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `historico_estacionamento_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (history.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-10 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
          <History className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Sem Histórico de Estacionamento</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Calcule um tempo de estacionamento na calculadora e clique em "Guardar no Histórico" para consultar os seus registos anteriores aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Euro className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Total Gasto Acumulado</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalCostOverall)}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Total de Estacionamentos</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {totalParkingsCount} registos
            </span>
          </div>
        </div>
      </div>

      {/* Main List Box */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        {/* Header bar with actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-700">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por nome, tarifário ou local..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/80 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>

            <button
              onClick={onClearHistory}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/80 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Limpar Tudo</span>
            </button>
          </div>
        </div>

        {/* History Item Cards */}
        <div className="space-y-3">
          {filteredHistory.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-6">
              Nenhum registo encontrado para a pesquisa "{searchTerm}".
            </p>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-base">
                      {item.title}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      {item.tariffName}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      {formatFriendlyDate(new Date(item.entryTime))} → {formatFriendlyDate(new Date(item.exitTime))}
                    </span>
                    <span className="flex items-center gap-1 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      {item.durationHms}
                    </span>
                    {item.spotLocation && (
                      <span className="text-slate-600 dark:text-slate-400">
                        📍 {item.spotLocation}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-200 dark:border-slate-800">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Total</span>
                    <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                      {formatCurrency(item.totalCost)}
                    </span>
                  </div>

                  <button
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                    title="Apagar registo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
