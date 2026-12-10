import { Tariff, CalculationResult, CalculationBreakdownItem } from '../types';

/**
 * Format currency value to Portuguese locale format (e.g. 1,50 €)
 */
export function formatCurrency(amount: number, currency = '€'): string {
  const safeAmount = isNaN(amount) || amount < 0 ? 0 : amount;
  return safeAmount.toLocaleString('pt-PT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' ' + currency;
}

export function formatPtDateTime(date: Date): string {
  if (!date || isNaN(date.getTime())) return '--/--/---- --:--';
  const pad = (num: number) => String(num).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

/**
 * Format date to datetime-local input string format (YYYY-MM-DDTHH:mm)
 */
export function formatForDatetimeInput(date: Date): string {
  const pad = (num: number) => String(num).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Format date for friendly display (ex: "26 de Julho às 14:30")
 */
export function formatFriendlyDate(date: Date): string {
  return date.toLocaleString('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function computeRawCostForMins(chargeableMins: number, tariff: Tariff): { rawCost: number; items: CalculationBreakdownItem[] } {
  const items: CalculationBreakdownItem[] = [];
  let rawCost = 0;

  if (chargeableMins <= 0) {
    return { rawCost: 0, items: [] };
  }

  if (tariff.customTiers && tariff.customTiers.length > 0) {
    let remainingMinsToBill = chargeableMins;
    let tierIndex = 0;

    for (const tier of tariff.customTiers) {
      if (remainingMinsToBill <= 0) break;

      tierIndex++;
      const fracMins = tier.fractionMinutes || (tariff.rateType === 'per_30min' ? 30 : tariff.rateType === 'per_hour' ? 60 : 15);

      let tierMaxMins = Infinity;
      if (tier.uptoFractions && tier.uptoFractions > 0) {
        tierMaxMins = tier.uptoFractions * fracMins;
      } else if (tier.uptoMinutes && tier.uptoMinutes > 0) {
        tierMaxMins = tier.uptoMinutes;
      }

      const minsInThisTier = Math.min(remainingMinsToBill, tierMaxMins);

      let tierCost = 0;
      if (tier.isRatePerHour) {
        const hoursInTier = Math.ceil(minsInThisTier / 60);
        tierCost = hoursInTier * tier.price;
        items.push({
          title: tier.label || `Escalão ${tierIndex} (${minsInThisTier} min)`,
          value: `${hoursInTier}h × ${formatCurrency(tier.price)} = ${formatCurrency(tierCost)}`,
          type: 'charge'
        });
      } else {
        const fractionsInTier = Math.ceil(minsInThisTier / fracMins);
        tierCost = fractionsInTier * tier.price;
        const defaultTitle = `Escalão ${tierIndex} (${minsInThisTier} min)`;
        items.push({
          title: tier.label || defaultTitle,
          value: `${fractionsInTier} fração(ões) de ${fracMins}m × ${formatCurrency(tier.price)} = ${formatCurrency(tierCost)}`,
          type: 'charge'
        });
      }

      rawCost += tierCost;
      remainingMinsToBill -= minsInThisTier;
    }
  } else if (tariff.rateType === 'per_15min') {
    const fractions15 = Math.ceil(chargeableMins / 15);
    rawCost = fractions15 * tariff.rateValue;
    items.push({
      title: 'Cálculo por Fração de 15 Minutos',
      value: `${fractions15} fração(ões) (${chargeableMins} min) × ${formatCurrency(tariff.rateValue)} = ${formatCurrency(rawCost)}`,
      type: 'charge'
    });
  } else if (tariff.rateType === 'per_30min') {
    const fractions30 = Math.ceil(chargeableMins / 30);
    rawCost = fractions30 * tariff.rateValue;
    items.push({
      title: 'Cálculo por Fração de 30 Minutos',
      value: `${fractions30} fração(ões) (${chargeableMins} min) × ${formatCurrency(tariff.rateValue)} = ${formatCurrency(rawCost)}`,
      type: 'charge'
    });
  } else if (tariff.rateType === 'per_hour') {
    const hoursToCharge = Math.ceil(chargeableMins / 60);
    rawCost = hoursToCharge * tariff.rateValue;
    items.push({
      title: 'Cálculo por Hora / Fração de Hora',
      value: `${hoursToCharge} hora(s) (${chargeableMins} min) × ${formatCurrency(tariff.rateValue)} = ${formatCurrency(rawCost)}`,
      type: 'charge'
    });
  } else if (tariff.rateType === 'exact_minute') {
    rawCost = (chargeableMins / 60) * tariff.rateValue;
    items.push({
      title: 'Cálculo Exato ao Minuto',
      value: `${chargeableMins} min a ${formatCurrency(tariff.rateValue)}/h = ${formatCurrency(rawCost)}`,
      type: 'charge'
    });
  }

  return { rawCost, items };
}

/**
 * Calculates exact duration and parking cost based on tariff settings
 */
export function calculateParking(entryDate: Date | null, exitDate: Date | null, tariff?: Tariff): CalculationResult {
  if (!entryDate || !exitDate || isNaN(entryDate.getTime()) || isNaN(exitDate.getTime())) {
    return {
      durationMs: 0,
      totalSeconds: 0,
      totalMinutes: 0,
      totalHoursDecimal: 0,
      formattedHms: '00:00:00',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalCost: 0,
      chargeableMinutes: 0,
      freeMinutesApplied: 0,
      breakdown: [],
      isInvalidRange: true,
      errorMessage: 'Selecione as datas e horas de entrada e saída.'
    };
  }

  if (!tariff) {
    return {
      durationMs: 0,
      totalSeconds: 0,
      totalMinutes: 0,
      totalHoursDecimal: 0,
      formattedHms: '00:00:00',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalCost: 0,
      chargeableMinutes: 0,
      freeMinutesApplied: 0,
      breakdown: [],
      isInvalidRange: true,
      errorMessage: 'Nenhum tarifário ativo. Crie o seu tarifário único na aba Tarifários.'
    };
  }

  const entryMs = entryDate.getTime();
  const exitMs = exitDate.getTime();
  const durationMs = exitMs - entryMs;

  if (isNaN(durationMs) || durationMs <= 0) {
    return {
      durationMs: 0,
      totalSeconds: 0,
      totalMinutes: 0,
      totalHoursDecimal: 0,
      formattedHms: '00:00:00',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalCost: 0,
      chargeableMinutes: 0,
      freeMinutesApplied: 0,
      breakdown: [],
      isInvalidRange: true,
      errorMessage: durationMs < 0 ? 'A data/hora de saída deve ser posterior à data/hora de entrada.' : 'Selecione as datas de entrada e saída.'
    };
  }

  const totalSeconds = Math.floor(durationMs / 1000);
  const totalMinutesFloat = totalSeconds / 60;
  const totalMinutesCeil = Math.ceil(totalSeconds / 60);
  const totalHoursDecimal = totalMinutesFloat / 60;

  // Time components
  const days = Math.floor(totalSeconds / 86400);
  const totalHours = Math.floor(totalSeconds / 3600);
  const remainingSecsAfterHours = totalSeconds % 3600;
  const minutes = Math.floor(remainingSecsAfterHours / 60);
  const seconds = remainingSecsAfterHours % 60;

  // Format hh:mm:ss
  const formattedHours = String(totalHours).padStart(2, '0');
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');
  const formattedHms = `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;

  const breakdown: CalculationBreakdownItem[] = [];

  // Duration Breakdown Summary
  let durationDesc = `${totalHours}h ${minutes}m ${seconds}s`;
  if (days > 0) {
    const daysHours = totalHours % 24;
    durationDesc = `${days} dia(s), ${daysHours}h ${minutes}m ${seconds}s`;
  }

  breakdown.push({
    title: 'Tempo Total Decorrido',
    value: `${formattedHms} (${durationDesc})`,
    type: 'info'
  });

  // Free minutes check
  let freeMinutesApplied = 0;
  let chargeableMinutes = totalMinutesCeil;

  if (tariff.freeMinutes > 0) {
    if (totalMinutesCeil <= tariff.freeMinutes) {
      freeMinutesApplied = totalMinutesCeil;
      chargeableMinutes = 0;

      breakdown.push({
        title: 'Período Gratuito Aplicado',
        value: `Isenção de ${tariff.freeMinutes} min (${totalMinutesCeil} min consumidos)`,
        type: 'discount'
      });

      return {
        durationMs,
        totalSeconds,
        totalMinutes: totalMinutesCeil,
        totalHoursDecimal,
        formattedHms,
        days,
        hours: totalHours,
        minutes,
        seconds,
        totalCost: 0,
        chargeableMinutes: 0,
        freeMinutesApplied,
        breakdown,
        isInvalidRange: false
      };
    } else {
      freeMinutesApplied = tariff.freeMinutes;
      chargeableMinutes = Math.max(0, totalMinutesCeil - tariff.freeMinutes);

      breakdown.push({
        title: 'Franquia Gratuita',
        value: `-${tariff.freeMinutes} min gratuitos aplicados`,
        type: 'discount'
      });
    }
  }

  // Cost calculation enforcing daily / stay maximum cap
  let finalCost = 0;
  const maxCap = tariff.maxDailyCap && tariff.maxDailyCap > 0 ? tariff.maxDailyCap : null;

  if (chargeableMinutes <= 1440) {
    // Single 24-hour cycle or less
    const { rawCost, items } = computeRawCostForMins(chargeableMinutes, tariff);
    breakdown.push(...items);

    if (maxCap !== null && rawCost > maxCap) {
      finalCost = maxCap;
      breakdown.push({
        title: 'Tecto Máximo do Parque Atingido',
        value: `Valor limite de ${formatCurrency(maxCap)} por permanência/24h respeitado (Economia de ${formatCurrency(rawCost - maxCap)})`,
        type: 'cap'
      });
    } else {
      finalCost = rawCost;
    }
  } else {
    // Multi-day stay (> 24 hours)
    const fullDays = Math.floor(chargeableMinutes / 1440);
    const partialMins = chargeableMinutes % 1440;

    const { rawCost: raw24h, items: items24h } = computeRawCostForMins(1440, tariff);
    const dayCost = maxCap !== null ? Math.min(raw24h, maxCap) : raw24h;

    breakdown.push(...items24h);

    if (maxCap !== null && raw24h > maxCap) {
      breakdown.push({
        title: 'Tecto Máximo Diário Aplicado (24h)',
        value: `Cada dia completo de 24h fica limitado ao máximo de ${formatCurrency(maxCap)}`,
        type: 'cap'
      });
    }

    let partialCost = 0;
    if (partialMins > 0) {
      const { rawCost: rawPart, items: itemsPart } = computeRawCostForMins(partialMins, tariff);
      partialCost = maxCap !== null ? Math.min(rawPart, maxCap) : rawPart;
      breakdown.push(...itemsPart);

      if (maxCap !== null && rawPart > maxCap) {
        breakdown.push({
          title: 'Tecto Máximo Aplicado na Fração de Dia',
          value: `Fração final de ${partialMins} min limitada ao máximo diário de ${formatCurrency(maxCap)}`,
          type: 'cap'
        });
      }
    }

    finalCost = (fullDays * dayCost) + partialCost;

    breakdown.push({
      title: 'Resumo Total de Estacionamento',
      value: `${fullDays} dia(s) completos (${formatCurrency(fullDays * dayCost)})` + (partialMins > 0 ? ` + ${partialMins} min (${formatCurrency(partialCost)})` : '') + ` = ${formatCurrency(finalCost)}`,
      type: 'info'
    });
  }

  return {
    durationMs,
    totalSeconds,
    totalMinutes: totalMinutesCeil,
    totalHoursDecimal,
    formattedHms,
    days,
    hours: totalHours,
    minutes,
    seconds,
    totalCost: Math.max(0, finalCost),
    chargeableMinutes,
    freeMinutesApplied,
    breakdown,
    isInvalidRange: false
  };
}
