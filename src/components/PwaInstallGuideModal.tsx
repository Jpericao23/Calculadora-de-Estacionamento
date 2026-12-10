import React from 'react';
import { X, Smartphone, Share, PlusSquare, MoreVertical, Download, CheckCircle } from 'lucide-react';

interface PwaInstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  canInstallPwaDirectly: boolean;
  onTriggerInstall: () => void;
}

export const PwaInstallGuideModal: React.FC<PwaInstallGuideModalProps> = ({
  isOpen,
  onClose,
  canInstallPwaDirectly,
  onTriggerInstall
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-md shadow-blue-500/20 shrink-0">
            P
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Como Instalar no Telemóvel (PWA)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transforme esta aplicação num ícone no seu ecrã principal sem ir à App Store ou Play Store.
            </p>
          </div>
        </div>

        {canInstallPwaDirectly && (
          <div className="p-4 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-2xl text-center space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-blue-900 dark:text-blue-200">
              O seu navegador suporta a instalação direta num clique!
            </p>
            <button
              onClick={() => {
                onTriggerInstall();
                onClose();
              }}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              <span>Instalar Agora no Ecrã Principal</span>
            </button>
          </div>
        )}

        {/* Step by step for iPhone (iOS Safari) */}
        <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-500" />
            No iPhone / iPad (Safari)
          </h4>
          <ol className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 pl-2">
            <li className="flex items-start gap-2">
              <span className="font-bold text-blue-600 dark:text-blue-400">1.</span>
              <span>Abra esta página no navegador <strong>Safari</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-blue-600 dark:text-blue-400">2.</span>
              <span className="flex items-center gap-1 flex-wrap">
                Toque no botão de <strong>Partilhar</strong>
                <Share className="w-4 h-4 text-blue-500 inline" />
                na barra inferior do Safari.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-blue-600 dark:text-blue-400">3.</span>
              <span className="flex items-center gap-1 flex-wrap">
                Deslize para baixo e selecione <strong>Adicionar ao Ecrã Principal</strong>
                <PlusSquare className="w-4 h-4 text-blue-500 inline" />.
              </span>
            </li>
          </ol>
        </div>

        {/* Step by step for Android (Chrome) */}
        <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-500" />
            No Android (Chrome / Edge / Samsung Internet)
          </h4>
          <ol className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2 pl-2">
            <li className="flex items-start gap-2">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">1.</span>
              <span>Abra esta página no <strong>Google Chrome</strong> ou navegador Android.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">2.</span>
              <span className="flex items-center gap-1 flex-wrap">
                Toque nos três pontos do menu
                <MoreVertical className="w-4 h-4 text-slate-500 inline" />
                no canto superior direito.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">3.</span>
              <span>Selecione <strong>Instalar Aplicação</strong> ou <strong>Adicionar ao Ecrã Inicial</strong>.</span>
            </li>
          </ol>
        </div>

        <div className="pt-2 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm"
          >
            Entendido! Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
