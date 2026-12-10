import React, { useState, useEffect } from 'react';
import { SpotReminder } from '../types';
import { MapPin, Bell, Clock, Trash2, Save, Car, Check, AlertTriangle } from 'lucide-react';

interface ParkingSpotReminderProps {
  spot: SpotReminder | null;
  onSaveSpot: (spot: SpotReminder) => void;
  onClearSpot: () => void;
  entryTime?: Date;
}

export const ParkingSpotReminder: React.FC<ParkingSpotReminderProps> = ({
  spot,
  onSaveSpot,
  onClearSpot,
  entryTime
}) => {
  const [locationName, setLocationName] = useState(spot?.locationName || '');
  const [spotNumber, setSpotNumber] = useState(spot?.spotNumber || '');
  const [floor, setFloor] = useState(spot?.floor || '');
  const [notes, setNotes] = useState(spot?.notes || '');
  const [timerHours, setTimerHours] = useState('2');
  const [timerMinutes, setTimerMinutes] = useState('0');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Remaining time for countdown
  const [timeRemainingStr, setTimeRemainingStr] = useState<string>('');
  const [isExpired, setIsExpired] = useState<boolean>(false);

  useEffect(() => {
    if (spot) {
      setLocationName(spot.locationName || '');
      setSpotNumber(spot.spotNumber || '');
      setFloor(spot.floor || '');
      setNotes(spot.notes || '');
    }
  }, [spot]);

  // Countdown timer effect
  useEffect(() => {
    if (!spot || !spot.timerAlertTime) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(spot.timerAlertTime!).getTime();
      const diffSecs = Math.floor((target - now) / 1000);

      if (diffSecs <= 0) {
        setTimeRemainingStr('00:00:00 - TEMPO ESGOTADO!');
        setIsExpired(true);
      } else {
        setIsExpired(false);
        const h = Math.floor(diffSecs / 3600);
        const m = Math.floor((diffSecs % 3600) / 60);
        const s = diffSecs % 60;
        setTimeRemainingStr(
          `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [spot]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    let alertIso: string | undefined = undefined;
    const hrs = parseInt(timerHours) || 0;
    const mins = parseInt(timerMinutes) || 0;

    if (hrs > 0 || mins > 0) {
      const alertDate = new Date();
      alertDate.setHours(alertDate.getHours() + hrs);
      alertDate.setMinutes(alertDate.getMinutes() + mins);
      alertIso = alertDate.toISOString();
    }

    const newSpot: SpotReminder = {
      locationName: locationName || 'Estacionamento sem nome',
      spotNumber,
      floor,
      notes,
      entryTime: entryTime ? entryTime.toISOString() : new Date().toISOString(),
      timerAlertTime: alertIso
    };

    onSaveSpot(newSpot);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Active Spot Card Display */}
      {spot && (
        <div className={`p-6 rounded-2xl border shadow-xs transition-all ${
          isExpired
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            : 'bg-linear-to-br from-blue-900 to-slate-900 text-white border-blue-800'
        }`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
                <Car className="w-4 h-4 text-blue-400" />
                <span>Carro Estacionado</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                {spot.locationName}
              </h3>
            </div>

            <button
              onClick={onClearSpot}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
              title="Remover registo de lugar"
            >
              <Trash2 className="w-5 h-5 text-rose-400" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 pt-4 border-t border-white/10 text-xs sm:text-sm">
            {spot.floor && (
              <div className="bg-white/10 rounded-xl p-3">
                <span className="text-white/60 block text-[11px]">Piso / Zona</span>
                <span className="font-bold text-white text-base">{spot.floor}</span>
              </div>
            )}
            {spot.spotNumber && (
              <div className="bg-white/10 rounded-xl p-3">
                <span className="text-white/60 block text-[11px]">Número do Lugar</span>
                <span className="font-bold text-white text-base">{spot.spotNumber}</span>
              </div>
            )}
            {spot.notes && (
              <div className="col-span-2 sm:col-span-1 bg-white/10 rounded-xl p-3">
                <span className="text-white/60 block text-[11px]">Notas de Ponto de Referência</span>
                <span className="font-medium text-white line-clamp-2">{spot.notes}</span>
              </div>
            )}
          </div>

          {/* Countdown timer if set */}
          {spot.timerAlertTime && (
            <div className={`p-4 rounded-xl flex items-center justify-between gap-3 ${
              isExpired ? 'bg-rose-600 text-white' : 'bg-blue-600/80 text-white'
            }`}>
              <div className="flex items-center gap-2">
                {isExpired ? <AlertTriangle className="w-5 h-5 animate-bounce" /> : <Bell className="w-5 h-5" />}
                <span className="text-xs sm:text-sm font-semibold">
                  {isExpired ? 'Tempo limite esgotado!' : 'Tempo restante até limite:'}
                </span>
              </div>
              <div className="text-lg sm:text-xl font-mono font-bold tracking-tight">
                {timeRemainingStr}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Form to set/update spot */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-700">
          <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {spot ? 'Atualizar Localização do Carro' : 'Marcar Onde Estacionou'}
          </h2>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nome do Parque / Rua
              </label>
              <input
                type="text"
                placeholder="Ex: Parque Central, Zona Azul Marquês"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Piso / Zona
              </label>
              <input
                type="text"
                placeholder="Ex: Piso -2 Verde"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Número do Lugar
              </label>
              <input
                type="text"
                placeholder="Ex: 142 ou B-12"
                value={spotNumber}
                onChange={(e) => setSpotNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Notas / Ponto de Referência
              </label>
              <input
                type="text"
                placeholder="Ex: Perto do elevador 3, saída Norte"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Alarm setup */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              <Bell className="w-4 h-4 text-amber-500" />
              <span>Temporizador de Contagem Decrescente / Alerta</span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Defina a duração do ticket/parquímetro para ver a contagem decrescente em tempo real.
            </p>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="48"
                  value={timerHours}
                  onChange={(e) => setTimerHours(e.target.value)}
                  className="w-16 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-center font-bold text-sm"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">horas</span>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={timerMinutes}
                  onChange={(e) => setTimerMinutes(e.target.value)}
                  className="w-16 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-center font-bold text-sm"
                />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">minutos</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {savedSuccess && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-4 h-4" />
                Guardado com sucesso!
              </span>
            )}

            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Registo</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
