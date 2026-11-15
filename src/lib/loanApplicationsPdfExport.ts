import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { Loan, LoanPayment, UserProfile } from '../types';
import { getSafeMemberDisplayName, normalizePhoneNumber, isPraneshMember } from './utils';

export interface LoanApplicationsPdfOptions {
  loans: Loan[];
  allUsers: UserProfile[];
  filter?: 'all' | 'active' | 'closed';
  title?: string;
}

export interface LoanApplicationsPdfResult {
  doc: jsPDF;
  fileName: string;
  meta: {
    totalApplications: number;
    activeCount: number;
    closedCount: number;
    pendingCount: number;
    uniqueApplicantsCount: number;
    uniquePhonesCount: number;
    totalAmount: number;
    activeAmount: number;
    closedAmount: number;
  };
}

export function generateLoanApplicationsPdfDoc(options: LoanApplicationsPdfOptions): LoanApplicationsPdfResult {
  const { loans, allUsers, title = 'Loan Applications Statement', filter = 'all' } = options;
  const now = new Date();
  const exportDateStr = format(now, 'dd-MMM-yyyy hh:mm a');

  // Filter out declined applications; only include active and closed applications
  let validLoans = loans.filter(l => l.status !== 'declined');

  if (filter === 'active') {
    validLoans = validLoans.filter(l => l.status !== 'paid');
  } else if (filter === 'closed') {
    validLoans = validLoans.filter(l => l.status === 'paid');
  }

  // Calculate metrics
  const activeCount = validLoans.filter(l => l.status === 'approved').length;
  const closedCount = validLoans.filter(l => l.status === 'paid').length;
  const pendingCount = validLoans.filter(l => l.status === 'pending').length;

  const totalAmount = validLoans.reduce((sum, l) => sum + (l.approvedAmount || l.amount || 0), 0);
  const activeAmount = validLoans
    .filter(l => l.status !== 'paid')
    .reduce((sum, l) => sum + (l.approvedAmount || l.amount || 0), 0);
  const closedAmount = validLoans
    .filter(l => l.status === 'paid')
    .reduce((sum, l) => sum + (l.approvedAmount || l.amount || 0), 0);

  const uniqueApplicants = new Set<string>();
  const uniquePhones = new Set<string>();

  validLoans.forEach(loan => {
    const targetUser = allUsers.find(
      u => (loan.userId && u.uid === loan.userId) ||
           (loan.userEmail && u.email?.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
           (isPraneshMember(loan) && isPraneshMember(u))
    );
    const identifier = targetUser?.uid || targetUser?.email || loan.userId || loan.userEmail;
    if (identifier) uniqueApplicants.add(identifier.toLowerCase().trim());

    const rawPhone = targetUser?.phoneNumber || (targetUser as any)?.phone;
    const normPhone = normalizePhoneNumber(rawPhone);
    if (normPhone) uniquePhones.add(normPhone);
  });

  const uniqueApplicantsCount = uniqueApplicants.size;
  const uniquePhonesCount = uniquePhones.size;

  // Initialize jsPDF in A4 Landscape for pristine presentation of 9 columns
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
  const marginX = 14;

  // Primary Colors
  const darkIndigo = [30, 27, 75]; // #1e1b4b
  const indigoPrimary = [79, 70, 229]; // #4f46e5
  const slate600 = [71, 85, 105];

  // ==================== DOCUMENT HEADER ====================
  doc.setFontSize(18);
  doc.setTextColor(darkIndigo[0], darkIndigo[1], darkIndigo[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('UNNATI TRUST (R)', pageWidth / 2, 13, { align: 'center' });

  doc.setFontSize(12);
  doc.setTextColor(indigoPrimary[0], indigoPrimary[1], indigoPrimary[2]);
  doc.setFont('helvetica', 'bold');
  const filterLabel = filter === 'active' ? 'Active Applications' : filter === 'closed' ? 'Closed / Repaid Applications' : 'Active & Closed Applications';
  doc.text(`${title} (${filterLabel})`, pageWidth / 2, 19, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(slate600[0], slate600[1], slate600[2]);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated on: ${exportDateStr}  •  Total Applications: ${validLoans.length}  •  Unique Applicants: ${uniqueApplicantsCount}`,
    pageWidth / 2,
    24,
    { align: 'center' }
  );

  // Divider Line
  doc.setDrawColor(203, 213, 225); // Slate 300
  doc.setLineWidth(0.4);
  doc.line(marginX, 27, pageWidth - marginX, 27);

  // ==================== TOP METRIC CARDS ====================
  const boxY = 30;
  const boxHeight = 13.5;
  const availableWidth = pageWidth - (marginX * 2);
  const boxCount = 5;
  const boxGap = 3.5;
  const boxWidth = (availableWidth - (boxGap * (boxCount - 1))) / boxCount;

  const summaryBoxes = [
    {
      label: 'TOTAL APPLICATIONS',
      value: `${validLoans.length} (${activeCount} Active / ${closedCount} Closed)`,
      bg: [248, 250, 252],
      border: [226, 232, 240],
      text: [15, 23, 42]
    },
    {
      label: 'UNIQUE APPLICANTS',
      value: `${uniqueApplicantsCount} Members (${uniquePhonesCount} Phones)`,
      bg: [238, 242, 255],
      border: [199, 210, 254],
      text: [67, 56, 202]
    },
    {
      label: 'TOTAL LOAN VALUE',
      value: `Rs. ${totalAmount.toLocaleString('en-IN')}`,
      bg: [240, 253, 250],
      border: [153, 246, 228],
      text: [13, 148, 136]
    },
    {
      label: 'ACTIVE PORTFOLIO',
      value: `Rs. ${activeAmount.toLocaleString('en-IN')}`,
      bg: [236, 253, 245],
      border: [167, 243, 208],
      text: [4, 120, 87]
    },
    {
      label: 'CLOSED / REPAID VALUE',
      value: `Rs. ${closedAmount.toLocaleString('en-IN')}`,
      bg: [245, 243, 255],
      border: [221, 214, 254],
      text: [109, 40, 217]
    }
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

  // ==================== TABLE BODY ROWS ====================
  const tableRows = validLoans.map((l, idx) => {
    const targetUser = allUsers.find(
      u => (l.userId && u.uid === l.userId) ||
           (l.userEmail && u.email?.toLowerCase().trim() === l.userEmail.toLowerCase().trim()) ||
           (isPraneshMember(l) && isPraneshMember(u))
    );

    const rawPhone = targetUser?.phoneNumber || (targetUser as any)?.phone || '-';
    const rawName = targetUser?.displayName || (l.userEmail ? l.userEmail.split('@')[0] : 'Member');
    const rawMemberName = getSafeMemberDisplayName(rawName, rawPhone, l.userEmail || targetUser?.email);

    // Determine member's chronological loan sequence number (L#1, L#2, etc.)
    const userLoans = loans.filter(other => 
      (l.userId && other.userId === l.userId) || 
      (l.userEmail && other.userEmail && other.userEmail.toLowerCase().trim() === l.userEmail.toLowerCase().trim()) ||
      (targetUser && ((other.userId && (other.userId === targetUser.uid || other.userId === targetUser.id)) || (other.userEmail && other.userEmail.toLowerCase().trim() === targetUser.email?.toLowerCase().trim())))
    );
    const parseD = (item: Loan) => {
      const itemAny = item as any;
      const dates = [
        item.approvedAt?.toDate ? item.approvedAt.toDate() : (item.approvedAt?.seconds ? new Date(item.approvedAt.seconds * 1000) : null),
        item.createdAt?.toDate ? item.createdAt.toDate() : (item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000) : null),
        itemAny.loanDate ? new Date(itemAny.loanDate) : null,
        itemAny.date ? new Date(itemAny.date) : null
      ].filter(Boolean) as Date[];
      return dates.length > 0 ? Math.max(...dates.map(d => d.getTime())) : 0;
    };
    const sortedUserLoans = [...userLoans].sort((a, b) => parseD(a) - parseD(b));
    const seqIdx = sortedUserLoans.findIndex(item => item.id === l.id);
    const seqNum = seqIdx >= 0 ? seqIdx + 1 : 1;
    const memberName = `${rawMemberName} (L#${seqNum})`;

    // Format application / sanction date
    let dateStr = '-';
    let dateObj: Date | null = null;
    if (l.createdAt?.toDate) {
      dateObj = l.createdAt.toDate();
    } else if (l.approvedAt?.toDate) {
      dateObj = l.approvedAt.toDate();
    } else if (l.createdAt) {
      dateObj = new Date(l.createdAt);
    } else if (l.approvedAt) {
      dateObj = new Date(l.approvedAt);
    }
    if (dateObj && !isNaN(dateObj.getTime())) {
      dateStr = format(dateObj, 'dd-MMM-yyyy');
    }

    const loanAmt = l.approvedAmount || l.amount || 0;
    const installments = l.installments || 10;
    const details = l.details && l.details.trim() ? l.details.trim() : 'General Purpose';
    const mode = l.paymentMode || (l as any).paymentMethod || (l as any).disbursalMode || '-';

    let statusText = 'ACTIVE';
    if (l.status === 'paid') {
      statusText = 'CLOSED';
    } else if (l.status === 'approved') {
      statusText = 'ACTIVE';
    } else if (l.status === 'pending') {
      statusText = 'PENDING';
    } else if (l.status) {
      statusText = String(l.status).toUpperCase();
    }

    return [
      String(idx + 1),
      memberName,
      rawPhone,
      dateStr,
      `Rs. ${loanAmt.toLocaleString('en-IN')}`,
      `${installments} Months`,
      details,
      mode,
      statusText
    ];
  });

  if (tableRows.length === 0) {
    tableRows.push(['-', 'No loan applications found', '-', '-', '-', '-', '-', '-', '-']);
  }

  // Footer Row - strictly restricted to the last page only
  const tableFoot = [
    [
      'TOTAL',
      `${validLoans.length} Applications (${uniqueApplicantsCount} Members)`,
      `${uniquePhonesCount} Unique Phones`,
      '-',
      `Rs. ${totalAmount.toLocaleString('en-IN')}`,
      '-',
      '-',
      '-',
      `${activeCount} Active / ${closedCount} Closed`
    ]
  ];

  autoTable(doc, {
    startY: 47,
    head: [[
      'SlNo',
      'Member Name',
      'PhNum',
      'App Date',
      'Loan Amount',
      'Tenure',
      'Purpose / Details',
      'Pay Mode',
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
      valign: 'middle',
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [30, 27, 75], // Dark indigo
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.2,
      halign: 'center'
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 8.2,
      lineWidth: 0.3,
      lineColor: [203, 213, 225]
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { cellWidth: 44, fontStyle: 'bold', halign: 'left' },
      2: { halign: 'center', cellWidth: 28 },
      3: { halign: 'center', cellWidth: 26 },
      4: { halign: 'right', cellWidth: 28, fontStyle: 'bold' },
      5: { halign: 'center', cellWidth: 22 },
      6: { halign: 'left', cellWidth: 57 },
      7: { halign: 'center', cellWidth: 24 },
      8: { halign: 'center', cellWidth: 28, fontStyle: 'bold' }
    },
    didParseCell: (data) => {
      // Custom status badge text colors
      if (data.section === 'body' && data.column.index === 8) {
        const text = String(data.cell.raw || '');
        if (text.includes('CLOSED') || text.includes('REPAID')) {
          data.cell.styles.textColor = [5, 150, 105]; // Emerald
        } else if (text.includes('ACTIVE') || text.includes('APPROVED')) {
          data.cell.styles.textColor = [79, 70, 229]; // Indigo
        } else if (text.includes('PENDING')) {
          data.cell.styles.textColor = [217, 119, 6]; // Amber
        }
      }
    },
    didDrawPage: () => {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text(
        'Confidential • Unnati Trust (R) Official Loan Applications Statement',
        marginX,
        pageHeight - 6
      );
      doc.text(
        `Page ${(doc as any).internal.getNumberOfPages()}`,
        pageWidth - marginX,
        pageHeight - 6,
        { align: 'right' }
      );
    }
  });

  const fileName = `Unnati_Loan_Applications_${format(now, 'ddMMMyyyy_HHmm')}.pdf`;

  return {
    doc,
    fileName,
    meta: {
      totalApplications: validLoans.length,
      activeCount,
      closedCount,
      pendingCount,
      uniqueApplicantsCount,
      uniquePhonesCount,
      totalAmount,
      activeAmount,
      closedAmount
    }
  };
}

export interface SingleLoanApplicationPdfOptions {
  loan: Loan;
  allLoans?: Loan[];
  allUsers: UserProfile[];
  loanPayments?: LoanPayment[];
}

export interface SingleLoanApplicationPdfResult {
  doc: jsPDF;
  fileName: string;
}

export function generateSingleLoanApplicationPdfDoc(
  options: SingleLoanApplicationPdfOptions
): SingleLoanApplicationPdfResult {
  const { loan, allLoans = [], allUsers, loanPayments = [] } = options;
  const now = new Date();
  const exportDateStr = format(now, 'dd-MMM-yyyy hh:mm a');

  const targetUser = allUsers.find(
    u => (loan.userId && u.uid === loan.userId) ||
         (loan.userEmail && u.email?.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
         (isPraneshMember(loan) && isPraneshMember(u))
  );

  const rawPhone = targetUser?.phoneNumber || (targetUser as any)?.phone || (loan as any).phoneNumber || '-';
  const memberEmail = targetUser?.email || loan.userEmail || '-';
  const rawName = targetUser?.displayName || (loan as any).userName || (loan.userEmail ? loan.userEmail.split('@')[0] : 'Member');
  const memberName = getSafeMemberDisplayName(rawName, rawPhone, memberEmail) || rawName;

  // Determine chronological L# sequence number across member's loans
  const sourceLoans = allLoans.length > 0 ? allLoans : [loan];
  const userLoans = sourceLoans.filter(other =>
    (loan.userId && other.userId === loan.userId) ||
    (loan.userEmail && other.userEmail && other.userEmail.toLowerCase().trim() === loan.userEmail.toLowerCase().trim()) ||
    (targetUser && (
      (other.userId && (other.userId === targetUser.uid || other.userId === targetUser.id)) ||
      (other.userEmail && targetUser.email && other.userEmail.toLowerCase().trim() === targetUser.email.toLowerCase().trim())
    ))
  );
  const parseD = (item: Loan) => {
    const itemAny = item as any;
    const dates = [
      item.approvedAt?.toDate ? item.approvedAt.toDate() : (item.approvedAt?.seconds ? new Date(item.approvedAt.seconds * 1000) : null),
      item.createdAt?.toDate ? item.createdAt.toDate() : (item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000) : null),
      itemAny.loanDate ? new Date(itemAny.loanDate) : null,
      itemAny.date ? new Date(itemAny.date) : null
    ].filter(Boolean) as Date[];
    return dates.length > 0 ? Math.max(...dates.map(d => d.getTime())) : 0;
  };
  const sortedUserLoans = [...userLoans].sort((a, b) => parseD(a) - parseD(b));
  const seqIdx = sortedUserLoans.findIndex(item => item.id === loan.id);
  const seqNum = seqIdx >= 0 ? seqIdx + 1 : 1;

  const formatPdfDate = (val: any): string => {
    if (!val) return '-';
    let d: Date | null = null;
    if (val?.toDate) d = val.toDate();
    else if (val?.seconds) d = new Date(val.seconds * 1000);
    else d = new Date(val);
    return d && !isNaN(d.getTime()) ? format(d, 'dd-MMM-yyyy hh:mm a') : '-';
  };

  const appDateStr = formatPdfDate(loan.createdAt || loan.approvedAt);
  const sanctionDateStr = (loan.status === 'approved' || loan.status === 'paid') && loan.approvedAt
    ? formatPdfDate(loan.approvedAt)
    : '-';

  const loanAmt = loan.approvedAmount || loan.amount || 0;
  const installments = loan.installments || 10;
  const details = loan.details && loan.details.trim() ? loan.details.trim() : 'General Purpose';
  const mode = loan.paymentMode || (loan as any).paymentMethod || (loan as any).disbursalMode || 'Pending';

  let statusText = 'ACTIVE';
  if (loan.status === 'paid') statusText = 'SETTLED (CLOSED)';
  else if (loan.status === 'approved') statusText = 'ACTIVE';
  else if (loan.status === 'pending') statusText = 'PENDING';
  else if (loan.status === 'declined') statusText = 'DECLINED';
  else if (loan.status) statusText = String(loan.status).toUpperCase();

  const refCode = `LN-${(loan.id || 'RECORD').slice(-6).toUpperCase()}`;

  // Repayment summary for this specific loan
  const paidPayments = loanPayments.filter(p => p.loanId === loan.id && p.status === 'paid');
  const paidInstallmentMonths = new Set<string>();
  let fallbackPaidCount = 0;
  paidPayments
    .filter(p => !p.isExtraPrincipal)
    .forEach(p => {
      if (p.isAdvance && Array.isArray(p.coveredMonths) && p.coveredMonths.length > 0) {
        p.coveredMonths.forEach((cm: any) => {
          if (cm?.year && cm?.month) {
            paidInstallmentMonths.add(`${cm.year}-${cm.month}`);
          } else {
            fallbackPaidCount += 1;
          }
        });
      } else if (p.year && p.month) {
        paidInstallmentMonths.add(`${p.year}-${p.month}`);
      } else {
        fallbackPaidCount += 1;
      }
    });
  const paidInstallmentsCount = paidInstallmentMonths.size + fallbackPaidCount;
  const principalRepaid = paidPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const interestPaid = paidPayments.reduce((sum, p) => sum + (p.interest || 0), 0);
  const remainingPrincipal = Math.max(0, loanAmt - principalRepaid);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;

  // Header
  doc.setFontSize(18);
  doc.setTextColor(30, 27, 75);
  doc.setFont('helvetica', 'bold');
  doc.text('UNNATI TRUST (R)', pageWidth / 2, 18, { align: 'center' });

  doc.setFontSize(12);
  doc.setTextColor(79, 70, 229);
  doc.setFont('helvetica', 'bold');
  doc.text('LOAN APPLICATION RECORD', pageWidth / 2, 25, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Ref: ${refCode}   •   Loan Slot: L#${seqNum}   •   Printed: ${exportDateStr}`,
    pageWidth / 2,
    31,
    { align: 'center' }
  );

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(marginX, 35, pageWidth - marginX, 35);

  // Highlight Summary Strip
  const stripY = 40;
  const stripW = (pageWidth - marginX * 2 - 8) / 3;
  const cards = [
    { label: 'APPLICANT', value: `${memberName} (L#${seqNum})`, bg: [238, 242, 255], border: [199, 210, 254], text: [30, 27, 75] },
    { label: 'LOAN AMOUNT', value: `Rs. ${loanAmt.toLocaleString('en-IN')}`, bg: [236, 253, 245], border: [167, 243, 208], text: [4, 120, 87] },
    { label: 'APPLICATION STATUS', value: statusText, bg: [248, 250, 252], border: [203, 213, 225], text: [15, 23, 42] }
  ];

  cards.forEach((c, i) => {
    const x = marginX + i * (stripW + 4);
    doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
    doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
    doc.setLineWidth(0.35);
    doc.roundedRect(x, stripY, stripW, 16, 2, 2, 'FD');

    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(c.label, x + stripW / 2, stripY + 5.5, { align: 'center' });

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(c.text[0], c.text[1], c.text[2]);
    doc.text(c.value, x + stripW / 2, stripY + 12, { align: 'center', maxWidth: stripW - 4 });
  });

  // Details Table
  const detailRows: [string, string][] = [
    ['Applicant Name', `${memberName} (L#${seqNum})`],
    ['Phone Number', String(rawPhone)],
    ['Email Address', String(memberEmail)],
    ['Application Reference', `${refCode}${loan.id ? ` (${loan.id})` : ''}`],
    ['Application Date', appDateStr],
    ...(sanctionDateStr !== '-' ? [['Sanction / Approval Date', sanctionDateStr] as [string, string]] : []),
    ['Requested / Approved Amount', `Rs. ${loanAmt.toLocaleString('en-IN')}`],
    ['Loan Tenure', `${installments} Months`],
    ['Interest Rate', '0.5% per month (Reducing Balance)'],
    ['Payment / Disbursal Mode', String(mode)],
    ['Status', statusText],
    ['Purpose / Details', details],
    ...(loan.status === 'declined' && loan.declineReason ? [['Admin Comment', loan.declineReason] as [string, string]] : [])
  ];

  autoTable(doc, {
    startY: 62,
    margin: { left: marginX, right: marginX },
    head: [['Application Field', 'Recorded Value']],
    body: detailRows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      cellPadding: 3.5,
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
      textColor: [30, 41, 59],
      valign: 'middle'
    },
    headStyles: {
      fillColor: [30, 27, 75],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5
    },
    columnStyles: {
      0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [51, 65, 85] },
      1: { cellWidth: 'auto', textColor: [15, 23, 42] }
    }
  });

  // Optional Repayment Snapshot Table if repayments exist
  if (paidPayments.length > 0 || loan.status === 'approved' || loan.status === 'paid') {
    const afterTableY = ((doc as any).lastAutoTable?.finalY || 170) + 8;
    autoTable(doc, {
      startY: afterTableY,
      margin: { left: marginX, right: marginX },
      head: [['Repayment Snapshot', 'Amount / Count']],
      body: [
        ['Installments Paid', `${paidInstallmentsCount} payment(s)`],
        ['Principal Repaid', `Rs. ${principalRepaid.toLocaleString('en-IN')}`],
        ['Interest Paid', `Rs. ${interestPaid.toLocaleString('en-IN')}`],
        ['Remaining Principal Balance', `Rs. ${remainingPrincipal.toLocaleString('en-IN')}`]
      ],
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 3,
        lineColor: [226, 232, 240],
        lineWidth: 0.25,
        textColor: [30, 41, 59]
      },
      headStyles: {
        fillColor: [79, 70, 229],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9
      },
      columnStyles: {
        0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [51, 65, 85] },
        1: { cellWidth: 'auto', fontStyle: 'bold' }
      }
    });
  }

  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Confidential • Unnati Trust (R) Official Loan Application Record', marginX, pageHeight - 10);
  doc.text('Page 1', pageWidth - marginX, pageHeight - 10, { align: 'right' });

  const safeSlug = memberName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Member';
  const fileName = `Unnati_Loan_App_${safeSlug}_L${seqNum}_${format(now, 'ddMMMyyyy')}.pdf`;

  return { doc, fileName };
}

