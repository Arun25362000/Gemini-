import React, { useState, useMemo, useEffect } from 'react';
import {
  FileSpreadsheet,
  Scale,
  Calendar,
  FileDown,
  Mail,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Archive,
  Printer,
  FileText,
  Coins,
  AlertCircle,
} from 'lucide-react';
import { getAppAvailableYears, cn } from '../lib/utils';
import { UserProfile, Contribution, Loan, LoanPayment } from '../types';
import {
  calculateDividendPayout,
  exportDividendPayExcel,
  generateDividendPayPdfDoc,
  quickPrintDividendPdf,
} from '../lib/dividendPayExport';
import { useAppPreferences } from '../lib/i18n';

interface ReportsTabProps {
  exportAllDataToExcel: () => void | Promise<void>;
  exportBalanceSheetExcel: () => void | Promise<void>;
  exportMonthlyCollectionsExcel: () => void | Promise<void>;
  triggerFullBackupReport: () => void | Promise<void>;
  isSendingReport: boolean;
  isTriggeringReminders: boolean;
  collectionMonth: number;
  setCollectionMonth: (month: number) => void;
  collectionYear: number;
  setCollectionYear: (year: number) => void;
  isSmtpConfigured?: boolean;
  totalMembersCount?: number;
  totalContributionsCount?: number;
  exportAllMemberStatementsZip?: () => void | Promise<void>;
  isExportingAllStatements?: boolean;
  exportProgress?: { current: number; total: number };
  exportLoanListPdf?: (filter: 'all' | 'active' | 'settled', printDirectly?: boolean) => void | Promise<void>;
  isExportingLoanPdf?: boolean;
  allUsers?: UserProfile[];
  loans?: Loan[];
  loanPayments?: LoanPayment[];
  contributions?: Contribution[];
  notify?: (type: 'success' | 'error' | 'info', message: string) => void;
  downloadFileMobile?: (fileName: string, base64Data: string) => Promise<{ success: boolean; uri?: string; error?: string }>;
  isMobileApp?: boolean;
  embeddedInMainSidebar?: boolean;
  selectedReportIdExternal?: ReportId;
  onSelectReportIdExternal?: (id: ReportId) => void;
}

export type ReportId =
  | 'dividend-pay'
  | 'master'
  | 'balance-sheet'
  | 'monthly'
  | 'member-statements'
  | 'loan-list'
  | 'backup';

type ReportGroup = 'Financial Statements' | 'Member & Loan Exports' | 'System';

interface ReportMeta {
  id: ReportId;
  group: ReportGroup;
  title: string;
  sidebarMeta: string;
  formatLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MONTHS = [
  { value: 1, label: 'Jan' },
  { value: 2, label: 'Feb' },
  { value: 3, label: 'Mar' },
  { value: 4, label: 'Apr' },
  { value: 5, label: 'May' },
  { value: 6, label: 'Jun' },
  { value: 7, label: 'Jul' },
  { value: 8, label: 'Aug' },
  { value: 9, label: 'Sep' },
  { value: 10, label: 'Oct' },
  { value: 11, label: 'Nov' },
  { value: 12, label: 'Dec' },
];

const REPORT_GROUPS: ReportGroup[] = [
  'Financial Statements',
  'Member & Loan Exports',
  'System',
];

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({
  exportAllDataToExcel,
  exportBalanceSheetExcel,
  exportMonthlyCollectionsExcel,
  triggerFullBackupReport,
  isSendingReport,
  isTriggeringReminders,
  collectionMonth,
  setCollectionMonth,
  collectionYear,
  setCollectionYear,
  isSmtpConfigured = true,
  totalMembersCount = 0,
  exportAllMemberStatementsZip,
  isExportingAllStatements = false,
  exportProgress,
  exportLoanListPdf,
  isExportingLoanPdf = false,
  allUsers = [],
  loans = [],
  loanPayments = [],
  contributions = [],
  notify,
  downloadFileMobile,
  isMobileApp = false,
  embeddedInMainSidebar = false,
  selectedReportIdExternal,
  onSelectReportIdExternal,
}) => {
  const { knText } = useAppPreferences();
  const isDesktop = useIsDesktop();
  const availableYears = getAppAvailableYears ? getAppAvailableYears() : [2024, 2025, 2026, 2027, 2028];
  const currentSystemYear = new Date().getFullYear();

  const [internalSelectedReportId, setInternalSelectedReportId] = useState<ReportId>('dividend-pay');
  const selectedReportId = selectedReportIdExternal ?? internalSelectedReportId;
  const setSelectedReportId = (id: ReportId) => {
    setInternalSelectedReportId(id);
    onSelectReportIdExternal?.(id);
  };
  const [mobileExpandedId, setMobileExpandedId] = useState<ReportId | null>('dividend-pay');

  const [dividendYear, setDividendYear] = useState<number | 'all'>(collectionYear || currentSystemYear);
  const [bankInterestInput, setBankInterestInput] = useState<string>('');
  const [expensesInput, setExpensesInput] = useState<string>('');
  const [isExportingDividendExcel, setIsExportingDividendExcel] = useState(false);
  const [isPrintingDividend, setIsPrintingDividend] = useState(false);

  const [loanReportFilter, setLoanReportFilter] = useState<'active' | 'all' | 'settled'>('active');
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const parsedBankInterest = useMemo(() => {
    const val = parseFloat(bankInterestInput);
    return isNaN(val) || val < 0 ? 0 : val;
  }, [bankInterestInput]);

  const parsedExpenses = useMemo(() => {
    const val = parseFloat(expensesInput);
    return isNaN(val) || val < 0 ? 0 : val;
  }, [expensesInput]);

  const dividendCalculation = useMemo(() => {
    return calculateDividendPayout({
      allUsers,
      contributions,
      loans,
      loanPayments,
      targetYear: dividendYear,
      bankInterest: parsedBankInterest,
      expenses: parsedExpenses,
    });
  }, [allUsers, contributions, loans, loanPayments, dividendYear, parsedBankInterest, parsedExpenses]);

  const selectedMonthLabel = useMemo(() => {
    return MONTHS.find((m) => m.value === collectionMonth)?.label || `M${collectionMonth}`;
  }, [collectionMonth]);

  const reportDirectory: ReportMeta[] = useMemo(
    () => [
      {
        id: 'dividend-pay',
        group: 'Financial Statements',
        title: 'Dividend Pay',
        sidebarMeta: `.xlsx · Print PDF`,
        formatLabel: 'Spreadsheet (.xlsx) & Quick Print',
        description: 'Annual member dividend payout rounded off to lower ₹10.',
        icon: Coins,
      },
      {
        id: 'master',
        group: 'Financial Statements',
        title: 'Master Report',
        sidebarMeta: '.xlsx · All Years',
        formatLabel: 'Spreadsheet (.xlsx)',
        description:
          'Consolidated member summary report covering all member subscriptions, personal balances, loan commitments, and complete trust financial records across all recorded years.',
        icon: FileSpreadsheet,
      },
      {
        id: 'balance-sheet',
        group: 'Financial Statements',
        title: 'Balance Sheet',
        sidebarMeta: '.xlsx · Audit Statement',
        formatLabel: 'Audit Statement (.xlsx)',
        description:
          'Comprehensive audited trust balance sheet workbook featuring trust summary, member inflows, liquid cash vs bank reconciliation, and asset & liability ledger.',
        icon: Scale,
      },
      {
        id: 'monthly',
        group: 'Financial Statements',
        title: 'Monthly Report',
        sidebarMeta: `.xlsx · ${selectedMonthLabel} ${collectionYear}`,
        formatLabel: 'Cycle Statement (.xlsx)',
        description:
          'Monthly collections statement detailing member subscriptions, loan repayment installments, interest split, cash vs online modes, and verified transaction receipts.',
        icon: Calendar,
      },
      {
        id: 'member-statements',
        group: 'Member & Loan Exports',
        title: 'All Member Statements',
        sidebarMeta: `.zip · ${totalMembersCount} members`,
        formatLabel: 'Archive (.zip)',
        description:
          'Generates and packages individual PDF financial statements (savings, loan portfolio, and repayment records) for all group members into a single compressed ZIP archive.',
        icon: Archive,
      },
      {
        id: 'loan-list',
        group: 'Member & Loan Exports',
        title: 'Loan Portfolio & Balances',
        sidebarMeta: 'PDF · Quick Print',
        formatLabel: 'PDF & Quick Print',
        description:
          'Generates an A4 landscape print-ready PDF audit statement of all member loans, showing sanctioned amounts, installments paid, pending principal, interest received from members, monthly dues, and real-time statuses.',
        icon: FileText,
      },
      {
        id: 'backup',
        group: 'System',
        title: 'Send Backup',
        sidebarMeta: 'Email Dispatch · SMTP',
        formatLabel: 'Email Dispatch',
        description:
          'Instantly compiles the full financial ledger, member database, active loan portfolios, and collection logs, securely dispatching an offsite backup package.',
        icon: Mail,
      },
    ],
    [selectedMonthLabel, collectionYear, totalMembersCount]
  );

  const activeReport = useMemo(
    () => reportDirectory.find((r) => r.id === selectedReportId) || reportDirectory[0],
    [reportDirectory, selectedReportId]
  );

  const handleExportDividendExcel = async () => {
    try {
      setIsExportingDividendExcel(true);
      const res = await exportDividendPayExcel(dividendCalculation, {
        isMobileApp,
        downloadFileMobile,
      });
      if (res.success) {
        notify?.('success', `Dividend pay report exported successfully: ${res.fileName}`);
      }
    } catch (err: any) {
      console.error('Failed to export dividend Excel:', err);
      notify?.('error', `Failed to export Dividend pay report: ${err.message || 'Unknown error'}`);
    } finally {
      setIsExportingDividendExcel(false);
    }
  };

  const handlePrintDividendPdf = async () => {
    try {
      setIsPrintingDividend(true);
      const { doc, fileName } = generateDividendPayPdfDoc(dividendCalculation);
      quickPrintDividendPdf(doc, fileName, 'Dividend Pay Report');
    } catch (err: any) {
      console.error('Failed to print dividend PDF:', err);
      notify?.('error', `Failed to print Dividend pay report: ${err.message || 'Unknown error'}`);
    } finally {
      setIsPrintingDividend(false);
    }
  };

  const renderReportDetail = (report: ReportMeta, compact: boolean) => {
    switch (report.id) {
      case 'dividend-pay':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            {/* Parameter Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label
                  htmlFor="dividend-year-select"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {knText('Target Year')}
                </label>
                <select
                  id="dividend-year-select"
                  value={dividendYear}
                  onChange={(e) =>
                    setDividendYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="w-full h-10 px-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 cursor-pointer"
                >
                  {availableYears.map((y) => (
                    <option key={`dividend-year-${y}`} value={y}>
                      {knText('Year')} {y} {y === currentSystemYear ? `(${knText('Current')})` : ''}
                    </option>
                  ))}
                  <option value="all">{knText('All Years (Lifetime)')}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="dividend-bank-interest-input"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {knText('Bank Interest (₹)')}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-sm font-semibold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                  <input
                    id="dividend-bank-interest-input"
                    type="text"
                    inputMode="decimal"
                    value={bankInterestInput}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9.]/g, '');
                      const parts = raw.split('.');
                      const sanitized =
                        parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : raw;
                      setBankInterestInput(sanitized);
                    }}
                    placeholder="0"
                    className="w-full h-10 pl-7 pr-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold text-right font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    aria-label={knText('Bank Interest')}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="dividend-expenses-input"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {knText('Expenses (₹)')}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-sm font-semibold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                  <input
                    id="dividend-expenses-input"
                    type="text"
                    inputMode="decimal"
                    value={expensesInput}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9.]/g, '');
                      const parts = raw.split('.');
                      const sanitized =
                        parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : raw;
                      setExpensesInput(sanitized);
                    }}
                    placeholder="0"
                    className="w-full h-10 pl-7 pr-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold text-right font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    aria-label={knText('Expenses')}
                  />
                </div>
              </div>
            </div>

            {/* Live Calculation Readout (Single-Elevation Divider Ledger) */}
            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-baseline justify-between gap-4 flex-wrap">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {knText('Total Interest Earned')}
                </span>
                <div className="text-right">
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    ₹{dividendCalculation.totalInterestEarned.toLocaleString('en-IN')}
                  </span>
                  {parsedBankInterest > 0 && (
                    <span className="block text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {knText('Loan')} ₹{dividendCalculation.loanInterestEarned.toLocaleString('en-IN')} + {knText('Bank')} ₹
                      {parsedBankInterest.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>

              {parsedExpenses > 0 && (
                <div className="py-2.5 flex items-baseline justify-between gap-4 flex-wrap">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    {knText('Net Dividend Pool')}
                  </span>
                  <div className="text-right">
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      ₹{dividendCalculation.netDividendPool.toLocaleString('en-IN')}
                    </span>
                    <span className="block text-xs text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                      − ₹{parsedExpenses.toLocaleString('en-IN')} {knText('expenses')}
                    </span>
                  </div>
                </div>
              )}

              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {knText('Registered Members')}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {dividendCalculation.totalRegisteredMembers}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {knText('Dividend Rate')}
                </span>
                <span className="font-mono tabular-nums font-bold text-indigo-700 dark:text-indigo-300">
                  {Number(dividendCalculation.dividendPercentage.toFixed(2))}%
                </span>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-slate-800 dark:text-slate-100 font-semibold">
                  {knText('Current Payout / Member')}
                </span>
                <span className="font-mono tabular-nums text-base font-bold text-emerald-700 dark:text-emerald-400">
                  ₹{dividendCalculation.dividendPerMember.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                id="btn-export-dividend-excel"
                onClick={handleExportDividendExcel}
                disabled={
                  isExportingDividendExcel || dividendCalculation.totalRegisteredMembers === 0
                }
                className="flex-1 sm:flex-initial min-w-[170px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                title={knText('Download Dividend Payout Excel report with cash denominations')}
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>{isExportingDividendExcel ? knText('Exporting...') : knText('Download Excel')}</span>
              </button>

              <button
                type="button"
                id="btn-print-dividend-pdf"
                onClick={handlePrintDividendPdf}
                disabled={
                  isPrintingDividend || dividendCalculation.totalRegisteredMembers === 0
                }
                className="py-2.5 px-4 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                title={knText('Quick Print Dividend Report')}
              >
                {isPrintingDividend ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Printer className="w-4 h-4 shrink-0" />
                )}
                <span>{knText('Quick Print')}</span>
              </button>
            </div>
          </div>
        );

      case 'master':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Workbook Structure')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Multi-sheet consolidated workbook')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Member Coverage')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Payment status, subscriptions & loan totals')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Formatting')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Automatic column styling & official trust header')}
                </span>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                id="btn-export-master-report"
                onClick={exportAllDataToExcel}
                className="w-full sm:w-auto py-2.5 px-5 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                title={knText('Export all member contributions and financial data to Excel')}
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>{knText('Download Master Report')}</span>
                <ArrowRight className="w-4 h-4 opacity-80" />
              </button>
            </div>
          </div>
        );

      case 'balance-sheet':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Treasury Verification')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Real-time liquid cash vs bank reconciliation')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Loan Pool Ledger')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Cumulative interest earnings & principal pool')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Statement Grade')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Auditor-ready trust net worth reconciliation')}
                </span>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                id="btn-export-balance-sheet"
                onClick={exportBalanceSheetExcel}
                className="w-full sm:w-auto py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                title={knText('Download comprehensive trust Balance Sheet Excel report')}
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>{knText('Download Balance Sheet')}</span>
                <ArrowRight className="w-4 h-4 opacity-80" />
              </button>
            </div>
          </div>
        );

      case 'monthly':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3.5 max-w-md">
              <div>
                <label
                  htmlFor="reports-collection-month-select"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {knText('Collection Month')}
                </label>
                <select
                  id="reports-collection-month-select"
                  value={collectionMonth}
                  onChange={(e) => setCollectionMonth(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 cursor-pointer"
                >
                  {MONTHS.map((m) => (
                    <option key={`report-month-${m.value}`} value={m.value}>
                      {knText(m.label)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="reports-collection-year-select"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {knText('Collection Year')}
                </label>
                <select
                  id="reports-collection-year-select"
                  value={collectionYear}
                  onChange={(e) => setCollectionYear(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 cursor-pointer"
                >
                  {availableYears.map((y) => (
                    <option key={`report-year-${y}`} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Selected Cycle')}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {knText(selectedMonthLabel)} {collectionYear}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Included Breakdown')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Subscriptions, principal & interest split, cash vs online')}
                </span>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                id="btn-export-monthly-report"
                onClick={exportMonthlyCollectionsExcel}
                className="w-full sm:w-auto py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                title={knText('Export Monthly Collections Spreadsheet')}
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>{knText('Export')} {knText(selectedMonthLabel)} {collectionYear} {knText('Report')}</span>
                <ArrowRight className="w-4 h-4 opacity-80" />
              </button>
            </div>
          </div>
        );

      case 'member-statements':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Eligible Members')}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {totalMembersCount}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Statement Scope')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Savings contributions, loans & repayment logs')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Output Packaging')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Compressed ZIP archive with named PDFs')}
                </span>
              </div>
            </div>

            {isExportingAllStatements && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  <span>{knText('Generating member PDFs...')}</span>
                  <span>
                    {exportProgress?.current || 0} / {exportProgress?.total || totalMembersCount}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-200"
                    style={{
                      width: `${
                        (exportProgress?.total || 0) > 0
                          ? Math.min(
                              100,
                              Math.round(
                                ((exportProgress?.current || 0) / (exportProgress?.total || 1)) * 100
                              )
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                id="btn-export-all-member-statements-zip"
                onClick={exportAllMemberStatementsZip}
                disabled={isExportingAllStatements || totalMembersCount === 0}
                className="w-full sm:w-auto py-2.5 px-5 bg-purple-600 hover:bg-purple-700 active:scale-[0.99] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                title={knText('Download all group member statements as a ZIP archive')}
              >
                {isExportingAllStatements ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>
                      {knText('Exporting')} ({exportProgress?.current || 0}/{exportProgress?.total || 0})...
                    </span>
                  </>
                ) : (
                  <>
                    <Archive className="w-4 h-4 shrink-0" />
                    <span>{knText('Export Statements (ZIP)')}</span>
                    <ArrowRight className="w-4 h-4 opacity-80" />
                  </>
                )}
              </button>
            </div>
          </div>
        );

      case 'loan-list':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            <div>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                {knText('Portfolio Scope')}
              </span>
              <div className="inline-grid grid-cols-3 w-full sm:w-auto gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { key: 'active', label: 'Active Loans' },
                    { key: 'all', label: 'All Loans' },
                    { key: 'settled', label: 'Closed / Settled' },
                  ] as const
                ).map((opt) => {
                  const selected = loanReportFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setLoanReportFilter(opt.key)}
                      className={cn(
                        'py-1.5 px-3 text-xs font-semibold rounded-md transition-colors text-center cursor-pointer whitespace-nowrap',
                        selected
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      )}
                    >
                      {knText(opt.label)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Page Layout')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('A4 Landscape print-ready PDF')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Ledger Columns')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Member, sanction date, tenure, pending principal & interest')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                id="btn-quick-print-loan-list"
                onClick={async () => {
                  if (exportLoanListPdf) {
                    setIsPrinting(true);
                    try {
                      await exportLoanListPdf(loanReportFilter, true);
                    } finally {
                      setIsPrinting(false);
                    }
                  }
                }}
                disabled={isPrinting || isDownloading || isExportingLoanPdf}
                className="flex-1 sm:flex-initial min-w-[150px] py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                title={knText('Open print preview for 1-click quick printing')}
              >
                {isPrinting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Printer className="w-4 h-4 shrink-0" />
                )}
                <span>{knText('Quick Print')}</span>
              </button>

              <button
                type="button"
                id="btn-download-loan-list-pdf"
                onClick={async () => {
                  if (exportLoanListPdf) {
                    setIsDownloading(true);
                    try {
                      await exportLoanListPdf(loanReportFilter, false);
                    } finally {
                      setIsDownloading(false);
                    }
                  }
                }}
                disabled={isPrinting || isDownloading || isExportingLoanPdf}
                className="flex-1 sm:flex-initial min-w-[150px] py-2.5 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                title={knText('Download Loan List as PDF')}
              >
                {isDownloading ? (
                  <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-700 rounded-full animate-spin" />
                ) : (
                  <FileDown className="w-4 h-4 shrink-0" />
                )}
                <span>{knText('Download PDF')}</span>
              </button>
            </div>
          </div>
        );

      case 'backup':
        return (
          <div className="space-y-5" id={`report-card-${report.id}`}>
            {!compact && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {knText(report.description)}
              </p>
            )}

            <div className="border-t border-b border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200/80 dark:divide-slate-700/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4 flex-wrap">
                <span className="text-slate-500 dark:text-slate-400">{knText('Recipient')}</span>
                <span className="font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  jpvenu2000@gmail.com
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Transport')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Encrypted SMTP Transport')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{knText('Package Contents')}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {knText('Financial ledger, members, loans & collection logs')}
                </span>
              </div>
            </div>

            {!isSmtpConfigured && (
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{knText('SMTP configuration required in environment before dispatch.')}</span>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                id="btn-trigger-backup-now"
                onClick={triggerFullBackupReport}
                disabled={isSendingReport || isTriggeringReminders}
                className="w-full sm:w-auto py-2.5 px-5 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 active:scale-[0.99] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                title={knText('Send full financial backup report to jpvenu2000@gmail.com')}
              >
                {isSendingReport ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{knText('Generating Backup...')}</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4 shrink-0" />
                    <span>{knText('Send Backup')}</span>
                    <ArrowRight className="w-4 h-4 opacity-80" />
                  </>
                )}
              </button>
            </div>
          </div>
        );
    }
  };

  if (embeddedInMainSidebar) {
    return (
      <div id="reports-tab-container">
        {isDesktop ? (
          <section
            aria-label={knText(activeReport.title)}
            className="flex flex-col justify-start"
          >
            <div className="pb-4 mb-5 border-b border-slate-200 dark:border-slate-700/80 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 border border-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60 flex items-center justify-center shrink-0 shadow-2xs">
                  <activeReport.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {knText(activeReport.group)} · {knText(activeReport.formatLabel)}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                    {knText(activeReport.title)}
                  </h3>
                </div>
              </div>
            </div>

            {renderReportDetail(activeReport, false)}
          </section>
        ) : (
          <div className="space-y-2">
            {reportDirectory.map((item) => {
              const Icon = item.icon;
              const isExpanded = mobileExpandedId === item.id;
              const tileTints: Record<ReportId, string> = {
                'dividend-pay': 'bg-amber-50 text-amber-600 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/60',
                'master': 'bg-emerald-50 text-emerald-600 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/60',
                'balance-sheet': 'bg-sky-50 text-sky-600 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-400 dark:border-sky-800/60',
                'monthly': 'bg-cyan-50 text-cyan-600 border-cyan-200/80 dark:bg-cyan-950/50 dark:text-cyan-400 dark:border-cyan-800/60',
                'member-statements': 'bg-indigo-50 text-indigo-600 border-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-400 dark:border-indigo-800/60',
                'loan-list': 'bg-rose-50 text-rose-600 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800/60',
                'backup': 'bg-orange-50 text-orange-600 border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-400 dark:border-orange-800/60',
              };
              return (
                <div
                  key={item.id}
                  className={cn(
                    'rounded-xl border transition-all overflow-hidden',
                    isExpanded
                      ? 'bg-white dark:bg-slate-900 border-violet-200/90 dark:border-violet-700/70 ring-1 ring-violet-500/15 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700/80'
                  )}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpandedId((prev) => (prev === item.id ? null : item.id))
                    }
                    aria-expanded={isExpanded}
                    className={cn(
                      'w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer',
                      isExpanded
                        ? 'bg-violet-50/50 dark:bg-violet-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors',
                          isExpanded
                            ? 'bg-violet-600 text-white border-violet-600 shadow-2xs'
                            : tileTints[item.id]
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {knText(item.title)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono tabular-nums">
                          {knText(item.formatLabel)}
                        </div>
                      </div>
                    </div>

                    <span className={cn('shrink-0', isExpanded ? 'text-violet-600 dark:text-violet-300' : 'text-slate-400 dark:text-slate-400')}>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-3.5 pb-4 pt-3 border-t border-violet-100/80 dark:border-slate-700/60 space-y-4">
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {knText(item.description)}
                      </p>
                      {renderReportDetail(item, true)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="reports-tab-container">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xs overflow-hidden">
        {/* Top Utility Strip */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
              {knText('Reports & Exports')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {knText('7 utilities · Excel statements, PDF archives & offsite backup')}
            </p>
          </div>
        </div>

        {isDesktop ? (
          /* Desktop: Clean Sidebar Directory + Detail Workspace */
          <div className="grid grid-cols-[290px_1fr] xl:grid-cols-[310px_1fr] min-h-[480px]">
            <nav
              aria-label={knText('Reports Directory')}
              className="border-r border-slate-200 dark:border-slate-700/80 p-3 space-y-4 bg-slate-50/60 dark:bg-slate-900/40"
            >
              {REPORT_GROUPS.map((group) => {
                const items = reportDirectory.filter((r) => r.group === group);
                return (
                  <div key={group}>
                    <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                      {knText(group)}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((item) => {
                        const Icon = item.icon;
                        const isActive = selectedReportId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedReportId(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                              'w-full px-2.5 py-2.5 rounded-lg flex items-center gap-3 text-left transition-colors cursor-pointer group',
                              isActive
                                ? 'bg-indigo-600 text-white shadow-2xs'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                            )}
                          >
                            <Icon
                              className={cn(
                                'w-4 h-4 shrink-0 transition-colors',
                                isActive
                                  ? 'text-white'
                                  : 'text-slate-400 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <div
                                className={cn(
                                  'text-sm font-semibold truncate',
                                  isActive
                                    ? 'text-white'
                                    : 'text-slate-900 dark:text-slate-100'
                                )}
                              >
                                {knText(item.title)}
                              </div>
                              <div
                                className={cn(
                                  'text-[11px] truncate font-mono tabular-nums',
                                  isActive
                                    ? 'text-indigo-100'
                                    : 'text-slate-500 dark:text-slate-400'
                                )}
                              >
                                {knText(item.sidebarMeta)}
                              </div>
                            </div>
                            <ChevronRight
                              className={cn(
                                'w-4 h-4 shrink-0 transition-opacity',
                                isActive
                                  ? 'text-white opacity-100'
                                  : 'text-slate-400 opacity-0 group-hover:opacity-60'
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>

            {/* Right Detail Workspace */}
            <section
              aria-label={knText(activeReport.title)}
              className="p-6 xl:p-8 flex flex-col justify-start"
            >
              <div className="pb-4 mb-5 border-b border-slate-200 dark:border-slate-700/80 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <activeReport.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {knText(activeReport.group)} · {knText(activeReport.formatLabel)}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                      {knText(activeReport.title)}
                    </h3>
                  </div>
                </div>
              </div>

              {renderReportDetail(activeReport, false)}
            </section>
          </div>
        ) : (
          /* Mobile & Tablet: Clean Utility List (Unified Expandable Rows) */
          <div className="divide-y divide-slate-200 dark:divide-slate-700/80">
            {reportDirectory.map((item) => {
              const Icon = item.icon;
              const isExpanded = mobileExpandedId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpandedId((prev) => (prev === item.id ? null : item.id))
                    }
                    aria-expanded={isExpanded}
                    className={cn(
                      'w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer',
                      isExpanded
                        ? 'bg-slate-50/80 dark:bg-slate-800/60'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border',
                          isExpanded
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {knText(item.title)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {knText(item.formatLabel)}
                        </div>
                      </div>
                    </div>

                    <span className="text-slate-400 dark:text-slate-400 shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-5 pt-3 border-t border-slate-100 dark:border-slate-700/60 space-y-4">
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {knText(item.description)}
                      </p>
                      {renderReportDetail(item, true)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
