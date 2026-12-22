export interface DebtAgingBucket {
  current: number;
  days1to7: number;
  days8to30: number;
  days31plus: number;
}

export function computeAging(
  debts: Array<{ amountKes: number; paidKes: number; createdAt: Date }>,
  now: Date = new Date(),
): DebtAgingBucket {
  const bucket: DebtAgingBucket = {
    current: 0,
    days1to7: 0,
    days8to30: 0,
    days31plus: 0,
  };

  for (const d of debts) {
    const outstanding = Math.max(0, d.amountKes - d.paidKes);
    if (outstanding === 0) continue;
    const days = Math.floor(
      (now.getTime() - d.createdAt.getTime()) / (24 * 60 * 60 * 1000),
    );
    if (days <= 0) bucket.current += outstanding;
    else if (days <= 7) bucket.days1to7 += outstanding;
    else if (days <= 30) bucket.days8to30 += outstanding;
    else bucket.days31plus += outstanding;
  }

  return bucket;
}