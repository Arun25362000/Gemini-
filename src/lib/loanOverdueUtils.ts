import { format } from 'date-fns';
import { Loan, LoanPayment } from '../types';

export interface OverdueMonthDetail {
  month: number;
  year: number;
  label: string;
  interest: number;
  balanceAtMonth: number;
}

export interface LoanOverdueInterestBreakdown {
  overdueMonths: OverdueMonthDetail[];
  overdueInterestTotal: number;
  currentMonthPrincipal: number;
  currentMonthInterest: number;
  totalInterestDue: number;
  remainingPrincipal: number;
}

export const resolveLoanSanctionDate = (l: Loan): Date => {
  const parseAnyDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') {
      try {
        const d = val.toDate();
        if (d instanceof Date && !isNaN(d.getTime())) return d;
      } catch {
        // ignore
      }
    }
    if (typeof val.seconds === 'number') {
      const d = new Date(val.seconds * 1000);
      if (!isNaN(d.getTime())) return d;
    }
    if (typeof val._seconds === 'number') {
      const d = new Date(val._seconds * 1000);
      if (!isNaN(d.getTime())) return d;
    }
    if (val instanceof Date) {
      if (!isNaN(val.getTime())) return val;
    }
    if (typeof val === 'string') {
      const parts = val.split(/[-/]/);
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          const d2 = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
          if (!isNaN(d2.getTime())) return d2;
        } else if (parts[2].length === 4) {
          const d2 = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), 12, 0, 0);
          if (!isNaN(d2.getTime())) return d2;
        }
      }
      const d = new Date(val);
      if (!isNaN(d.getTime())) return d;
    }
    return null;
  };

  const dates: Date[] = [];
  const appDate = parseAnyDate(l.approvedAt);
  if (appDate) dates.push(appDate);
  const creDate = parseAnyDate(l.createdAt);
  if (creDate) dates.push(creDate);
  const loanDate = parseAnyDate((l as any).loanDate);
  if (loanDate) dates.push(loanDate);
  const docDate = parseAnyDate((l as any).date);
  if (docDate) dates.push(docDate);
  const disbDate = parseAnyDate((l as any).disbursementDate || (l as any).disbursedAt);
  if (disbDate) dates.push(disbDate);

  if (dates.length > 0) {
    return new Date(Math.max(...dates.map((d) => d.getTime())));
  }
  return new Date();
};

export const doesLoanPaymentCoverMonth = (p: LoanPayment, m: number, y: number): boolean => {
  if (p.month === m && p.year === y) return true;
  if (p.isAdvance && Array.isArray(p.coveredMonths)) {
    return p.coveredMonths.some((cm) => cm.month === m && cm.year === y);
  }
  return false;
};

export const getPrincipalPaidInMonthForLoan = (paymentsInMonth: LoanPayment[], m: number, y: number): number => {
  return paymentsInMonth.reduce((acc, p) => {
    if (p.isAdvance && Array.isArray(p.coveredMonths) && p.coveredMonths.length > 0) {
      const match = p.coveredMonths.find((cm) => cm.month === m && cm.year === y);
      return acc + (match ? Number(match.principal) || 0 : 0);
    }
    return acc + (Number(p.amount) || 0);
  }, 0);
};

/**
 * Calculates the due breakdown for a target installment month (targetMonth, targetYear).
 *
 * Core Unnati Rule:
 * If a member fails to pay the loan EMI for any prior month(s), NO principal was paid in those
 * due months so the outstanding principal remains unchanged, and ONLY the 0.5% interest of each
 * unpaid due month is automatically accumulated onto the next payment alongside that month's
 * principal + 0.5% interest.
 */
export const getLoanOverdueInterestBreakdown = (
  loan: Loan,
  payments: LoanPayment[],
  targetMonth: number,
  targetYear: number,
  sanctionDateOverride?: Date
): LoanOverdueInterestBreakdown => {
  const approvedAmount = loan.approvedAmount || loan.amount || 0;
  const loanPaymentsList = payments.filter(
    (p) => p.loanId === loan.id || (!p.loanId && loan.userId && p.userId === loan.userId)
  );

  const totalPaidPrincipalAll = loanPaymentsList
    .filter((p) => p.status === 'paid')
    .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  const actualRemainingPrincipal = Math.max(0, approvedAmount - totalPaidPrincipalAll);

  const currentMonthPrincipal = Math.min(5000, actualRemainingPrincipal);
  const currentMonthInterest = Math.round(actualRemainingPrincipal * 0.005);

  if (approvedAmount <= 0 || actualRemainingPrincipal <= 0) {
    return {
      overdueMonths: [],
      overdueInterestTotal: 0,
      currentMonthPrincipal,
      currentMonthInterest,
      totalInterestDue: currentMonthInterest,
      remainingPrincipal: actualRemainingPrincipal,
    };
  }

  const sanctionDate = sanctionDateOverride || resolveLoanSanctionDate(loan);
  const startMonthDate = new Date(sanctionDate.getFullYear(), sanctionDate.getMonth() + 1, 1);
  const startMonth = startMonthDate.getMonth() + 1;
  const startYear = startMonthDate.getFullYear();

  const targetYm = targetYear * 100 + targetMonth;
  const startYm = startYear * 100 + startMonth;

  if (targetYm <= startYm) {
    return {
      overdueMonths: [],
      overdueInterestTotal: 0,
      currentMonthPrincipal,
      currentMonthInterest,
      totalInterestDue: currentMonthInterest,
      remainingPrincipal: actualRemainingPrincipal,
    };
  }

  // Collect months whose default interest was already included in another paid or pending payment
  // (excluding any pending payment for the target month itself so editing/approving keeps its breakdown).
  const coveredDefaultKeys = new Set<string>();
  for (const p of loanPaymentsList) {
    if (p.status !== 'paid' && p.status !== 'pending') continue;
    if (p.status === 'pending' && p.month === targetMonth && p.year === targetYear && !p.isExtraPrincipal) {
      continue;
    }
    if (Array.isArray(p.coveredDefaultMonths)) {
      for (const cm of p.coveredDefaultMonths) {
        coveredDefaultKeys.add(`${cm.year}-${cm.month}`);
      }
    }
  }

  // Account for any principal paid strictly before repayment start month
  const preStartPaidPrincipal = loanPaymentsList
    .filter((p) => p.status === 'paid' && ((p.year || 0) * 100 + (p.month || 0)) < startYm)
    .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

  let runningPrincipal = Math.max(0, approvedAmount - preStartPaidPrincipal);
  const overdueMonths: OverdueMonthDetail[] = [];

  let cursor = new Date(startYear, startMonth - 1, 1);
  let guard = 0;

  while (guard < 120) {
    const m = cursor.getMonth() + 1;
    const y = cursor.getFullYear();
    const ym = y * 100 + m;
    if (ym >= targetYm) break;

    const paidInMonth = loanPaymentsList.filter((p) => p.status === 'paid' && doesLoanPaymentCoverMonth(p, m, y));
    const pendingInMonth = loanPaymentsList.filter((p) => p.status === 'pending' && doesLoanPaymentCoverMonth(p, m, y));

    if (paidInMonth.length > 0) {
      const paidPrin = getPrincipalPaidInMonthForLoan(paidInMonth, m, y);
      runningPrincipal = Math.max(0, runningPrincipal - paidPrin);
    } else if (pendingInMonth.length > 0) {
      const pendingPrin = getPrincipalPaidInMonthForLoan(pendingInMonth, m, y);
      runningPrincipal = Math.max(0, runningPrincipal - pendingPrin);
    } else if (runningPrincipal > 0) {
      const key = `${y}-${m}`;
      if (!coveredDefaultKeys.has(key)) {
        const monthInterest = Math.round(runningPrincipal * 0.005);
        overdueMonths.push({
          month: m,
          year: y,
          label: format(new Date(y, m - 1, 1), 'MMM yyyy'),
          interest: monthInterest,
          balanceAtMonth: runningPrincipal,
        });
      }
      // Principal was NOT paid in this missed month -> runningPrincipal stays unchanged
    }

    cursor = new Date(y, m, 1);
    guard++;
  }

  const overdueInterestTotal = overdueMonths.reduce((sum, item) => sum + item.interest, 0);

  return {
    overdueMonths,
    overdueInterestTotal,
    currentMonthPrincipal,
    currentMonthInterest,
    totalInterestDue: currentMonthInterest + overdueInterestTotal,
    remainingPrincipal: actualRemainingPrincipal,
  };
};
