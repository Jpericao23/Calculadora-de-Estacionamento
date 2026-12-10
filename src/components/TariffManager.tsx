import React, { useState } from 'react';
import { Tariff, RateType, CustomTier } from '../types';
import { formatCurrency } from '../utils/calculator';
import { Settings, Plus, Trash2, Edit3, Check, X, Shield, Clock, Layers, ListPlus, Sparkles, HelpCircle } from 'lucide-react';

interface TariffManagerProps {
  tariffs: Tariff[];
  selectedTariffId: string;
  onSelectTariff: (t: Tariff) => void;
  onSaveTariff: (t: Tariff) => void;
  onDeleteTariff: (id: string) => void;
  onClearAllTariffs: () => void;
}

const DEFAULT_FRACTION_TIERS: CustomTier[] = [
  {
    id: 'f1',
    label: '1ª Fração (15 min)',
    uptoFractions: 1,
    fractionMinutes: 15,
    price: 0.40
  },
  {
    id: 'f2',
    label: '2ª Fração (15 min)',
    uptoFractions: 1,
    fractionMinutes: 15,
    price: 0.30
  },
  {
    id: 'f3',
    label: '3ª Fração (15 min)',
    uptoFractions: 1,
    fractionMinutes: 15,
    price: 0.30
  },
  {
    id: 'f4',
    label: '4ª Fração (15 min)',
    uptoFractions: 1,
    fractionMinutes: 15,
    price: 0.30
  },
  {
    id: 'f5',
    label: '1h até 5h (frações de 15 min)',
    uptoFractions: 16,
    fractionMinutes: 15,
    price: 0.20
  },
  {
    id: 'f6',
    label: 'Após 5h (frações de 15 min)',
    uptoFractions: 0,
    fractionMinutes: 15,
    price: 0.40
  }
];

export const TariffManager: React.FC<TariffManagerProps> = ({
  tariffs,
  selectedTariffId,
  onSelectTariff,
  onSaveTariff,
  onDeleteTariff,
  onClearAllTariffs
}) => {
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(tariffs.length === 0);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [freeMinutes, setFreeMinutes] = useState('0');
  const [rateType, setRateType] = useState<RateType>('per_15min');
  const [rateValue, setRateValue] = useState('0.30');
  const [maxDailyCap, setMaxDailyCap] = useState('');

  // Multi-fraction states
  const [useMultipleFractions, setUseMultipleFractions] = useState<boolean>(false);
  const [baseFractionMins, setBaseFractionMins] = useState<number>(15);
  const [fractionTiers, setFractionTiers] = useState<CustomTier[]>(DEFAULT_FRACTION_TIERS);

  const openNewModal = () => {
    setIsCreatingNew(true);
    setEditingTariff(null);
    setName('');
    setDescription('');
    setFreeMinutes('0');
    setRateType('per_15min');
    setRateValue('0.30');
    setMaxDailyCap('');
    setUseMultipleFractions(false);
    setBaseFractionMins(15);
    setFractionTiers(DEFAULT_FRACTION_TIERS);
  };

  const startEditing = (t: Tariff) => {
    setIsCreatingNew(false);
    setEditingTariff(t);
    setName(t.name);
    setDescription(t.description || '');
    setFreeMinutes(String(t.freeMinutes || 0));
    setRateType(t.rateType);
    setRateValue(String(t.rateValue || 0));
    setMaxDailyCap(t.maxDailyCap ? String(t.maxDailyCap) : '');

    if (t.customTiers && t.customTiers.length > 0) {
      setUseMultipleFractions(true);
      setFractionTiers(t.customTiers.map(tier => ({ ...tier })));
      if (t.customTiers[0]?.fractionMinutes) {
        setBaseFractionMins(t.customTiers[0].fractionMinutes);
      }
    } else {
      setUseMultipleFractions(false);
      setFractionTiers(DEFAULT_FRACTION_TIERS);
    }
  };

  const handleAddFractionTier = () => {
    const nextIdx = fractionTiers.length + 1;
    const newTier: CustomTier = {
      id: `f-${Date.now()}`,
      label: `${nextIdx}ª Fração / Escalão`,
      uptoFractions: 1,
      fractionMinutes: baseFractionMins,
      price: 0.20
    };
    setFractionTiers([...fractionTiers, newTier]);
  };

  const handleRemoveFractionTier = (id: string) => {
    if (fractionTiers.length <= 1) return;
    setFractionTiers(fractionTiers.filter(f => f.id !== id));
  };

  const handleUpdateFractionTier = (id: string, field: keyof CustomTier, value: any) => {
    setFractionTiers(fractionTiers.map(f => {
      if (f.id === id) {
        return { ...f, [field]: value };
      }
      return f;
    }));
  };

  const handleSetBaseFractionMins = (mins: number) => {
    setBaseFractionMins(mins);
    setFractionTiers(fractionTiers.map(f => ({
      ...f,
      fractionMinutes: mins
    })));
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const validCustomTiers = useMultipleFractions ? fractionTiers.map(t => ({
      ...t,
      fractionMinutes: t.fractionMinutes || baseFractionMins,
      price: Number(t.price) || 0,
      uptoFractions: Number(t.uptoFractions) || 0
    })) : undefined;

    const tariffToSave: Tariff = {
      id: editingTariff ? editingTariff.id : `custom-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || undefined,
      freeMinutes: parseInt(freeMinutes) || 0,
      rateType: useMultipleFractions ? 'custom_tiers' : rateType,
      rateValue: useMultipleFractions && validCustomTiers && validCustomTiers.length > 0 ? validCustomTiers[0].price : (parseFloat(rateValue) || 0),
      maxDailyCap: maxDailyCap ? parseFloat(maxDailyCap) : undefined,
      customTiers: validCustomTiers,
      currency: '€',
      isCustom: true
    };

    onSaveTariff(tariffToSave);
    setEditingTariff(null);
    setIsCreatingNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Gestão de Tarifários de Estacionamento</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure as regras do seu tarifário único ou parquímetros da sua zona.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {tariffs.length > 0 && (
              <button
                type="button"
                onClick={onClearAllTariffs}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-semibold transition-colors"
                title="Remover todos os tarifários existentes"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover Todos</span>
              </button>
            )}

            <button
              onClick={openNewModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Tarifário</span>
            </button>
          </div>
        </div>

        {/* Modal / Inline Editor Form */}
        {(isCreatingNew || editingTariff) && (
          <form
            onSubmit={handleSaveSubmit}
            className="p-5 bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-blue-200/60 dark:border-blue-800/60">
              <h3 className="font-bold text-sm sm:text-base text-blue-900 dark:text-blue-200">
                {isCreatingNew ? 'Criar Novo Tarifário Personalizado' : `Editar: ${editingTariff?.name}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingNew(false);
                  setEditingTariff(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nome do Tarifário / Parque *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Parquímetro Rua Direita, Parque Shopping"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Descrição / Notas
                </label>
                <input
                  type="text"
                  placeholder="Ex: Zona de tarifa média, máximo 2h"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-blue-200/60 dark:border-blue-800/60">
              {/* Pricing Structure Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-blue-200 dark:border-blue-800">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Estrutura de Preço do Tarifário
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Escolha entre uma taxa única constante ou descriminar valores diferentes por fração.
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => setUseMultipleFractions(false)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      !useMultipleFractions
                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Preço Único Constant
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseMultipleFractions(true)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      useMultipleFractions
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    Várias Frações (Preços Diferentes)
                  </button>
                </div>
              </div>

              {/* Single Price Form Fields */}
              {!useMultipleFractions ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Minutos Grátis Iniciais
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={freeMinutes}
                      onChange={(e) => setFreeMinutes(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Modo de Cálculo
                    </label>
                    <select
                      value={rateType}
                      onChange={(e) => setRateType(e.target.value as RateType)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500 font-medium"
                    >
                      <option value="per_15min">Por cada fração de 15 minutos</option>
                      <option value="per_30min">Por cada fração de 30 minutos</option>
                      <option value="per_hour">Por cada hora (ou fração de hora)</option>
                      <option value="exact_minute">Ao minuto exato (€/hora)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Preço por Fração / Hora (€) *
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      required
                      placeholder="0.30"
                      value={rateValue}
                      onChange={(e) => setRateValue(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ) : (
                /* Multi-Fraction Tier Discriminated Fields */
                <div className="space-y-4 bg-white dark:bg-slate-900/80 p-4 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        Discriminação de Preço por Fração / Escalão
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Defina o valor para a 1ª fração, 2ª fração e frações seguintes.
                      </p>
                    </div>

                    {/* Base Fraction selector */}
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                      <span>Duração da fração base:</span>
                      <div className="flex items-center gap-1">
                        {[15, 30, 60].map((mins) => (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => handleSetBaseFractionMins(mins)}
                            className={`px-2 py-1 rounded-md text-xs font-bold transition-all ${
                              baseFractionMins === mins
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {mins === 60 ? '1 Horas' : `${mins} min`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Minutos grátis no modo multi-fração */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Minutos Grátis Iniciais
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={freeMinutes}
                        onChange={(e) => setFreeMinutes(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* List of fraction tiers */}
                  <div className="space-y-2.5">
                    {fractionTiers.map((tier, index) => (
                      <div
                        key={tier.id}
                        className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                      >
                        <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>

                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {/* Label */}
                          <div className="space-y-0.5">
                            <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              Descrição da Fração
                            </label>
                            <input
                              type="text"
                              value={tier.label || ''}
                              onChange={(e) => handleUpdateFractionTier(tier.id, 'label', e.target.value)}
                              placeholder={`Ex: ${index + 1}ª Fração (${baseFractionMins} min)`}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                            />
                          </div>

                          {/* Number of fractions in tier */}
                          <div className="space-y-0.5">
                            <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              Nº de Frações
                            </label>
                            <select
                              value={tier.uptoFractions || 0}
                              onChange={(e) => handleUpdateFractionTier(tier.id, 'uptoFractions', Number(e.target.value))}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                            >
                              <option value={1}>1 fração ({baseFractionMins} min)</option>
                              <option value={2}>2 frações ({baseFractionMins * 2} min)</option>
                              <option value={3}>3 frações ({baseFractionMins * 3} min)</option>
                              <option value={4}>4 frações ({baseFractionMins * 4} min)</option>
                              <option value={0}>Sem Limite (Restantes Frações)</option>
                            </select>
                          </div>

                          {/* Price */}
                          <div className="space-y-0.5">
                            <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              Preço p/ Fração (€)
                            </label>
                            <input
                              type="number"
                              step="0.05"
                              min="0"
                              value={tier.price}
                              onChange={(e) => handleUpdateFractionTier(tier.id, 'price', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-blue-600 dark:text-blue-400"
                            />
                          </div>
                        </div>

                        {/* Remove Row Button */}
                        {fractionTiers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveFractionTier(tier.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg self-center shrink-0 transition-colors"
                            title="Remover fração"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleAddFractionTier}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
                  >
                    <ListPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Adicionar Mais Uma Fração / Escalão</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tecto Máximo Diário (€ / 24 Horas) - Opcional
              </label>
              <input
                type="number"
                step="0.50"
                min="0"
                placeholder="Ex: 15.00 (deixe em branco se não houver limite)"
                value={maxDailyCap}
                onChange={(e) => setMaxDailyCap(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreatingNew(false);
                  setEditingTariff(null);
                }}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                Guardar Tarifário
              </button>
            </div>
          </form>
        )}

        {/* Existing Tariffs Cards */}
        {tariffs.length === 0 ? (
          <div className="text-center py-8 px-4 border-2 border-dashed border-slate-200 dark:border-slate-700/80 rounded-2xl space-y-3">
            <Settings className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
            <div className="space-y-1">
              <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                Nenhum tarifário registado
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Todos os tarifários foram removidos. Clique no botão acima para criar o seu tarifário único.
              </p>
            </div>
            {!isCreatingNew && (
              <button
                type="button"
                onClick={openNewModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Tarifário Único</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tariffs.map((t) => {
              const isSelected = t.id === selectedTariffId;
              return (
                <div
                  key={t.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600'
                      : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-700/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                        {t.name}
                        {t.isDefault && (
                          <span className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded font-normal">
                            Padrão
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {t.description || `${formatCurrency(t.rateValue)} por fração/hora`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => startEditing(t)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors"
                        title="Editar tarifário"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onSelectTariff(t)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-blue-900'
                        }`}
                      >
                        {isSelected ? 'Em Uso' : 'Selecionar'}
                      </button>

                      <button
                        onClick={() => onDeleteTariff(t.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                        title="Apagar tarifário"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {t.customTiers && t.customTiers.length > 0 && (
                    <div className="mt-2.5 p-2 bg-white/60 dark:bg-slate-900/60 rounded-lg border border-slate-200/60 dark:border-slate-800 text-[11px] space-y-1">
                      <span className="font-bold text-blue-600 dark:text-blue-400 block">
                        Frações Discriminadas:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {t.customTiers.map((tier, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded text-blue-900 dark:text-blue-200 font-medium border border-blue-100 dark:border-blue-900">
                            {tier.label || `Fração ${idx + 1}`}: <strong>{formatCurrency(tier.price)}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                    <span>Isenção: <strong>{t.freeMinutes > 0 ? `${t.freeMinutes} min` : 'Sem minutos grátis'}</strong></span>
                    {!t.customTiers && <span>Valor: <strong>{formatCurrency(t.rateValue)}</strong></span>}
                    {t.maxDailyCap && <span>Máx. Diário: <strong>{formatCurrency(t.maxDailyCap)}</strong></span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
