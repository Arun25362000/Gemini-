import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { Loan, LoanPayment, UserProfile } from '../types';
import { getSafeMemberDisplayName, isPraneshMember } from './utils';

export interface LoanListPdfOptions {
  loans: Loan[];
  loanPayments: LoanPayment[];
  allUsers: UserProfile[];
  filter?: 'all' | 'active' | 'settled';
  title?: string;
}

export interface LoanListPdfResult {
  doc: jsPDF;
  fileName: string;
  meta: {
    totalCount: number;
    activeCount: number;
    settledCount: number;
    totalSanctioned: number;
    totalRepaid: number;
    totalPendingPrincipal: number;
    totalInterestReceived: number;
    totalRemainingBalance?: number;
    totalCurrentDue: number;
  };
}

/**
 * Builds a pristine, print-ready PDF document for the current loan list view.
 * Includes member details, sanction dates, approved principals, repayment progress,
 * pending principal amounts, interest received from members, monthly dues, and live statuses.
 */
export function generateLoanListPdfDoc(options: LoanListPdfOptions): LoanListPdfResult {
  const { loans, loanPayments, allUsers, filter = 'active' } = options;
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Helper to determine if a loan payment belongs to a specific loan
  const isPaymentBelongingToLoan = (p: LoanPayment, loan: Loan): boolean => {
    if (p.loanId) return p.loanId === loan.id;
    const isMatchUser = (loan.userId && p.userId === loan.userId) ||
      (loan.userEmail && p.userEmail && loan.userEmail.toLowerCase().trim() === p.userEmail.toLowerCase().trim());
    if (isMatchUser) return true;
    if (isPraneshMember(p) && isPraneshMember(loan)) return true;
    return false;
  };

  // Build enhanced loan records
  const processedLoans = loans
    .filter(l => l.status !== 'declined') // Exclude declined loans from portfolio
    .map(loan => {
      const targetUser = allUsers.find(u => 
        (loan.userId && (u.uid === loan.userId || u.id === loan.userId)) || 
        (loan.userEmail && u.email && u.email.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
        (isPraneshMember(loan) && isPraneshMember(u))
      );
      const rawMemberName = getSafeMemberDisplayName(
        targetUser?.displayName || (loan as any).userName,
        targetUser?.phoneNumber || (targetUser as any)?.phone,
        loan.userEmail
      ) || 'Member';

      // Determine member's chronological loan sequence number (L#1, L#2, etc.)
      const userLoans = loans.filter(l => 
        (loan.userId && l.userId === loan.userId) || 
        (loan.userEmail && l.userEmail && l.userEmail.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
        (targetUser && ((l.userId && (l.userId === targetUser.uid || l.userId === targetUser.id)) || (l.userEmail && l.userEmail.toLowerCase().trim() === targetUser.email?.toLowerCase().trim())))
      );
      const getSanctionTime = (l: Loan): number => {
        const lAny = l as any;
        if (lAny.disbursementDate) {
          const d = new Date(lAny.disbursementDate).getTime();
          if (!isNaN(d)) return d;
        }
        if (l.approvedAt?.toDate) return l.approvedAt.toDate().getTime();
        if (l.approvedAt?.seconds) return l.approvedAt.seconds * 1000;
        if (lAny.loanDate) {
          const d = new Date(lAny.loanDate).getTime();
          if (!isNaN(d)) return d;
        }
        if (lAny.date) {
          const d = new Date(lAny.date).getTime();
          if (!isNaN(d)) return d;
        }
        if (l.createdAt?.toDate) return l.createdAt.toDate().getTime();
        if (l.createdAt?.seconds) return l.createdAt.seconds * 1000;
        return 0;
      };
      const sortedUserLoans = [...userLoans].sort((a, b) => getSanctionTime(a) - getSanctionTime(b));
      const seqIdx = sortedUserLoans.findIndex(l => l.id === loan.id);
      const seqNum = seqIdx >= 0 ? seqIdx + 1 : 1;
      const memberName = `${rawMemberName} (L#${seqNum})`;
      const memberPhone = targetUser?.phoneNumber || (targetUser as any)?.phone || (loan as any).userPhone || '-';

      const payments = loanPayments.filter(p => isPaymentBelongingToLoan(p, loan));
      const paidPayments = payments.filter(p => p.status === 'paid');
      const regularPaidPayments = paidPayments.filter(p => !p.isExtraPrincipal);
      const paidInstallmentsCount = regularPaidPayments.reduce((acc, p) => acc + (p.isAdvance && p.coveredMonths?.length ? p.coveredMonths.length : 1), 0);
      const totalPrincipalPaid = paidPayments.reduce((acc, p) => acc + (p.amount || 0), 0);
      const totalInterestPaid = paidPayments.reduce((acc, p) => acc + (Number(p.interest) || 0), 0);
      const approvedAmount = loan.approvedAmount || loan.amount || 0;
      const remainingPrincipal = Math.max(0, approvedAmount - totalPrincipalPaid);
      const installments = loan.installments || 10;
      const standardPrincipal = 5000;

      // Calculate remaining total (Principal + 0.5% interest on declining balance with base 5000)
      let remainingTotal = 0;
      if (remainingPrincipal > 0 && standardPrincipal > 0) {
        const remainingInstallments = Math.ceil(remainingPrincipal / standardPrincipal);
        for (let i = 0; i < remainingInstallments; i++) {
          const currentBalance = remainingPrincipal - (i * standardPrincipal);
          const interest = Math.round(Math.max(0, currentBalance * 0.005));
          const principalForThisMonth = i === remainingInstallments - 1 
            ? (remainingPrincipal % standardPrincipal || standardPrincipal) 
            : standardPrincipal;
          remainingTotal += (principalForThisMonth + interest);
        }
      }

      // Date parsing
      let sanctionDateStr = '-';
      let sanctionDateObj: Date | null = null;
      const parseDate = (val: any): Date | null => {
        if (!val) return null;
        if (typeof val.toDate === 'function') {
          try {
            const d = val.toDate();
            if (d instanceof Date && !isNaN(d.getTime())) return d;
          } catch {}
        }
        if (typeof val.seconds === 'number') return new Date(val.seconds * 1000);
        if (typeof val._seconds === 'number') return new Date(val._seconds * 1000);
        if (val instanceof Date && !isNaN(val.getTime())) return val;
        if (typeof val === 'string') {
          const d = new Date(val);
          if (!isNaN(d.getTime())) return d;
        }
        return null;
      };

      const dates = [
        parseDate(loan.approvedAt),
        parseDate(loan.createdAt),
        parseDate((loan as any).loanDate),
        parseDate((loan as any).date)
      ].filter(Boolean) as Date[];

      if (dates.length > 0) {
        sanctionDateObj = new Date(Math.max(...dates.map(d => d.getTime())));
      }

      if (sanctionDateObj && !isNaN(sanctionDateObj.getTime())) {
        sanctionDateStr = format(sanctionDateObj, 'dd-MMM-yyyy');
      }

      // When a loan is recorded in a month, its repayment cannot be due in the same month (starts next month)
      const loanStartsFuture = Boolean(sanctionDateObj && (
        sanctionDateObj.getFullYear() > currentYear ||
        (sanctionDateObj.getFullYear() === currentYear && (sanctionDateObj.getMonth() + 1) >= currentMonth)
      ));

      // Calculate principal balance at the start of the current month (before current month repayments)
      const priorPaidPayments = paidPayments.filter(p => (p.year < currentYear) || (p.year === currentYear && p.month < currentMonth));
      const priorPrincipalPaid = priorPaidPayments.reduce((acc, p) => acc + (p.amount || 0), 0);
      const startOfCurrentMonthPrincipal = Math.max(0, approvedAmount - priorPrincipalPaid);

      // Current month total EMI calculation (Principal installment + interest for current month)
      const currentMonthInterest = Math.round(startOfCurrentMonthPrincipal * 0.005);
      const currentMonthPrincipal = Math.min(5000, startOfCurrentMonthPrincipal);
      const currentMonthDue = (startOfCurrentMonthPrincipal > 0 && !loanStartsFuture) 
        ? (currentMonthPrincipal + currentMonthInterest) 
        : 0;

      // Monthly payment check for current month
      const isPaidThisMonth = payments.some(p => p.month === currentMonth && p.year === currentYear && p.status === 'paid');
      const isPendingThisMonth = payments.some(p => p.month === currentMonth && p.year === currentYear && p.status === 'pending');
      const isFullyPaid = loan.status === 'paid' || remainingPrincipal <= 0;
      const isLate = !isFullyPaid && !isPaidThisMonth && !isPendingThisMonth && now.getDate() > 10 && !loanStartsFuture;

      let statusLabel = 'ACTIVE';
      if (isFullyPaid) {
        statusLabel = 'CLOSED / SETTLED';
      } else if (isPaidThisMonth) {
        statusLabel = 'PAID';
      } else if (isPendingThisMonth) {
        statusLabel = 'AWAITING APPROVAL';
      } else if (loanStartsFuture) {
        const startMonthDate = sanctionDateObj 
          ? new Date(sanctionDateObj.getFullYear(), sanctionDateObj.getMonth() + 1, 1)
          : new Date(currentYear, currentMonth, 1);
        const startsMonthLabel = format(startMonthDate, 'MMM').toUpperCase();
        statusLabel = `STARTS ${startsMonthLabel}`;
      } else if (isLate) {
        statusLabel = 'OVERDUE';
      } else {
        statusLabel = 'PENDING (DUE)';
      }

      return {
        loan,
        memberName,
        memberPhone,
        memberEmail: targetUser?.email || loan.userEmail,
        sanctionDateStr,
        sanctionDateObj,
        approvedAmount,
        paidInstallmentsCount,
        totalInstallments: installments,
        totalPrincipalPaid,
        totalInterestPaid,
        remainingPrincipal,
        remainingTotal,
        currentMonthDue,
        isFullyPaid,
        isPaidThisMonth,
        isLate,
        statusLabel
      };
    });

  // Filter based on option
  const filteredLoans = processedLoans.filter(item => {
    if (filter === 'active') return !item.isFullyPaid;
    if (filter === 'settled') return item.isFullyPaid;
    return true; // 'all'
  });

  // Calculate totals
  const totalSanctioned = filteredLoans.reduce((sum, item) => sum + item.approvedAmount, 0);
  const totalRepaid = filteredLoans.reduce((sum, item) => sum + item.totalPrincipalPaid, 0);
  const totalPendingPrincipal = filteredLoans.reduce((sum, item) => sum + item.remainingPrincipal, 0);
  const totalInterestReceived = filteredLoans.reduce((sum, item) => sum + item.totalInterestPaid, 0);
  const totalRemainingBalance = filteredLoans.reduce((sum, item) => sum + item.remainingTotal, 0);
  const totalCurrentDue = filteredLoans.reduce((sum, item) => sum + item.currentMonthDue, 0);

  const activeCount = processedLoans.filter(l => !l.isFullyPaid).length;
  const settledCount = processedLoans.filter(l => l.isFullyPaid).length;

  // Initialize jsPDF in A4 Landscape
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Primary Colors
  const darkIndigo = [30, 27, 75]; // #1e1b4b
  const indigoPrimary = [79, 70, 229]; // #4f46e5
  const slate600 = [71, 85, 105];

  // Header Section
  doc.setFontSize(18);
  doc.setTextColor(darkIndigo[0], darkIndigo[1], darkIndigo[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('UNNATI TRUST (R)', pageWidth / 2, 14, { align: 'center' });

  doc.setFontSize(12);
  doc.setTextColor(indigoPrimary[0], indigoPrimary[1], indigoPrimary[2]);
  doc.setFont('helvetica', 'bold');
  const filterLabel = filter === 'active' ? 'Active Loans Portfolio' : (filter === 'settled' ? 'Settled / Closed Loans' : 'Complete Loan Portfolio');
  doc.text(`Loan Portfolio & Balances Statement (${filterLabel})`, pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(slate600[0], slate600[1], slate600[2]);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated on: ${format(now, 'dd-MMM-yyyy hh:mm a')}  •  Cycle: ${format(now, 'MMMM yyyy')}  •  Total Records: ${filteredLoans.length}`,
    pageWidth / 2,
    25,
    { align: 'center' }
  );

  // Divider Line
  doc.setDrawColor(203, 213, 225); // Slate 300
  doc.setLineWidth(0.4);
  doc.line(14, 28, pageWidth - 14, 28);

  // Summary Metrics Bar (5 Cards at top)
  const boxY = 31;
  const boxHeight = 13;
  const marginX = 14;
  const availableWidth = pageWidth - (marginX * 2);
  const boxCount = 5;
  const boxGap = 3;
  const boxWidth = (availableWidth - (boxGap * (boxCount - 1))) / boxCount;

  const summaryBoxes = [
    { label: 'LOANS IN VIEW', value: `${filteredLoans.length} (${activeCount} Active / ${settledCount} Closed)`, bg: [248, 250, 252], border: [226, 232, 240], text: [15, 23, 42] },
    { label: 'TOTAL SANCTIONED', value: `Rs. ${totalSanctioned.toLocaleString('en-IN')}`, bg: [238, 242, 255], border: [199, 210, 254], text: [67, 56, 202] },
    { label: 'TOTAL PRINCIPAL REPAID', value: `Rs. ${totalRepaid.toLocaleString('en-IN')}`, bg: [236, 253, 245], border: [167, 243, 208], text: [4, 120, 87] },
    { label: 'PENDING PRINCIPAL', value: `Rs. ${totalPendingPrincipal.toLocaleString('en-IN')}`, bg: [255, 241, 242], border: [254, 205, 211], text: [190, 18, 60] },
    { label: 'INTEREST RECEIVED', value: `Rs. ${Math.round(totalInterestReceived).toLocaleString('en-IN')}`, bg: [254, 243, 199], border: [253, 230, 138], text: [180, 83, 9] },
  ];

  summaryBoxes.forEach((box, i) => {
    const curX = marginX + (i * (boxWidth + boxGap));
    doc.setFillColor(box.bg[0], box.bg[1], box.bg[2]);
    doc.setDrawColor(box.border[0], box.border[1], box.border[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(curX, boxY, boxWidth, boxHeight, 1.5, 1.5, 'FD');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(box.label, curX + (boxWidth / 2), boxY + 4.5, { align: 'center' });

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(box.text[0], box.text[1], box.text[2]);
    doc.text(box.value, curX + (boxWidth / 2), boxY + 10, { align: 'center' });
  });

  // Table Body Rows
  const tableRows = filteredLoans.map((item, idx) => {
    return [
      String(idx + 1),
      item.memberName,
      item.sanctionDateStr,
      `Rs. ${item.approvedAmount.toLocaleString('en-IN')}`,
      `${item.paidInstallmentsCount} / ${item.totalInstallments} Paid`,
      `Rs. ${item.totalPrincipalPaid.toLocaleString('en-IN')}`,
      `Rs. ${item.remainingPrincipal.toLocaleString('en-IN')}`,
      `Rs. ${Math.round(item.totalInterestPaid).toLocaleString('en-IN')}`,
      item.currentMonthDue > 0 ? `Rs. ${Math.round(item.currentMonthDue).toLocaleString('en-IN')}` : '-',
      item.statusLabel
    ];
  });

  if (tableRows.length === 0) {
    tableRows.push(['-', 'No loans matching the selected filter', '-', '-', '-', '-', '-', '-', '-', '-']);
  }

  // Footer totals row
  const tableFoot = [
    [
      'TOTAL',
      `${filteredLoans.length} Loans`,
      '-',
      `Rs. ${totalSanctioned.toLocaleString('en-IN')}`,
      '-',
      `Rs. ${totalRepaid.toLocaleString('en-IN')}`,
      `Rs. ${totalPendingPrincipal.toLocaleString('en-IN')}`,
      `Rs. ${Math.round(totalInterestReceived).toLocaleString('en-IN')}`,
      `Rs. ${Math.round(totalCurrentDue).toLocaleString('en-IN')}`,
      '-'
    ]
  ];

  autoTable(doc, {
    startY: 48,
    head: [[
      '#',
      'Member Name',
      'Sanction Date',
      'Sanctioned (Rs.)',
      'Progress',
      'Principal Repaid',
      'Pending Principal',
      'Interest Received',
      `Due (${format(now, 'MMM')})`,
      'Status'
    ]],
    body: tableRows,
    foot: tableFoot,
    theme: 'striped',
    showHead: 'everyPage',
    showFoot: 'lastPage',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.2,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      textColor: [30, 41, 59],
      valign: 'middle'
    },
    headStyles: {
      fillColor: [30, 27, 75],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left'
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 8,
      lineWidth: 0.3,
      lineColor: [203, 213, 225]
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { cellWidth: 46 },
      2: { halign: 'center', cellWidth: 26 },
      3: { halign: 'right', cellWidth: 28, fontStyle: 'bold' },
      4: { halign: 'center', cellWidth: 24 },
      5: { halign: 'right', cellWidth: 28 },
      6: { halign: 'right', cellWidth: 28, fontStyle: 'bold', textColor: [190, 18, 60] },
      7: { halign: 'right', cellWidth: 30, fontStyle: 'bold', textColor: [180, 83, 9] },
      8: { halign: 'right', cellWidth: 26, fontStyle: 'bold', textColor: [67, 56, 202] },
      9: { halign: 'center', cellWidth: 23 }
    },
    didParseCell: (data) => {
      // Color status cells in the body
      if (data.section === 'body' && data.column.index === 9) {
        const text = String(data.cell.raw || '');
        if (text.includes('CLOSED')) {
          data.cell.styles.textColor = [4, 120, 87]; // emerald
          data.cell.styles.fontStyle = 'bold';
        } else if (text.includes('OVERDUE')) {
          data.cell.styles.textColor = [225, 29, 72]; // rose
          data.cell.styles.fontStyle = 'bold';
        } else if (text.includes('PAID')) {
          data.cell.styles.textColor = [16, 185, 129];
          data.cell.styles.fontStyle = 'bold';
        } else if (text.includes('STARTS')) {
          data.cell.styles.textColor = [2, 132, 199]; // sky blue
          data.cell.styles.fontStyle = 'bold';
        } else {
          data.cell.styles.textColor = [79, 70, 229];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    didDrawPage: () => {
      // Page numbering & footer disclaimer
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text(
        'Confidential • Unnati Trust (R) Internal Accounting & Audit Records',
        14,
        pageHeight - 6
      );
      doc.text(
        `Page ${(doc as any).internal.getNumberOfPages()}`,
        pageWidth - 14,
        pageHeight - 6,
        { align: 'right' }
      );
    }
  });

  const fileName = `Unnati_Loan_Portfolio_${filter.toUpperCase()}_${format(now, 'ddMMMyyyy_HHmm')}.pdf`;

  return {
    doc,
    fileName,
    meta: {
      totalCount: filteredLoans.length,
      activeCount,
      settledCount,
      totalSanctioned,
      totalRepaid,
      totalPendingPrincipal,
      totalInterestReceived,
      totalRemainingBalance,
      totalCurrentDue
    }
  };
}

export interface SingleLoanRepaymentPdfOptions {
  loan: Loan;
  allLoans?: Loan[];
  loanPayments: LoanPayment[];
  allUsers: UserProfile[];
  paidInstallments?: number;
  totalTenure?: number;
  remainingTotal?: number;
  statusLabel?: string;
}

export interface SingleLoanRepaymentPdfResult {
  doc: jsPDF;
  fileName: string;
}

/**
 * Generates an A4 Portrait print-ready Loan Repayment Record for a single loan,
 * separating Regular Principal, Extra Principal Paid, and Interest Paid with full reconciliation.
 */
export function generateSingleLoanRepaymentRecordPdfDoc(
  options: SingleLoanRepaymentPdfOptions
): SingleLoanRepaymentPdfResult {
  const {
    loan,
    allLoans = [],
    loanPayments,
    allUsers,
    paidInstallments: passedPaidInstallments,
    totalTenure: passedTotalTenure,
    remainingTotal: passedRemainingTotal,
    statusLabel
  } = options;

  const now = new Date();
  const exportDateStr = format(now, 'dd-MMM-yyyy hh:mm a');

  const targetUser = allUsers.find(
    u =>
      (loan.userId && u.uid === loan.userId) ||
      (loan.userEmail && u.email?.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
      (isPraneshMember(loan) && isPraneshMember(u))
  );

  const rawName = targetUser?.displayName || (loan as any).userName || loan.userEmail?.split('@')[0] || 'Member';
  const memberPhone = targetUser?.phoneNumber || (targetUser as any)?.phone || (loan as any).phoneNumber || '-';
  const memberEmail = targetUser?.email || loan.userEmail || '-';
  const memberName = getSafeMemberDisplayName(targetUser || rawName, memberPhone, memberEmail) || rawName;

  // Chronological loan sequence number (L#1, L#2, ...)
  const getSanctionTime = (l: Loan): number => {
    if (l.approvedAt?.toDate) return l.approvedAt.toDate().getTime();
    if (l.approvedAt?.seconds) return l.approvedAt.seconds * 1000;
    if (l.approvedAt instanceof Date) return l.approvedAt.getTime();
    if (typeof l.approvedAt === 'string') {
      const d = new Date(l.approvedAt);
      if (!isNaN(d.getTime())) return d.getTime();
    }
    if (l.createdAt?.toDate) return l.createdAt.toDate().getTime();
    if (l.createdAt?.seconds) return l.createdAt.seconds * 1000;
    return 0;
  };
  const sourceLoans = allLoans.length > 0 ? allLoans : [loan];
  const userLoans = sourceLoans.filter(
    other =>
      (other.status === 'approved' || other.status === 'paid') &&
      (
        (loan.userId && other.userId === loan.userId) ||
        (loan.userEmail && other.userEmail && other.userEmail.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
        (targetUser &&
          ((other.userId && other.userId === targetUser.uid) ||
            (other.userEmail && targetUser.email && other.userEmail.toLowerCase().trim() === targetUser.email.toLowerCase().trim())))
      )
  );
  const sortedUserLoans = [...userLoans].sort((a, b) => getSanctionTime(a) - getSanctionTime(b));
  const seqIdx = sortedUserLoans.findIndex(l => l.id === loan.id);
  const seqNum = seqIdx >= 0 ? seqIdx + 1 : 1;

  const sanctionMs = getSanctionTime(loan);
  const sanctionDateStr = sanctionMs > 0 ? format(new Date(sanctionMs), 'dd-MMM-yyyy') : '-';
  const refCode = `LN-${(loan.id || 'RECORD').slice(-6).toUpperCase()}`;

  // Payments belonging to this specific loan
  const paidPayments = loanPayments.filter(p => p.loanId === loan.id && p.status === 'paid');

  const isExtraPayment = (p: LoanPayment): boolean => {
    if (p.isExtraPrincipal) return true;
    const note = ((p as any).note || '').toLowerCase();
    return note.includes('additional principal');
  };

  let regularPrincipalPaid = 0;
  let extraPrincipalPaid = 0;
  let totalInterestPaid = 0;

  const sortedPayments = [...paidPayments].sort((a, b) => {
    const ymA = (a.year || 0) * 100 + (a.month || 0);
    const ymB = (b.year || 0) * 100 + (b.month || 0);
    if (ymA !== ymB) return ymA - ymB;
    const extraA = isExtraPayment(a) ? 1 : 0;
    const extraB = isExtraPayment(b) ? 1 : 0;
    if (extraA !== extraB) return extraA - extraB;
    const tA = a.timestamp?.seconds || (a.timestamp?.toDate ? a.timestamp.toDate().getTime() / 1000 : 0);
    const tB = b.timestamp?.seconds || (b.timestamp?.toDate ? b.timestamp.toDate().getTime() / 1000 : 0);
    return tA - tB;
  });

  const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const ledgerRows = sortedPayments.map((p, idx) => {
    const amt = Number(p.amount) || 0;
    const intr = Number(p.interest) || 0;
    const isExtra = isExtraPayment(p);
    const regPrin = isExtra ? 0 : amt;
    const extPrin = isExtra ? amt : 0;

    regularPrincipalPaid += regPrin;
    extraPrincipalPaid += extPrin;
    totalInterestPaid += intr;

    let pDate = '-';
    if (p.timestamp?.toDate) pDate = format(p.timestamp.toDate(), 'dd-MMM-yyyy');
    else if (p.timestamp?.seconds) pDate = format(new Date(p.timestamp.seconds * 1000), 'dd-MMM-yyyy');
    else if (p.timestamp instanceof Date) pDate = format(p.timestamp, 'dd-MMM-yyyy');
    else if ((p as any).approvedAt?.toDate) pDate = format((p as any).approvedAt.toDate(), 'dd-MMM-yyyy');

    const periodStr =
      p.month && p.year && MONTH_NAMES[p.month]
        ? `${MONTH_NAMES[p.month]} ${p.year}`
        : '-';

    const typeLabel = isExtra
      ? 'Extra Principal'
      : (p as any).isSettlement
        ? 'Settlement'
        : p.isAdvance
          ? 'Advance EMI'
          : 'Regular EMI';

    const mode = (p.paymentMode || p.paymentMethod || (p as any).mode || '-').toUpperCase();

    return [
      String(idx + 1),
      periodStr,
      pDate,
      typeLabel,
      mode,
      `Rs. ${regPrin.toLocaleString('en-IN')}`,
      `Rs. ${extPrin.toLocaleString('en-IN')}`,
      `Rs. ${intr.toLocaleString('en-IN')}`,
      `Rs. ${(amt + intr).toLocaleString('en-IN')}`
    ];
  });

  const totalPrincipalPaid = regularPrincipalPaid + extraPrincipalPaid;
  const grandTotalPaid = totalPrincipalPaid + totalInterestPaid;
  const sanctionedPrincipal = Number(loan.approvedAmount || loan.amount || 0);
  const remainingPrincipal = Math.max(0, sanctionedPrincipal - totalPrincipalPaid);

  // Accurate fallback installment count if not provided
  const paidInstallmentMonths = new Set<string>();
  let fallbackPaidCount = 0;
  paidPayments
    .filter(p => !isExtraPayment(p))
    .forEach(p => {
      if (p.isAdvance && Array.isArray(p.coveredMonths) && p.coveredMonths.length > 0) {
        p.coveredMonths.forEach((cm: any) => {
          if (cm?.year && cm?.month) paidInstallmentMonths.add(`${cm.year}-${cm.month}`);
          else fallbackPaidCount += 1;
        });
      } else if (p.year && p.month) {
        paidInstallmentMonths.add(`${p.year}-${p.month}`);
      } else {
        fallbackPaidCount += 1;
      }
    });
  const computedPaidInstallments = paidInstallmentMonths.size + fallbackPaidCount;
  const totalTenure = passedTotalTenure ?? (loan.installments || 10);
  const paidInstallments = passedPaidInstallments ?? computedPaidInstallments;

  // Remaining total balance (Principal + projected future 0.5% interest) if not provided
  let remainingTotal = passedRemainingTotal;
  if (remainingTotal === undefined) {
    let remTotal = 0;
    if (remainingPrincipal > 0) {
      const remInst = Math.ceil(remainingPrincipal / 5000);
      for (let i = 0; i < remInst; i++) {
        const curBal = remainingPrincipal - i * 5000;
        const nextInt = Math.round(Math.max(0, curBal * 0.005));
        const nextPrin = i === remInst - 1 ? (remainingPrincipal % 5000 || 5000) : 5000;
        remTotal += nextPrin + nextInt;
      }
    }
    remainingTotal = remTotal;
  }

  const effectiveStatus = statusLabel || (loan.status === 'paid' || remainingPrincipal <= 0 ? 'Closed' : 'Active');

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 12;
  const availWidth = pageWidth - marginX * 2;

  // Header
  doc.setFontSize(17);
  doc.setTextColor(30, 27, 75);
  doc.setFont('helvetica', 'bold');
  doc.text('UNNATI TRUST (R)', pageWidth / 2, 15, { align: 'center' });

  doc.setFontSize(11.5);
  doc.setTextColor(79, 70, 229);
  doc.setFont('helvetica', 'bold');
  doc.text('INDIVIDUAL LOAN REPAYMENT RECORD', pageWidth / 2, 21.5, { align: 'center' });

  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Ref: ${refCode}   •   Slot: L#${seqNum}   •   Sanctioned: ${sanctionDateStr}   •   Printed: ${exportDateStr}`,
    pageWidth / 2,
    27,
    { align: 'center' }
  );

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.45);
  doc.line(marginX, 30, pageWidth - marginX, 30);

  // Borrower & Loan Summary Table
  autoTable(doc, {
    startY: 33,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 2.5,
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
      textColor: [30, 41, 59]
    },
    body: [
      [
        { content: 'Borrower:', styles: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 32 } },
        { content: `${memberName} (L#${seqNum})`, styles: { fontStyle: 'bold', cellWidth: 61 } },
        { content: 'Sanctioned Principal:', styles: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 36 } },
        { content: `Rs. ${sanctionedPrincipal.toLocaleString('en-IN')}`, styles: { fontStyle: 'bold' } }
      ],
      [
        { content: 'Phone / Email:', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        { content: `${memberPhone}${memberEmail && memberEmail !== '-' ? ` / ${memberEmail}` : ''}` },
        { content: 'Installment Progress:', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        { content: `${paidInstallments} / ${totalTenure} Paid`, styles: { fontStyle: 'bold' } }
      ],
      [
        { content: 'Current Status:', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        { content: effectiveStatus.toUpperCase(), styles: { fontStyle: 'bold', textColor: [79, 70, 229] } },
        { content: 'Remaining Principal:', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        {
          content: `Rs. ${remainingPrincipal.toLocaleString('en-IN')} (Est. Due: Rs. ${remainingTotal.toLocaleString('en-IN')})`,
          styles: { fontStyle: 'bold', textColor: remainingPrincipal === 0 ? [5, 150, 105] : [190, 18, 60] }
        }
      ]
    ]
  });

  const afterInfoY = ((doc as any).lastAutoTable?.finalY || 56) + 4;

  // 4 Exact Summary Cards: Regular Principal, Extra Principal Paid, Interest Paid, Total Paid
  const cardGap = 3;
  const cardW = (availWidth - cardGap * 3) / 4;
  const cardH = 15;
  const metricCards = [
    {
      label: 'REGULAR PRINCIPAL',
      value: `Rs. ${regularPrincipalPaid.toLocaleString('en-IN')}`,
      bg: [238, 242, 255],
      border: [199, 210, 254],
      text: [67, 56, 202]
    },
    {
      label: 'EXTRA PRINCIPAL PAID',
      value: `Rs. ${extraPrincipalPaid.toLocaleString('en-IN')}`,
      bg: [245, 243, 255],
      border: [221, 214, 254],
      text: [109, 40, 217]
    },
    {
      label: 'INTEREST PAID',
      value: `Rs. ${totalInterestPaid.toLocaleString('en-IN')}`,
      bg: [255, 251, 235],
      border: [253, 230, 138],
      text: [180, 83, 9]
    },
    {
      label: 'TOTAL AMOUNT PAID',
      value: `Rs. ${grandTotalPaid.toLocaleString('en-IN')}`,
      bg: [236, 253, 245],
      border: [167, 243, 208],
      text: [4, 120, 87]
    }
  ];

  metricCards.forEach((mc, i) => {
    const cx = marginX + i * (cardW + cardGap);
    doc.setFillColor(mc.bg[0], mc.bg[1], mc.bg[2]);
    doc.setDrawColor(mc.border[0], mc.border[1], mc.border[2]);
    doc.setLineWidth(0.35);
    doc.roundedRect(cx, afterInfoY, cardW, cardH, 1.8, 1.8, 'FD');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(mc.label, cx + cardW / 2, afterInfoY + 5, { align: 'center' });

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(mc.text[0], mc.text[1], mc.text[2]);
    doc.text(mc.value, cx + cardW / 2, afterInfoY + 11.5, { align: 'center' });
  });

  // Reconciliation Note
  const reconY = afterInfoY + cardH + 4.5;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Principal Reconciliation: Regular (Rs. ${regularPrincipalPaid.toLocaleString('en-IN')}) + Extra (Rs. ${extraPrincipalPaid.toLocaleString('en-IN')}) = Total Principal Paid (Rs. ${totalPrincipalPaid.toLocaleString('en-IN')})`,
    pageWidth / 2,
    reconY,
    { align: 'center' }
  );

  // Payment-by-Payment Repayment Ledger Table
  autoTable(doc, {
    startY: reconY + 3,
    margin: { left: marginX, right: marginX },
    head: [['#', 'Period', 'Payment Date', 'Type', 'Mode', 'Regular Prin.', 'Extra Prin.', 'Interest', 'Total Paid']],
    body: ledgerRows.length > 0 ? ledgerRows : [['-', 'No repayments recorded yet', '-', '-', '-', 'Rs. 0', 'Rs. 0', 'Rs. 0', 'Rs. 0']],
    foot: [
      [
        'TOTAL',
        `${paidPayments.length} Txn(s)`,
        '-',
        '-',
        '-',
        `Rs. ${regularPrincipalPaid.toLocaleString('en-IN')}`,
        `Rs. ${extraPrincipalPaid.toLocaleString('en-IN')}`,
        `Rs. ${totalInterestPaid.toLocaleString('en-IN')}`,
        `Rs. ${grandTotalPaid.toLocaleString('en-IN')}`
      ]
    ],
    theme: 'striped',
    showHead: 'everyPage',
    showFoot: 'lastPage',
    styles: {
      font: 'helvetica',
      fontSize: 7.8,
      cellPadding: 2.1,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      textColor: [30, 41, 59],
      valign: 'middle'
    },
    headStyles: {
      fillColor: [30, 27, 75],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8,
      halign: 'center'
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 8,
      lineWidth: 0.3,
      lineColor: [203, 213, 225]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 21, halign: 'left', fontStyle: 'bold' },
      2: { cellWidth: 23, halign: 'center' },
      3: { cellWidth: 26, halign: 'center' },
      4: { cellWidth: 16, halign: 'center' },
      5: { cellWidth: 23, halign: 'right' },
      6: { cellWidth: 22, halign: 'right' },
      7: { cellWidth: 20, halign: 'right' },
      8: { cellWidth: 25, halign: 'right', fontStyle: 'bold' }
    },
    didParseCell: (data) => {
      if (data.section === 'foot' && data.column.index >= 5) {
        data.cell.styles.halign = 'right';
      }
      if (data.section === 'body' && data.column.index === 3) {
        const text = String(data.cell.raw || '');
        if (text === 'Extra Principal') {
          data.cell.styles.textColor = [109, 40, 217];
          data.cell.styles.fontStyle = 'bold';
        } else if (text === 'Regular EMI') {
          data.cell.styles.textColor = [5, 150, 105];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    didDrawPage: () => {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('Confidential • Unnati Trust (R) Official Loan Repayment Record', marginX, pageHeight - 7);
      doc.text(
        `Page ${(doc as any).internal.getNumberOfPages()}`,
        pageWidth - marginX,
        pageHeight - 7,
        { align: 'right' }
      );
    }
  });

  const safeSlug = memberName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Member';
  const fileName = `Unnati_Loan_Repayment_${safeSlug}_L${seqNum}_${format(now, 'ddMMMyyyy')}.pdf`;

  return { doc, fileName };
}

import { universalQuickPrintPdf } from './printService';

/**
 * Triggers instant printing of the generated PDF document across all devices (Android APK, mobile, tablet, desktop).
 */
export function quickPrintLoanPdf(doc: jsPDF, fileName: string = 'Loan_Statement.pdf', documentTitle?: string): void {
  universalQuickPrintPdf(doc, fileName, documentTitle || 'Loan Statement');
}
