import React, { useState, useMemo } from 'react';
import { 
  Calendar, ChevronDown, ChevronRight, User, HandCoins, CheckCircle2, Clock, 
  Search, Layers, ArrowUpRight, ShieldCheck, Wallet, X, ArrowUp, ArrowDown, ArrowUpDown,
  BarChart2, FileDown, Printer, FileSpreadsheet
} from 'lucide-react';
import { Loan, LoanPayment, UserProfile } from '../types';
import { cn } from '../lib/utils';
import { MobileQuickSort, MobileSortOption } from './MobileQuickSort';
import { LoanPrincipalInterestChart } from './LoanPrincipalInterestChart';
import { useAppPreferences } from '../lib/i18n';
import { CompactDropdownMenu } from './CompactDropdownMenu';

export interface MonthLoanItem {
  loan: Loan;
  memberName: string;
  memberEmail: string;
  memberPhone?: string;
  amount: number;
  date: Date;
  repaidPrincipal: number;
  repaidInterest: number;
  remainingPrincipal: number;
  nextPaymentDateStr: string;
  nextPrincipal: number;
  nextInterest: number;
  nextTotalAmount: number;
  closedDateStr: string;
  status: 'approved' | 'paid';
}

interface MonthWiseLoanBreakdownProps {
  loans: Loan[];
  loanPayments: LoanPayment[];
  allUsers: UserProfile[];
  isAndroid?: boolean;
  searchQuery?: string;
  onExportPdf?: (printDirectly: boolean) => void | Promise<void>;
  onExportExcel?: () => void | Promise<void>;
  isExporting?: boolean;
}

const MONTH_NAMES = [
  '', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const MonthWiseLoanBreakdown: React.FC<MonthWiseLoanBreakdownProps> = ({
  loans,
  loanPayments,
  allUsers,
  isAndroid = false,
  searchQuery,
  onExportPdf,
  onExportExcel,
  isExporting = false
}) => {
  const { knText, knName } = useAppPreferences();
  const [searchTerm, setSearchTerm] = useState(searchQuery || '');
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const chartContainerRef = React.useRef<HTMLDivElement>(null);

  const handleSelectLoanForChart = (loanId: string) => {
    setSelectedLoanId(loanId);
    if (chartContainerRef.current) {
      chartContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  React.useEffect(() => {
    if (searchQuery !== undefined) {
      setSearchTerm(searchQuery);
    }
  }, [searchQuery]);
  const [expandedYears, setExpandedYears] = useState<Record<number, boolean>>({});
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);
  const [mobileExpandedMonthKey, setMobileExpandedMonthKey] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<{
    field: 'date' | 'member' | 'amount' | 'totalPaid' | 'balance' | 'closedDate' | 'status';
    direction: 'asc' | 'desc';
  }>({ field: 'date', direction: 'desc' });

  const handleSort = (field: 'date' | 'member' | 'amount' | 'totalPaid' | 'balance' | 'closedDate' | 'status') => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortedMonthLoans = (items: MonthLoanItem[]) => {
    return [...items].sort((a, b) => {
      switch (sortConfig.field) {
        case 'member':
          return sortConfig.direction === 'asc' 
            ? a.memberName.localeCompare(b.memberName) 
            : b.memberName.localeCompare(a.memberName);
        case 'amount':
          return sortConfig.direction === 'asc' ? a.amount - b.amount : b.amount - a.amount;
        case 'totalPaid':
          const totalA = a.repaidPrincipal + a.repaidInterest;
          const totalB = b.repaidPrincipal + b.repaidInterest;
          return sortConfig.direction === 'asc' ? totalA - totalB : totalB - totalA;
        case 'balance':
          return sortConfig.direction === 'asc' ? a.remainingPrincipal - b.remainingPrincipal : b.remainingPrincipal - a.remainingPrincipal;
        case 'closedDate':
          return sortConfig.direction === 'asc'
            ? a.closedDateStr.localeCompare(b.closedDateStr)
            : b.closedDateStr.localeCompare(a.closedDateStr);
        case 'status':
          return sortConfig.direction === 'asc' 
            ? a.status.localeCompare(b.status) 
            : b.status.localeCompare(a.status);
        case 'date':
        default:
          return sortConfig.direction === 'asc' 
            ? a.date.getTime() - b.date.getTime() 
            : b.date.getTime() - a.date.getTime();
      }
    });
  };

  // Helper to extract loan sanctioned/approved date
  const getLoanSanctionDate = (loan: Loan): Date => {
    if (loan.approvedAt?.toDate) return loan.approvedAt.toDate();
    if (loan.approvedAt?.seconds) return new Date(loan.approvedAt.seconds * 1000);
    if (loan.approvedAt instanceof Date) return loan.approvedAt;
    if (typeof loan.approvedAt === 'string') {
      const d = new Date(loan.approvedAt);
      if (!isNaN(d.getTime())) return d;
    }
    if (loan.createdAt?.toDate) return loan.createdAt.toDate();
    if (loan.createdAt?.seconds) return new Date(loan.createdAt.seconds * 1000);
    if (loan.createdAt instanceof Date) return loan.createdAt;
    if (typeof loan.createdAt === 'string') {
      const d = new Date(loan.createdAt);
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  };

  // 1. Filter only sanctioned/disbursed loans (approved or paid)
  const sanctionedLoans = useMemo(() => {
    return loans.filter(l => l.status === 'approved' || l.status === 'paid');
  }, [loans]);

  // 2. Prepare structured data grouped by Year -> Month -> Loans
  const hierarchyData = useMemo(() => {
    type LoanItem = {
      loan: Loan;
      memberName: string;
      memberEmail: string;
      memberPhone?: string;
      amount: number;
      date: Date;
      repaidPrincipal: number;
      repaidInterest: number;
      remainingPrincipal: number;
      nextPaymentDateStr: string;
      nextPrincipal: number;
      nextInterest: number;
      nextTotalAmount: number;
      closedDateStr: string;
      status: 'approved' | 'paid';
    };

    type MonthGroup = {
      monthKey: string;
      month: number;
      year: number;
      monthName: string;
      totalDisbursed: number;
      totalRepaid: number;
      loans: LoanItem[];
    };

    type YearGroup = {
      year: number;
      totalDisbursed: number;
      totalRepaid: number;
      totalLoansCount: number;
      months: MonthGroup[];
    };

    const yearMap: Record<number, Record<number, LoanItem[]>> = {};

    sanctionedLoans.forEach((loan, idx) => {
      const date = getLoanSanctionDate(loan);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      // Find user info
      const user = allUsers.find(u => 
        (u.uid && loan.userId && u.uid === loan.userId) || 
        (u.email && loan.userEmail && u.email.toLowerCase() === loan.userEmail.toLowerCase())
      );
      let memberName = user?.displayName || (loan as any).userName || loan.userEmail?.split('@')[0] || `Member ${idx + 1}`;
      memberName = memberName.split(/[@(]/)[0].trim();
      const memberEmail = user?.email || loan.userEmail || '';
      const memberPhone = user?.phoneNumber || '';

      const amount = loan.approvedAmount || loan.amount || 0;

      // Calculate repaid amount for this loan
      const payments = loanPayments.filter(p => p.loanId === loan.id && p.status === 'paid');
      const repaidPrincipal = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const repaidInterest = payments.reduce((sum, p) => sum + (p.interest || 0), 0);
      const remainingPrincipal = Math.max(0, amount - repaidPrincipal);

      const isFullySettled = loan.status === 'paid' || remainingPrincipal <= 0;
      let nextPaymentDateStr = '-';
      let nextPrincipal = 0;
      let nextInterest = 0;
      let nextTotalAmount = 0;
      let closedDateStr = '-';

      if (isFullySettled) {
        if (payments.length > 0) {
          const sortedPayments = [...payments].sort((a, b) => {
            const timeA = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : (a.timestamp?.seconds ? a.timestamp.seconds * 1000 : 0);
            const timeB = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : (b.timestamp?.seconds ? b.timestamp.seconds * 1000 : 0);
            if (timeB !== timeA) return timeB - timeA;
            return ((b.year || 0) * 100 + (b.month || 0)) - ((a.year || 0) * 100 + (a.month || 0));
          });
          const lastPayment = sortedPayments[0];
          if (lastPayment?.timestamp?.toDate) {
            closedDateStr = lastPayment.timestamp.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
          } else if (lastPayment?.timestamp?.seconds) {
            closedDateStr = new Date(lastPayment.timestamp.seconds * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
          } else if (lastPayment?.month && lastPayment?.year) {
            closedDateStr = new Date(lastPayment.year, lastPayment.month - 1, 10).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
          }
        } else if ((loan as any).closedAt?.toDate) {
          closedDateStr = (loan as any).closedAt.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        } else if ((loan as any).paidAt?.toDate) {
          closedDateStr = (loan as any).paidAt.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        } else if ((loan as any).updatedAt?.toDate) {
          closedDateStr = (loan as any).updatedAt.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        }
      }

      if (!isFullySettled) {
        const totalInstallments = loan.installments || 10;
        const standardMonthlyPrincipal = 5000;
        nextPrincipal = Math.min(remainingPrincipal, standardMonthlyPrincipal);
        nextInterest = Math.round(remainingPrincipal * 0.005);
        nextTotalAmount = nextPrincipal + nextInterest;

        // Due date calculation: 10th of next installment month, accounting for advance covered installments
        const regularPayments = payments.filter(p => !p.isExtraPrincipal);
        const totalMonthsPaid = regularPayments.reduce((acc, p) => acc + (p.isAdvance && p.coveredMonths?.length ? p.coveredMonths.length : 1), 0);
        const nextDueDate = new Date(date.getFullYear(), date.getMonth() + totalMonthsPaid + 1, 10);
        nextPaymentDateStr = nextDueDate.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      }

      if (!yearMap[year]) {
        yearMap[year] = {};
      }
      if (!yearMap[year][month]) {
        yearMap[year][month] = [];
      }

      yearMap[year][month].push({
        loan,
        memberName,
        memberEmail,
        memberPhone,
        amount,
        date,
        repaidPrincipal,
        repaidInterest,
        remainingPrincipal,
        nextPaymentDateStr,
        nextPrincipal,
        nextInterest,
        nextTotalAmount,
        closedDateStr,
        status: loan.status as 'approved' | 'paid'
      });
    });

    const result: YearGroup[] = [];

    // Sort years descending
    const sortedYears = Object.keys(yearMap).map(Number).sort((a, b) => b - a);

    sortedYears.forEach(year => {
      const monthMap = yearMap[year];
      const sortedMonths = Object.keys(monthMap).map(Number).sort((a, b) => b - a);

      let yearDisbursed = 0;
      let yearRepaid = 0;
      let yearLoansCount = 0;
      const monthsList: MonthGroup[] = [];

      sortedMonths.forEach(month => {
        const rawLoans = monthMap[month];
        
        // Filter by search term if active
        const filteredLoans = rawLoans.filter(item => {
          if (!searchTerm.trim()) return true;
          const term = searchTerm.trim().toLowerCase();
          const digitsOnly = term.replace(/\D/g, '');
          
          // Member Name, Email & Phone
          if (item.memberName.toLowerCase().includes(term)) return true;
          if (item.memberEmail.toLowerCase().includes(term)) return true;
          if (item.memberPhone && item.memberPhone.toLowerCase().includes(term)) return true;

          // Status search (active, settled, paid, approved, completed)
          const isPaid = item.status === 'paid';
          if (item.status.toLowerCase().includes(term)) return true;
          if (isPaid && (term.includes('settl') || term === 'paid' || term === 'completed')) return true;
          if (!isPaid && (term.includes('activ') || term === 'pending' || term === 'approved')) return true;

          // Date search
          const formattedDate = item.date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          }).toLowerCase();
          if (formattedDate.includes(term)) return true;

          // Numeric search for amounts (digits only check)
          if (digitsOnly) {
            if (item.amount.toString().includes(digitsOnly)) return true;
            if (item.repaidPrincipal.toString().includes(digitsOnly)) return true;
            if (item.repaidInterest.toString().includes(digitsOnly)) return true;
            if (item.remainingPrincipal.toString().includes(digitsOnly)) return true;
            if (item.nextTotalAmount.toString().includes(digitsOnly)) return true;
          }

          // Formatted amount strings with Indian numbering and currency symbol
          const amountsToCheck = [
            item.amount.toString(),
            item.repaidPrincipal.toString(),
            item.repaidInterest.toString(),
            item.remainingPrincipal.toString(),
            item.nextTotalAmount.toString(),
            item.amount.toLocaleString('en-IN'),
            item.repaidPrincipal.toLocaleString('en-IN'),
            item.repaidInterest.toLocaleString('en-IN'),
            item.remainingPrincipal.toLocaleString('en-IN'),
            item.nextTotalAmount.toLocaleString('en-IN'),
            `₹${item.amount.toLocaleString('en-IN')}`,
            `₹${item.repaidPrincipal.toLocaleString('en-IN')}`,
            `₹${item.repaidInterest.toLocaleString('en-IN')}`,
            `₹${item.remainingPrincipal.toLocaleString('en-IN')}`,
            `₹${item.nextTotalAmount.toLocaleString('en-IN')}`,
            item.nextPaymentDateStr
          ];

          if (amountsToCheck.some(a => a.toLowerCase().includes(term))) return true;

          return false;
        });

        if (filteredLoans.length > 0) {
          const monthDisbursed = filteredLoans.reduce((sum, l) => sum + l.amount, 0);
          const monthRepaid = filteredLoans.reduce((sum, l) => sum + l.repaidPrincipal, 0);

          yearDisbursed += monthDisbursed;
          yearRepaid += monthRepaid;
          yearLoansCount += filteredLoans.length;

          monthsList.push({
            monthKey: `${year}-${String(month).padStart(2, '0')}`,
            month,
            year,
            monthName: `${MONTH_NAMES[month]} ${year}`,
            totalDisbursed: monthDisbursed,
            totalRepaid: monthRepaid,
            loans: filteredLoans.sort((a, b) => b.date.getTime() - a.date.getTime())
          });
        }
      });

      if (monthsList.length > 0) {
        result.push({
          year,
          totalDisbursed: yearDisbursed,
          totalRepaid: yearRepaid,
          totalLoansCount: yearLoansCount,
          months: monthsList
        });
      }
    });

    return result;
  }, [sanctionedLoans, allUsers, loanPayments, searchTerm]);

  const hasInitializedRef = React.useRef(false);

  // Initialize expanded states on first load
  React.useEffect(() => {
    if (hierarchyData.length > 0 && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      const yearsObj: Record<number, boolean> = {};
      const monthsObj: Record<string, boolean> = {};

      hierarchyData.forEach(yg => {
        yearsObj[yg.year] = true;
        yg.months.forEach(mg => {
          monthsObj[mg.monthKey] = true;
        });
      });

      setExpandedYears(yearsObj);
      setExpandedMonths(monthsObj);
    }
  }, [hierarchyData]);

  // Auto-expand all matching years and months when searching so results are immediately visible
  React.useEffect(() => {
    if (searchTerm.trim() && hierarchyData.length > 0) {
      const yearsObj: Record<number, boolean> = {};
      const monthsObj: Record<string, boolean> = {};
      hierarchyData.forEach(yg => {
        yearsObj[yg.year] = true;
        yg.months.forEach(mg => {
          monthsObj[mg.monthKey] = true;
        });
      });
      setExpandedYears(yearsObj);
      setExpandedMonths(monthsObj);
    }
  }, [searchTerm, hierarchyData]);

  const toggleYear = (year: number) => {
    setExpandedYears(prev => ({
      ...prev,
      [year]: prev[year] !== undefined ? !prev[year] : false
    }));
  };

  const toggleMonth = (monthKey: string) => {
    setExpandedMonths(prev => ({
      ...prev,
      [monthKey]: prev[monthKey] !== undefined ? !prev[monthKey] : false
    }));
  };

  const handleExpandAll = () => {
    const yearsObj: Record<number, boolean> = {};
    const monthsObj: Record<string, boolean> = {};
    hierarchyData.forEach(yg => {
      yearsObj[yg.year] = true;
      yg.months.forEach(mg => {
        monthsObj[mg.monthKey] = true;
      });
    });
    setExpandedYears(yearsObj);
    setExpandedMonths(monthsObj);
  };

  const handleCollapseAll = () => {
    const yearsObj: Record<number, boolean> = {};
    const monthsObj: Record<string, boolean> = {};
    hierarchyData.forEach(yg => {
      yearsObj[yg.year] = false;
      yg.months.forEach(mg => {
        monthsObj[mg.monthKey] = false;
      });
    });
    setExpandedYears(yearsObj);
    setExpandedMonths(monthsObj);
  };

  const totalAllDisbursed = useMemo(() => {
    return hierarchyData.reduce((sum, yg) => sum + yg.totalDisbursed, 0);
  }, [hierarchyData]);

  const totalAllLoans = useMemo(() => {
    return hierarchyData.reduce((sum, yg) => sum + yg.totalLoansCount, 0);
  }, [hierarchyData]);

  const allMonthsFlat = useMemo(() => {
    return hierarchyData.flatMap((yg) => yg.months);
  }, [hierarchyData]);

  const activeMonthGroup = useMemo(() => {
    if (allMonthsFlat.length === 0) return null;
    if (selectedMonthKey) {
      const matched = allMonthsFlat.find((m) => m.monthKey === selectedMonthKey);
      if (matched) return matched;
    }
    return allMonthsFlat[0];
  }, [allMonthsFlat, selectedMonthKey]);

  const hasInitMobileMonthRef = React.useRef(false);

  React.useEffect(() => {
    if (allMonthsFlat.length === 0) return;
    if (!selectedMonthKey || !allMonthsFlat.some((m) => m.monthKey === selectedMonthKey)) {
      setSelectedMonthKey(allMonthsFlat[0].monthKey);
    }
    if (!hasInitMobileMonthRef.current) {
      hasInitMobileMonthRef.current = true;
      setMobileExpandedMonthKey(allMonthsFlat[0].monthKey);
    }
  }, [allMonthsFlat, selectedMonthKey]);

  return (
    <div className={cn("space-y-6", isAndroid && "space-y-4")}>
      {/* Principal vs. Interest Breakdown Recharts Visualization */}
      <div ref={chartContainerRef}>
        <LoanPrincipalInterestChart
          loans={loans}
          loanPayments={loanPayments}
          allUsers={allUsers}
          selectedLoanId={selectedLoanId}
          onSelectLoan={(loanId) => setSelectedLoanId(loanId)}
        />
      </div>

      {/* Year-wise and Month-wise Vertical Directory + Fixed Details Box */}
      {hierarchyData.length > 0 && activeMonthGroup ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs w-full max-w-full overflow-hidden">
          {/* Desktop: Left Vertical Bar (Year -> Month sub-labels) + Right Fixed Scrollable Details Box */}
          <div className="hidden lg:grid lg:grid-cols-[225px_minmax(0,1fr)] xl:grid-cols-[245px_minmax(0,1fr)]">
            <nav
              aria-label="Loan Summary Months Directory"
              className="border-r border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/40 p-3 space-y-4 max-h-[75vh] overflow-y-auto"
            >
              <div className="px-2 pb-2 border-b border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {knText('Disbursement Log')}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-400">
                  {totalAllLoans} {knText('loans')}
                </span>
              </div>

              {hierarchyData.map((yearGroup) => {
                const isYearExpanded = expandedYears[yearGroup.year] ?? true;

                return (
                  <div key={yearGroup.year} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleYear(yearGroup.year)}
                      aria-expanded={isYearExpanded}
                      className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors cursor-pointer select-none"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 truncate">
                          {knText('Year')} {yearGroup.year}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-400">
                          {yearGroup.totalLoansCount}
                        </span>
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 text-slate-400 transition-transform duration-150',
                            !isYearExpanded && '-rotate-90'
                          )}
                        />
                      </span>
                    </button>

                    {isYearExpanded && (
                      <div className="space-y-0.5 pl-1">
                        {yearGroup.months.map((monthGroup) => {
                          const isSelected = activeMonthGroup.monthKey === monthGroup.monthKey;
                          return (
                            <button
                              key={monthGroup.monthKey}
                              type="button"
                              onClick={() => setSelectedMonthKey(monthGroup.monthKey)}
                              aria-current={isSelected ? 'page' : undefined}
                              className={cn(
                                'w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-left transition-colors cursor-pointer group',
                                isSelected
                                  ? 'bg-indigo-600 text-white shadow-2xs'
                                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                              )}
                            >
                              <HandCoins
                                className={cn(
                                  'w-3.5 h-3.5 shrink-0 transition-colors',
                                  isSelected
                                    ? 'text-white'
                                    : 'text-slate-400 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                                )}
                              />
                              <div className="min-w-0 flex-1">
                                <div
                                  className={cn(
                                    'text-xs font-semibold truncate',
                                    isSelected
                                      ? 'text-white'
                                      : 'text-slate-900 dark:text-slate-100'
                                  )}
                                >
                                  {knText(MONTH_NAMES[monthGroup.month])}
                                </div>
                                <div
                                  className={cn(
                                    'text-[10.5px] truncate font-mono tabular-nums',
                                    isSelected
                                      ? 'text-indigo-100'
                                      : 'text-slate-500 dark:text-slate-400'
                                  )}
                                >
                                  {monthGroup.loans.length} {knText(monthGroup.loans.length === 1 ? 'loan' : 'loans')} · ₹{monthGroup.totalDisbursed.toLocaleString('en-IN')}
                                </div>
                              </div>
                              <ChevronRight
                                className={cn(
                                  'w-3.5 h-3.5 shrink-0 transition-opacity',
                                  isSelected
                                    ? 'text-white opacity-100'
                                    : 'text-slate-400 opacity-0 group-hover:opacity-60'
                                )}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right Fixed Details Box */}
            <section
              aria-label={`${activeMonthGroup.monthName} Loan Details`}
              className="min-w-0 flex flex-col"
            >
              <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3 flex-wrap bg-slate-50/50 dark:bg-slate-900/40">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                    <HandCoins className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                      {knText(activeMonthGroup.monthName)}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {activeMonthGroup.loans.length} {knText(activeMonthGroup.loans.length === 1 ? 'loan' : 'loans')} · {knText('Sanctioned & recovery breakdown')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                  <div className="text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-300 font-mono tabular-nums whitespace-nowrap">
                    {knText('Disbursed')}: ₹{activeMonthGroup.totalDisbursed.toLocaleString('en-IN')}
                  </div>
                  {(onExportPdf || onExportExcel) && (
                    <CompactDropdownMenu
                      label={knText('Export')}
                      icon={<FileDown className="w-3.5 h-3.5" />}
                      variant="blue"
                      size="xs"
                      loading={isExporting}
                      title={knText('Export Loan Summary')}
                      items={[
                        ...(onExportPdf
                          ? [
                              {
                                id: 'breakdown-print',
                                label: knText('Quick Print'),
                                sublabel: 'PDF',
                                icon: <Printer className="w-3.5 h-3.5" />,
                                tone: 'blue' as const,
                                onClick: () => onExportPdf(true),
                              },
                              {
                                id: 'breakdown-pdf',
                                label: knText('Download PDF'),
                                sublabel: '.pdf',
                                icon: <FileDown className="w-3.5 h-3.5" />,
                                tone: 'indigo' as const,
                                onClick: () => onExportPdf(false),
                              },
                            ]
                          : []),
                        ...(onExportExcel
                          ? [
                              {
                                id: 'breakdown-excel',
                                label: knText('Download Excel'),
                                sublabel: '.xlsx',
                                icon: <FileSpreadsheet className="w-3.5 h-3.5" />,
                                tone: 'emerald' as const,
                                onClick: () => onExportExcel(),
                              },
                            ]
                          : []),
                      ]}
                    />
                  )}
                </div>
              </div>

              <div className="overflow-x-auto overflow-y-auto max-h-[75vh] w-full touch-pan-x overscroll-x-contain">
                <table className="w-full min-w-[700px] text-left border-collapse whitespace-nowrap">
                  <thead className="sticky top-0 z-10 backdrop-blur-md bg-slate-50/95 dark:bg-slate-800/95 shadow-2xs">
                    <tr className="border-b border-slate-200/80 dark:border-slate-700 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th
                        onClick={() => handleSort('date')}
                        className="px-2.5 py-3 w-10 text-center border-r border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center justify-center gap-1">
                          #
                          {sortConfig.field === 'date' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('member')}
                        className="px-2.5 sm:px-3 py-3 w-36 sm:w-44 max-w-[170px] border-r border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          {knText('Member')}
                          {sortConfig.field === 'member' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('amount')}
                        className="px-3 sm:px-3.5 py-3 w-28 sm:w-32 border-r border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          {knText('Loan Amount')}
                          {sortConfig.field === 'amount' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('totalPaid')}
                        className="px-3 sm:px-3.5 py-3 w-36 sm:w-40 border-r border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          {knText('Total Paid')}
                          {sortConfig.field === 'totalPaid' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('balance')}
                        className="px-2.5 sm:px-3 py-3 w-24 sm:w-28 border-r border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          {knText('Loan Balance')}
                          {sortConfig.field === 'balance' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('status')}
                        className="px-2 sm:px-2.5 py-3 w-24 sm:w-26 text-center border-r border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          {knText('Status')}
                          {sortConfig.field === 'status' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('closedDate')}
                        className="px-2 sm:px-2.5 py-3 w-24 sm:w-28 text-center cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          {knText('Closed Date')}
                          {sortConfig.field === 'closedDate' ? (
                            sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-400" />
                          )}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {getSortedMonthLoans(activeMonthGroup.loans).map((item, lIdx) => {
                      const isPaid = item.status === 'paid';
                      const isSettled = isPaid || item.remainingPrincipal <= 0;
                      const isSelectedLoan = !isSettled && item.loan.id === selectedLoanId;

                      return (
                        <tr
                          key={item.loan.id || lIdx}
                          onClick={() => {
                            if (!isSettled) {
                              handleSelectLoanForChart(item.loan.id!);
                            }
                          }}
                          className={cn(
                            isSettled ? 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40' : 'hover:bg-purple-50/40 dark:hover:bg-purple-950/20 cursor-pointer',
                            'transition-colors',
                            isSelectedLoan && 'bg-purple-50/80 dark:bg-purple-950/30 ring-1 ring-purple-300'
                          )}
                          title={isSettled ? knText('Loan is settled/closed') : knText('Click to view Principal vs. Interest Breakdown')}
                        >
                          <td className="px-2.5 py-3 w-10 text-center font-bold text-slate-400 border-r border-slate-200/60 tabular-nums">
                            {lIdx + 1}
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 w-36 sm:w-44 max-w-[170px] border-r border-slate-200/60">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={cn(
                                'w-6.5 h-6.5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 border',
                                isSelectedLoan
                                  ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                                  : 'bg-indigo-50 border-indigo-100 text-indigo-600'
                              )}>
                                {item.memberName.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-slate-900 dark:text-slate-100 truncate text-xs" title={knName(item.memberName)}>{knName(item.memberName)}</p>
                                <p className="text-[10px] text-slate-400 font-normal truncate" title={item.memberPhone || item.memberEmail}>{item.memberPhone || item.memberEmail}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 sm:px-3.5 py-3 w-28 sm:w-32 border-r border-slate-200/60 tabular-nums">
                            <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                              ₹{item.amount.toLocaleString('en-IN')}
                            </span>
                          </td>
                          <td className="px-3 sm:px-3.5 py-3 w-36 sm:w-40 border-r border-slate-200/60 tabular-nums">
                            <div className="flex flex-col">
                              <span className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                ₹{(item.repaidPrincipal + item.repaidInterest).toLocaleString('en-IN')}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {knText('P')}: ₹{item.repaidPrincipal.toLocaleString('en-IN')} · {knText('I')}: ₹{item.repaidInterest.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </td>
                          <td className="px-2.5 sm:px-3 py-3 w-24 sm:w-28 border-r border-slate-200/60 tabular-nums">
                            <span className={cn(
                              'text-xs sm:text-sm font-bold',
                              item.remainingPrincipal > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-400'
                            )}>
                              ₹{item.remainingPrincipal.toLocaleString('en-IN')}
                            </span>
                          </td>
                          <td className="px-2 sm:px-2.5 py-3 w-24 sm:w-26 text-center border-r border-slate-200/60">
                            <span className={cn(
                              'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border',
                              isPaid
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-600'
                                : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-600'
                            )}>
                              <span>{isPaid ? knText('Settled') : knText('Active')}</span>
                            </span>
                          </td>
                          <td className="px-2 sm:px-2.5 py-3 w-24 sm:w-28 text-center text-slate-500 text-[11px] tabular-nums">
                            {item.closedDateStr ? (
                              <span>{knText(item.closedDateStr)}</span>
                            ) : (
                              <span className="text-slate-400 font-normal">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Mobile & Tablet: Compact Expandable Utility List Grouped by Year */}
          <div className="block lg:hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  {knText('Loan Summary')}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {totalAllLoans} {knText('loans')} · ₹{totalAllDisbursed.toLocaleString('en-IN')} {knText('disbursed')}
                </p>
              </div>
              {(onExportPdf || onExportExcel) && (
                <CompactDropdownMenu
                  label={knText('Export')}
                  icon={<FileDown className="w-3.5 h-3.5" />}
                  variant="blue"
                  size="xs"
                  loading={isExporting}
                  title={knText('Export Loan Summary')}
                  items={[
                    ...(onExportPdf
                      ? [
                          {
                            id: 'breakdown-mob-print',
                            label: knText('Quick Print'),
                            sublabel: 'PDF',
                            icon: <Printer className="w-3.5 h-3.5" />,
                            tone: 'blue' as const,
                            onClick: () => onExportPdf(true),
                          },
                          {
                            id: 'breakdown-mob-pdf',
                            label: knText('Download PDF'),
                            sublabel: '.pdf',
                            icon: <FileDown className="w-3.5 h-3.5" />,
                            tone: 'indigo' as const,
                            onClick: () => onExportPdf(false),
                          },
                        ]
                      : []),
                    ...(onExportExcel
                      ? [
                          {
                            id: 'breakdown-mob-excel',
                            label: knText('Download Excel'),
                            sublabel: '.xlsx',
                            icon: <FileSpreadsheet className="w-3.5 h-3.5" />,
                            tone: 'emerald' as const,
                            onClick: () => onExportExcel(),
                          },
                        ]
                      : []),
                  ]}
                />
              )}
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-700/80">
              {hierarchyData.map((yearGroup) => {
                const isYearExpanded = expandedYears[yearGroup.year] ?? true;

                return (
                  <div key={yearGroup.year}>
                    <button
                      type="button"
                      onClick={() => toggleYear(yearGroup.year)}
                      aria-expanded={isYearExpanded}
                      className="w-full px-4 py-2.5 bg-slate-50/80 dark:bg-slate-800/50 flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{knText('Year')} {yearGroup.year}</span>
                      </span>
                      <span className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        <span>{yearGroup.totalLoansCount} {knText('loans')}</span>
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 transition-transform duration-150',
                            !isYearExpanded && '-rotate-90'
                          )}
                        />
                      </span>
                    </button>

                    {isYearExpanded && (
                      <div className="divide-y divide-slate-200/80 dark:divide-slate-700/60">
                        {yearGroup.months.map((monthGroup) => {
                          const isMonthOpen = mobileExpandedMonthKey === monthGroup.monthKey;

                          return (
                            <div key={monthGroup.monthKey}>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isMonthOpen) {
                                    setMobileExpandedMonthKey(null);
                                  } else {
                                    setSelectedMonthKey(monthGroup.monthKey);
                                    setMobileExpandedMonthKey(monthGroup.monthKey);
                                  }
                                }}
                                aria-expanded={isMonthOpen}
                                className={cn(
                                  'w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer',
                                  isMonthOpen
                                    ? 'bg-slate-50/80 dark:bg-slate-800/60'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                )}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={cn(
                                      'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border',
                                      isMonthOpen
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                    )}
                                  >
                                    <HandCoins className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                      {knText(monthGroup.monthName)}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono tabular-nums">
                                      {monthGroup.loans.length} {knText(monthGroup.loans.length === 1 ? 'loan' : 'loans')} · ₹{monthGroup.totalDisbursed.toLocaleString('en-IN')}
                                    </div>
                                  </div>
                                </div>

                                <span className="text-slate-400 dark:text-slate-400 shrink-0">
                                  <ChevronDown
                                    className={cn(
                                      'w-4 h-4 transition-transform duration-150',
                                      isMonthOpen && 'rotate-180'
                                    )}
                                  />
                                </span>
                              </button>

                              {isMonthOpen && (
                                <div className="px-3.5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-700/60 bg-slate-50/40 dark:bg-slate-900/40 divide-y divide-slate-200/70 dark:divide-slate-700/60 max-h-[65vh] overflow-y-auto">
                                  {getSortedMonthLoans(monthGroup.loans).map((item, lIdx) => {
                                    const isPaid = item.status === 'paid';
                                    const isSettled = isPaid || item.remainingPrincipal <= 0;
                                    const isSelectedLoan = !isSettled && item.loan.id === selectedLoanId;

                                    return (
                                      <div
                                        key={item.loan.id || lIdx}
                                        onClick={() => {
                                          if (!isSettled) {
                                            handleSelectLoanForChart(item.loan.id!);
                                          }
                                        }}
                                        className={cn(
                                          'py-3 px-2 rounded-lg transition-colors cursor-pointer',
                                          isSelectedLoan ? 'bg-purple-50/80 dark:bg-purple-950/30' : 'hover:bg-white/80 dark:hover:bg-slate-800/40',
                                          isSettled && 'opacity-90'
                                        )}
                                      >
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                          <div className="flex items-center gap-2 min-w-0">
                                            <div className={cn(
                                              'w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border',
                                              isSelectedLoan
                                                ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                                                : 'bg-indigo-50 border-indigo-100 text-indigo-600'
                                            )}>
                                              {item.memberName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                              <p className="font-bold text-slate-900 dark:text-slate-100 text-xs truncate">{knName(item.memberName)}</p>
                                              <p className="text-[10px] text-slate-400 truncate">{item.memberPhone || item.memberEmail}</p>
                                            </div>
                                          </div>
                                          <span className={cn(
                                            'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border shrink-0',
                                            isPaid
                                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-600'
                                              : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-600'
                                          )}>
                                            <span>{isPaid ? knText('Settled') : knText('Active')}</span>
                                          </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/70 text-[11px] tabular-nums">
                                          <div>
                                            <div className="text-[10px] text-slate-400 font-medium">{knText('Loan Amount')}</div>
                                            <div className="font-bold text-slate-900 dark:text-slate-100">₹{item.amount.toLocaleString('en-IN')}</div>
                                          </div>
                                          <div>
                                            <div className="text-[10px] text-slate-400 font-medium">{knText('Total Paid')}</div>
                                            <div className="font-bold text-emerald-700 dark:text-emerald-400">₹{(item.repaidPrincipal + item.repaidInterest).toLocaleString('en-IN')}</div>
                                          </div>
                                          <div>
                                            <div className="text-[10px] text-slate-400 font-medium">{knText('Balance')}</div>
                                            <div className={cn('font-bold', item.remainingPrincipal > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-400')}>
                                              ₹{item.remainingPrincipal.toLocaleString('en-IN')}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          {knText('No loan disbursement data found for the selected filter.')}
        </div>
      )}
    </div>
  );
};

export default MonthWiseLoanBreakdown;
