export type RateType = 'per_15min' | 'per_30min' | 'per_hour' | 'exact_minute' | 'custom_tiers';

export interface CustomTier {
  id: string;
  label?: string; // e.g. "1ª Fração", "2ª Fração", "Frações seguintes"
  uptoMinutes?: number; // e.g., 60 for 1st hour, 15 for 1st fraction. 0 for infinite/remaining
  uptoFractions?: number; // e.g., 1 fraction, 2 fractions, 0 or undefined for remaining/unlimited
  fractionMinutes?: number; // duration of 1 fraction in minutes (e.g. 15, 30, 60)
  price: number; // e.g., €0.30
  isRatePerHour?: boolean;
}

export interface Tariff {
  id: string;
  name: string;
  description?: string;
  freeMinutes: number; // e.g., 15
  rateType: RateType;
  rateValue: number; // price per fraction or per hour (€)
  maxDailyCap?: number; // max cost per 24h (€)
  customTiers?: CustomTier[];
  currency: string;
  isDefault?: boolean;
  isCustom?: boolean;
}

export interface CalculationBreakdownItem {
  title: string;
  value: string;
  type?: 'info' | 'discount' | 'charge' | 'cap';
}

export interface CalculationResult {
  durationMs: number;
  totalSeconds: number;
  totalMinutes: number;
  totalHoursDecimal: number;
  formattedHms: string; // "hh:mm:ss"
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalCost: number;
  chargeableMinutes: number;
  freeMinutesApplied: number;
  breakdown: CalculationBreakdownItem[];
  isInvalidRange: boolean;
  errorMessage?: string;
}

export interface ParkingHistoryItem {
  id: string;
  title: string;
  entryTime: string; // ISO string
  exitTime: string; // ISO string
  durationHms: string;
  totalCost: number;
  tariffName: string;
  tariffId: string;
  spotLocation?: string;
  notes?: string;
  createdAt: string;
}

export interface SpotReminder {
  locationName: string;
  spotNumber: string;
  floor: string;
  notes: string;
  entryTime?: string;
  timerAlertTime?: string; // ISO string when timer expires
}
