import { Tariff } from '../types';

export const PRESET_TARIFFS: Tariff[] = [
  {
    id: 'preset-estacionamento-padrao',
    name: 'Tarifário de Estacionamento',
    description: '1ª fração (0,40€) | 2ª a 4ª fração (0,30€) | 1h a 5h (0,20€/15m) | +5h (0,40€/15m) | Máx. Diário: 20,00€',
    freeMinutes: 0,
    rateType: 'custom_tiers',
    rateValue: 0.40,
    maxDailyCap: 20.00,
    currency: '€',
    isDefault: true,
    customTiers: [
      {
        id: 't1',
        label: '1ª Fração (15 min)',
        uptoFractions: 1,
        fractionMinutes: 15,
        price: 0.40
      },
      {
        id: 't2',
        label: '2ª Fração (15 min)',
        uptoFractions: 1,
        fractionMinutes: 15,
        price: 0.30
      },
      {
        id: 't3',
        label: '3ª Fração (15 min)',
        uptoFractions: 1,
        fractionMinutes: 15,
        price: 0.30
      },
      {
        id: 't4',
        label: '4ª Fração (15 min)',
        uptoFractions: 1,
        fractionMinutes: 15,
        price: 0.30
      },
      {
        id: 't5',
        label: '1h até 5h (frações de 15 min)',
        uptoFractions: 16,
        fractionMinutes: 15,
        price: 0.20
      },
      {
        id: 't6',
        label: 'Após 5h (frações de 15 min)',
        uptoFractions: 0,
        fractionMinutes: 15,
        price: 0.40
      }
    ]
  }
];


