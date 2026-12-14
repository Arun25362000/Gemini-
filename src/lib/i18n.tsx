import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'kn';

export const FONT_MIN = 14;
export const FONT_DEFAULT = 16;
export const FONT_MAX = 30;
export const FONT_STEP = 2;

const STORAGE_LANG_KEY = 'unnati_language';
const STORAGE_FONT_KEY = 'unnati_font_size';

export const EN_DICT = {
  // Brand & Auth
  brandTagline: 'Financial Prosperity Through Community Savings.',
  googleTab: 'Google',
  passwordTab: 'Password',
  continueGoogle: 'Continue with Google',
  retryGoogle: 'Retry Google Sign-In',
  signingIn: 'Signing in...',
  usernameLabel: 'Username',
  passwordLabel: 'Password',
  usernamePlaceholder: 'Enter username',
  passwordPlaceholder: 'Enter password',
  loginBtn: 'Login',
  loggingIn: 'Logging in...',
  loginMonthlyRule: 'Monthly contribution: ₹1,000 before 10th',
  addToIphone: 'How to Add Unnati to iPhone Home Screen',
  addToIphoneShort: 'Add to iPhone',
  install: 'Install',

  // Header & Theme & Controls
  light: 'Light',
  dark: 'Dark',
  administrator: 'Administrator',
  member: 'Member',
  languageLabel: 'Language',
  preferences: 'Preferences',
  textSizeLabel: 'Text Size',
  decreaseFont: 'Decrease font size',
  increaseFont: 'Increase font size',
  resetFont: 'Reset font size to default (16px)',
  refreshCache: 'Refresh App & Clear Cache',
  logout: 'Logout',

  // Welcome
  welcomeBack: 'Welcome back,',
  welcomeSubtitle: "Here's what's happening with your Unnati savings.",

  // Navigation Groups & Main Tabs
  groupOverview: 'Overview',
  groupCore: 'Core Operations',
  groupFinance: 'Finance & Reporting',
  groupWorkspace: 'Workspace',
  tabFinancialInsights: 'Financial Insights',
  tabContributions: 'Contributions',
  tabMembers: 'Members',
  tabLoans: 'Loans',
  tabNotices: 'Notices',
  tabMonthlyCollection: 'Monthly Collection',
  tabGraphs: 'Graphs',
  tabReports: 'Reports',
  workspaceAllContributions: 'All Contributions',
  workspaceYourHistory: 'Your History',
  workspaceGroupMembers: 'Group Members',
  workspaceNoticeBoard: 'Notice Board',
  workspaceMonthlyCollection: 'Monthly Collection Overview',
  workspaceDataAnalytics: 'Data Analytics',
  workspaceYourInsights: 'Your Insights',
  workspaceReports: 'Reports & Exports',
  workspaceLoanDashboard: 'Loan Dashboard',
  mobileOpsTitle: 'Operations & Finance',
  mobileMemberTitle: 'Member Workspace',
  sectionsCountSuffix: 'sections',

  // Loan & Report Level-2 Sub-tabs
  loanAppTab: 'Loan Applications',
  loanRepayTab: 'Loan Repayment',
  loanSummaryTab: 'Loan Summary',
  loanProjTab: 'LoanProjection',
  reportDividendPay: 'Dividend Pay',
  reportMaster: 'Master Report',
  reportBalanceSheet: 'Balance Sheet',
  reportMonthly: 'Monthly Report',
  reportMemberStatements: 'Member Statements',
  reportLoanList: 'Loan Portfolio',
  reportBackup: 'Send Backup',

  // Actions & Header Controls
  searchPlaceholder: 'Search records across tabs...',
  pdfStatement: 'PDF Statement',
  payAdvance: 'Pay Advance',
  payNow: 'Pay Now',
  postNotice: 'Post Notice',
  applyForLoan: 'Apply for Loan',
  recordRepayment: 'Record Repayment',
  recordContribution: 'Record Contribution',
  yearLabel: 'Year:',
  smtpWarning: 'SMTP Not Configured - Reminders Disabled',

  // Financial Insights & Cards
  cards5: '5 Cards',
  asOn: 'As on',
  contributionsLabel: 'Contributions',
  loanLabel: 'Loan',
  paid: 'Paid',
  due: 'Due',
  pending: 'Pending',
  overdue: 'Overdue',
  statusLabel: 'Status:',
  monthlyReceived: 'Monthly Received',
  activeMembers: 'Active Members',
  groupSize: 'Group Size',
  totalSub: 'Total Sub:',
  groupFunds: 'Group Funds',
  savingsTag: 'Savings',
  interestLabel: 'Interest:',
  outstandingLoan: 'Outstanding Loan',
  loansTag: 'Loans',
  activeLoansSuffix: 'loans',
  activePrefix: 'Active:',
  availableBalance: 'Available Balance',
  liquidTag: 'Liquid',
  liquidFunds: 'Liquid Funds',
  readyLabel: 'Ready',

  // Member Cards
  yourContributions: 'Your Contributions',
  totalMonths: 'Total Months:',
  advancePaid: 'Advance Paid',
  totalLoanAmount: 'Total Loan Amount',
  totalInterestPaid: 'Total Interest Paid',
  monthsLabel: 'Months',
  sanctionedLabel: 'Sanctioned',
  remainingPrincipal: 'Remaining Principal:',

  // Footer
  footerRule: 'Rules: ₹1,000 contribution due before the 10th of every month.',
  footerRights: 'Unnati Services. All rights reserved.',
} as const;

export type TranslationKey = keyof typeof EN_DICT;

export const KN_DICT: Record<TranslationKey, string> = {
  // Brand & Auth
  brandTagline: 'ಸಾಮೂಹಿಕ ಉಳಿತಾಯದ ಮೂಲಕ ಆರ್ಥಿಕ ಸಮೃದ್ಧಿ.',
  googleTab: 'ಗೂಗಲ್ (Google)',
  passwordTab: 'ಪಾಸ್‌ವರ್ಡ್',
  continueGoogle: 'ಗೂಗಲ್ ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ',
  retryGoogle: 'ಗೂಗಲ್ ಲಾಗಿನ್ ಮರುಪ್ರಯತ್ನಿಸಿ',
  signingIn: 'ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...',
  usernameLabel: 'ಬಳಕೆದಾರ ಹೆಸರು',
  passwordLabel: 'ಪಾಸ್‌ವರ್ಡ್',
  usernamePlaceholder: 'ಬಳಕೆದಾರ ಹೆಸರು ನಮೂದಿಸಿ',
  passwordPlaceholder: 'ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ',
  loginBtn: 'ಲಾಗಿನ್',
  loggingIn: 'ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...',
  loginMonthlyRule: 'ಮಾಸಿಕ ವಂತಿಗೆ: ಪ್ರತಿ ತಿಂಗಳು 10ನೇ ತಾರೀಖಿನೊಳಗೆ ₹1,000',
  addToIphone: 'ಐಫೋನ್ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸುವ ವಿಧಾನ',
  addToIphoneShort: 'ಐಫೋನ್‌ಗೆ ಸೇರಿಸಿ',
  install: 'ಇನ್‌ಸ್ಟಾಲ್',

  // Header & Theme & Controls
  light: 'ಬೆಳಕು',
  dark: 'ಕತ್ತಲು',
  administrator: 'ನಿರ್ವಾಹಕರು',
  member: 'ಸದಸ್ಯರು',
  languageLabel: 'ಭಾಷೆ',
  preferences: 'ಆದ್ಯತೆಗಳು',
  textSizeLabel: 'ಅಕ್ಷರ ಗಾತ್ರ',
  decreaseFont: 'ಅಕ್ಷರದ ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ',
  increaseFont: 'ಅಕ್ಷರದ ಗಾತ್ರ ಹೆಚ್ಚಿಸಿ',
  resetFont: 'ಸಾಮಾನ್ಯ ಅಕ್ಷರ ಗಾತ್ರಕ್ಕೆ ಮರುಹೊಂದಿಸಿ (16px)',
  refreshCache: 'ಆ್ಯಪ್ ರಿಫ್ರೆಶ್ ಮಾಡಿ ಮತ್ತು ಕ್ಯಾಶ್ ತೆರವುಗೊಳಿಸಿ',
  logout: 'ಲಾಗ್ ಔಟ್',

  // Welcome
  welcomeBack: 'ಮರಳಿ ಸ್ವಾಗತ,',
  welcomeSubtitle: 'ನಿಮ್ಮ ಉನ್ನತಿ ಉಳಿತಾಯದ ಇತ್ತೀಚಿನ ವಿವರಗಳು ಇಲ್ಲಿವೆ.',

  // Navigation Groups & Main Tabs
  groupOverview: 'ಅವಲೋಕನ',
  groupCore: 'ಮುಖ್ಯ ಕಾರ್ಯಗಳು',
  groupFinance: 'ಹಣಕಾಸು ಮತ್ತು ವರದಿ',
  groupWorkspace: 'ಕಾರ್ಯಕ್ಷೇತ್ರ',
  tabFinancialInsights: 'ಹಣಕಾಸು ಒಳನೋಟಗಳು',
  tabContributions: 'ವಂತಿಗೆಗಳು',
  tabMembers: 'ಸದಸ್ಯರು',
  tabLoans: 'ಸಾಲಗಳು',
  tabNotices: 'ಸೂಚನೆಗಳು',
  tabMonthlyCollection: 'ಮಾಸಿಕ ಸಂಗ್ರಹ',
  tabGraphs: 'ಗ್ರಾಫ್‌ಗಳು',
  tabReports: 'ವರದಿಗಳು',
  workspaceAllContributions: 'ಎಲ್ಲಾ ವಂತಿಗೆಗಳು',
  workspaceYourHistory: 'ನಿಮ್ಮ ವಂತಿಗೆ ಇತಿಹಾಸ',
  workspaceGroupMembers: 'ಗುಂಪಿನ ಸದಸ್ಯರು',
  workspaceNoticeBoard: 'ಸೂಚನಾ ಫಲಕ',
  workspaceMonthlyCollection: 'ಮಾಸಿಕ ಸಂಗ್ರಹ ವಿವರ',
  workspaceDataAnalytics: 'ಡೇಟಾ ವಿಶ್ಲೇಷಣೆ',
  workspaceYourInsights: 'ನಿಮ್ಮ ಹಣಕಾಸು ಒಳನೋಟಗಳು',
  workspaceReports: 'ವರದಿಗಳು ಮತ್ತು ರಫ್ತು',
  workspaceLoanDashboard: 'ಸಾಲದ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
  mobileOpsTitle: 'ಕಾರ್ಯಗಳು ಮತ್ತು ಹಣಕಾಸು',
  mobileMemberTitle: 'ಸದಸ್ಯರ ಕಾರ್ಯಕ್ಷೇತ್ರ',
  sectionsCountSuffix: 'ವಿಭಾಗಗಳು',

  // Loan & Report Level-2 Sub-tabs
  loanAppTab: 'ಸಾಲದ ಅರ್ಜಿಗಳು',
  loanRepayTab: 'ಸಾಲ ಮರುಪಾವತಿ',
  loanSummaryTab: 'ಸಾಲದ ಸಾರಾಂಶ',
  loanProjTab: 'ಸಾಲದ ಅಂದಾಜು',
  reportDividendPay: 'ಲಾಭಾಂಶ ಪಾವತಿ',
  reportMaster: 'ಮುಖ್ಯ ವರದಿ',
  reportBalanceSheet: 'ಬ್ಯಾಲೆನ್ಸ್ ಶೀಟ್',
  reportMonthly: 'ಮಾಸಿಕ ವರದಿ',
  reportMemberStatements: 'ಸದಸ್ಯರ ವಿವರಗಳು',
  reportLoanList: 'ಸಾಲದ ಪಟ್ಟಿ',
  reportBackup: 'ಬ್ಯಾಕಪ್ ಕಳುಹಿಸಿ',

  // Actions & Header Controls
  searchPlaceholder: 'ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ...',
  pdfStatement: 'PDF ವಿವರ',
  payAdvance: 'ಮುಂಗಡ ಪಾವತಿಸಿ',
  payNow: 'ಈಗ ಪಾವತಿಸಿ',
  postNotice: 'ಸೂಚನೆ ಪ್ರಕಟಿಸಿ',
  applyForLoan: 'ಸಾಲಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
  recordRepayment: 'ಮರುಪಾವತಿ ದಾಖಲಿಸಿ',
  recordContribution: 'ವಂತಿಗೆ ದಾಖಲಿಸಿ',
  yearLabel: 'ವರ್ಷ:',
  smtpWarning: 'SMTP ಸೆಟ್ ಆಗಿಲ್ಲ - ಇಮೇಲ್ ಜ್ಞಾಪನೆಗಳು ನಿಷ್ಕ್ರಿಯವಾಗಿವೆ',

  // Financial Insights & Cards
  cards5: '5 ಕಾರ್ಡ್‌ಗಳು',
  asOn: 'ಸ್ಥಿತಿ:',
  contributionsLabel: 'ವಂತಿಗೆಗಳು',
  loanLabel: 'ಸಾಲ',
  paid: 'ಪಾವತಿಸಲಾಗಿದೆ',
  due: 'ಬಾಕಿ',
  pending: 'ಬಾಕಿ ಇದೆ',
  overdue: 'ಅವಧಿ ಮೀರಿದೆ',
  statusLabel: 'ಸ್ಥಿತಿ:',
  monthlyReceived: 'ತಿಂಗಳ ಸ್ವೀಕೃತಿ',
  activeMembers: 'ಸಕ್ರಿಯ ಸದಸ್ಯರು',
  groupSize: 'ಗುಂಪಿನ ಗಾತ್ರ',
  totalSub: 'ಒಟ್ಟು ವಂತಿಗೆ:',
  groupFunds: 'ಗುಂಪಿನ ನಿಧಿ',
  savingsTag: 'ಉಳಿತಾಯ',
  interestLabel: 'ಬಡ್ಡಿ:',
  outstandingLoan: 'ಬಾಕಿ ಸಾಲ',
  loansTag: 'ಸಾಲಗಳು',
  activeLoansSuffix: 'ಸಾಲಗಳು',
  activePrefix: 'ಸಕ್ರಿಯ:',
  availableBalance: 'ಲಭ್ಯವಿರುವ ಬಾಕಿ',
  liquidTag: 'ನಗದು ನಿಧಿ',
  liquidFunds: 'ಲಭ್ಯ ನಿಧಿ',
  readyLabel: 'ಸಿದ್ಧ',

  // Member Cards
  yourContributions: 'ನಿಮ್ಮ ವಂತಿಗೆಗಳು',
  totalMonths: 'ಒಟ್ಟು ತಿಂಗಳುಗಳು:',
  advancePaid: 'ಮುಂಗಡ ಪಾವತಿ',
  totalLoanAmount: 'ಒಟ್ಟು ಸಾಲದ ಮೊತ್ತ',
  totalInterestPaid: 'ಪಾವತಿಸಿದ ಒಟ್ಟು ಬಡ್ಡಿ',
  monthsLabel: 'ತಿಂಗಳುಗಳು',
  sanctionedLabel: 'ಮಂಜೂರಾದ ಸಾಲ',
  remainingPrincipal: 'ಬಾಕಿ ಅಸಲು:',

  // Footer
  footerRule: 'ನಿಯಮಗಳು: ಪ್ರತಿ ತಿಂಗಳು 10ನೇ ತಾರೀಖಿನೊಳಗೆ ₹1,000 ವಂತಿಗೆ ಪಾವತಿಸಬೇಕು.',
  footerRights: 'ಉನ್ನತಿ ಸೇವೆಗಳು. ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',
};

// Phrase-level translations & familiar Kannada transliterations
const KN_PHRASE_MAP: Record<string, string> = {
  // Payment modes & contribution filters
  'online payments': 'ಆನ್ ಲೈನ್ ಪೇಮೆಂಟ್ಸ್',
  'cash payments': 'ನಗದು ಪೇಮೆಂಟ್ಸ್',
  'online / upi': 'ಆನ್ ಲೈನ್ / ಯುಪಿಐ',
  'online payment': 'ಆನ್ ಲೈನ್ ಪೇಮೆಂಟ್',
  'cash payment': 'ನಗದು ಪೇಮೆಂಟ್',
  'payment mode': 'ಪೇಮೆಂಟ್ ವಿಧಾನ',
  'payment method': 'ಪೇಮೆಂಟ್ ವಿಧಾನ',
  'payment date': 'ಪಾವತಿ ದಿನಾಂಕ',
  'total amount': 'ಒಟ್ಟು ಮೊತ್ತ',
  'all contributions filter': 'ಎಲ್ಲಾ ವಂತಿಗೆಗಳ ಫಿಲ್ಟರ್',
  'contribution history filter': 'ವಂತಿಗೆ ಇತಿಹಾಸ ಫಿಲ್ಟರ್',
  'filter by month or full year': 'ತಿಂಗಳು ಅಥವಾ ಪೂರ್ಣ ವರ್ಷದ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ ಮಾಡಿ',
  'all months (full year)': 'ಎಲ್ಲಾ ತಿಂಗಳುಗಳು (ಪೂರ್ಣ ವರ್ಷ)',
  'all years (lifetime)': 'ಎಲ್ಲಾ ವರ್ಷಗಳು (ಸಂಪೂರ್ಣ)',
  'all years (lifetime history)': 'ಎಲ್ಲಾ ವರ್ಷಗಳು (ಸಂಪೂರ್ಣ ಇತಿಹಾಸ)',
  'lifetime history': 'ಸಂಪೂರ್ಣ ಇತಿಹಾಸ',
  'current month': 'ಪ್ರಸ್ತುತ ತಿಂಗಳು',
  'month / period': 'ತಿಂಗಳು / ಅವಧಿ',
  'receipt on approval': 'ಅನುಮೋದನೆಯ ನಂತರ ರಸೀದಿ',
  'just now': 'ಈಗಷ್ಟೇ',

  // Member management & directory
  'member management actions': 'ಸದಸ್ಯರ ನಿರ್ವಹಣೆ ಕ್ರಿಯೆಗಳು',
  'add members, reminders & backups': 'ಸದಸ್ಯರ ಸೇರ್ಪಡೆ, ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಬ್ಯಾಕಪ್',
  'add member': 'ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ',
  'add individual': 'ಒಬ್ಬ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ',
  'bulk upload (excel)': 'ಸಾಮೂಹಿಕ ಅಪ್‌ಲೋಡ್ (ಎಕ್ಸೆಲ್)',
  'batch reminder': 'ಸಾಮೂಹಿಕ ಜ್ಞಾಪನೆ',
  'email reminders': 'ಇಮೇಲ್ ಜ್ಞಾಪನೆಗಳು',
  'active loans': 'ಸಕ್ರಿಯ ಸಾಲಗಳು',
  'active loan': 'ಸಕ್ರಿಯ ಸಾಲ',
  'all loans': 'ಎಲ್ಲಾ ಸಾಲಗಳು',
  'closed / settled': 'ಮುಕ್ತಾಯ / ತೀರಿಸಿದ ಸಾಲಗಳು',
  'advance payments': 'ಮುಂಗಡ ಪಾವತಿಗಳು',
  'export member details': 'ಸದಸ್ಯರ ವಿವರ ರಫ್ತು ಮಾಡಿ',
  'member directory pdf': 'ಸದಸ್ಯರ ಪಟ್ಟಿ ಪಿಡಿಎಫ್',
  'member details': 'ಸದಸ್ಯರ ವಿವರಗಳು',
  'member directory & status': 'ಸದಸ್ಯರ ಪಟ್ಟಿ ಮತ್ತು ಸ್ಥಿತಿ',
  'join date': 'ಸೇರಿದ ದಿನಾಂಕ',
  'total paid': 'ಒಟ್ಟು ಪಾವತಿ',
  'mobile number': 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
  'no mobile number': 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಇಲ್ಲ',
  'not available': 'ಲಭ್ಯವಿಲ್ಲ',
  'this month': 'ಈ ತಿಂಗಳು',
  'due this mo': 'ಈ ತಿಂಗಳು ಬಾಕಿ',
  'paid this month': 'ಈ ತಿಂಗಳು ಪಾವತಿಸಲಾಗಿದೆ',
  'unpaid this month': 'ಈ ತಿಂಗಳು ಪಾವತಿಸಿಲ್ಲ',
  'more member actions': 'ಇತರ ಕ್ರಿಯೆಗಳು',
  'statement': 'ವಿವರ ಪಟ್ಟಿ',
  'export pdf': 'PDF ರಫ್ತು',
  'download statement': 'ವಿವರ ಪಟ್ಟಿ ಡೌನ್‌ಲೋಡ್',
  'send statement': 'ವಿವರ ಪಟ್ಟಿ ಕಳುಹಿಸಿ',
  'reminders': 'ಜ್ಞಾಪನೆಗಳು',
  'batch whatsapp': 'ಸಾಮೂಹಿಕ ವಾಟ್ಸಾಪ್',
  'record payment': 'ಪಾವತಿ ದಾಖಲಿಸಿ',
  'whatsapp reminder': 'ವಾಟ್ಸಾಪ್ ಜ್ಞಾಪನೆ',
  'open whatsapp chat': 'ವಾಟ್ಸಾಪ್ ಚಾಟ್ ತೆರೆಯಿರಿ',
  'email reminder': 'ಇಮೇಲ್ ಜ್ಞಾಪನೆ',
  'send notification email': 'ಅಧಿಸೂಚನೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ',
  'add loan': 'ಸಾಲ ಸೇರಿಸಿ',
  'sanction loan for member': 'ಸದಸ್ಯರಿಗೆ ಸಾಲ ಮಂಜೂರು ಮಾಡಿ',
  'record advance payment': 'ಮುಂಗಡ ಪಾವತಿ ದಾಖಲಿಸಿ',
  'multi-month split contribution': 'ಬಹು-ತಿಂಗಳ ವಂತಿಗೆ ವಿಭಜನೆ',
  'view advance details': 'ಮುಂಗಡ ವಿವರಗಳನ್ನು ನೋಡಿ',
  'revoke admin': 'ನಿರ್ವಾಹಕ ಹಕ್ಕು ರದ್ದುಗೊಳಿಸಿ',
  'make admin': 'ನಿರ್ವಾಹಕರನ್ನಾಗಿ ಮಾಡಿ',
  'remove admin access': 'ನಿರ್ವಾಹಕ ಪ್ರವೇಶ ತೆಗೆದುಹಾಕಿ',
  'grant admin access': 'ನಿರ್ವಾಹಕ ಪ್ರವೇಶ ನೀಡಿ',
  'edit profile': 'ಪ್ರೊಫೈಲ್ ತಿದ್ದುಪಡಿ',
  'update contact & address': 'ಸಂಪರ್ಕ ಮತ್ತು ವಿಳಾಸ ನವೀಕರಿಸಿ',
  'delete member': 'ಸದಸ್ಯರನ್ನು ಅಳಿಸಿ',
  'remove from group': 'ಗುಂಪಿನಿಂದ ತೆಗೆದುಹಾಕಿ',
  'sort by:': 'ವಿಂಗಡಿಸಿ:',

  // Monthly collection
  'monthly collection summary': 'ಮಾಸಿಕ ಸಂಗ್ರಹ ಸಾರಾಂಶ',
  'total received': 'ಒಟ್ಟು ಸ್ವೀಕೃತಿ',
  'base contributions': 'ಮೂಲ ವಂತಿಗೆಗಳು',
  'late fees': 'ತಡ ಪಾವತಿ ಶುಲ್ಕ',
  'loan repayments': 'ಸಾಲ ಮರುಪಾವತಿಗಳು',
  'principal & interest': 'ಅಸಲು ಮತ್ತು ಬಡ್ಡಿ',
  'monthly collection statement': 'ಮಾಸಿಕ ಸಂಗ್ರಹ ವಿವರ ಪಟ್ಟಿ',
  'collections & repayments pdf': 'ಸಂಗ್ರಹ ಮತ್ತು ಮರುಪಾವತಿ ಪಿಡಿಎಫ್',
  'member contributions': 'ಸದಸ್ಯರ ವಂತಿಗೆಗಳು',
  'loan repayments collected': 'ಸಂಗ್ರಹಿಸಿದ ಸಾಲ ಮರುಪಾವತಿಗಳು',
  'sanction & recovery breakdown': 'ಮಂಜೂರಾತಿ ಮತ್ತು ವಸೂಲಾತಿ ವಿವರ',
  'sanctioned & recovery breakdown': 'ಮಂಜೂರಾತಿ ಮತ್ತು ವಸೂಲಾತಿ ವಿವರ',

  // Loans & Summary & Breakdown
  'loan applications': 'ಸಾಲದ ಅರ್ಜಿಗಳು',
  'loan repayment': 'ಸಾಲ ಮರುಪಾವತಿ',
  'loan summary': 'ಸಾಲದ ಸಾರಾಂಶ',
  'loan overview': 'ಸಾಲದ ಅವಲೋಕನ',
  'disbursement log': 'ವಿತರಣಾ ದಾಖಲೆ',
  'loan amount': 'ಸಾಲದ ಮೊತ್ತ',
  'loan balance': 'ಸಾಲದ ಬಾಕಿ',
  'closed date': 'ಮುಕ್ತಾಯ ದಿನಾಂಕ',
  'sanctioned date:': 'ಮಂಜೂರಾದ ದಿನಾಂಕ:',
  'next installment': 'ಮುಂದಿನ ಕಂತು',
  'next emi': 'ಮುಂದಿನ ಇಎಂಐ',
  'outstanding balance': 'ಬಾಕಿ ಮೊತ್ತ',
  'loan due': 'ಸಾಲದ ಬಾಕಿ',
  'principal recovery progress': 'ಅಸಲು ವಸೂಲಾತಿ ಪ್ರಗತಿ',
  'principal vs. interest recovery analytics': 'ಅಸಲು ಮತ್ತು ಬಡ್ಡಿ ವಸೂಲಾತಿ ವಿಶ್ಲೇಷಣೆ',
  'member loan analytics': 'ಸದಸ್ಯರ ಸಾಲದ ವಿಶ್ಲೇಷಣೆ',
  'collapse member loan analytics': 'ಸದಸ್ಯರ ಸಾಲದ ವಿಶ್ಲೇಷಣೆ ಕುಗ್ಗಿಸಿ',
  'expand member loan analytics': 'ಸದಸ್ಯರ ಸಾಲದ ವಿಶ್ಲೇಷಣೆ ವಿಸ್ತರಿಸಿ',
  'no active loans': 'ಸಕ್ರಿಯ ಸಾಲಗಳಿಲ್ಲ',
  'next mo': 'ಮುಂದಿನ ತಿಂಗಳು',
  'starts next month': 'ಮುಂದಿನ ತಿಂಗಳು ಪ್ರಾರಂಭ',
  'all cleared': 'ಎಲ್ಲಾ ತೀರಿದೆ',
  'no loans': 'ಸಾಲಗಳಿಲ್ಲ',
  'no dues': 'ಬಾಕಿ ಇಲ್ಲ',

  // Advance payment modal
  'multi-month advance payment': 'ಬಹು-ತಿಂಗಳ ಮುಂಗಡ ಪಾವತಿ',
  'pay 3, 6, 12 months ahead with automatic forward allocation': 'ಸ್ವಯಂಚಾಲಿತ ಹಂಚಿಕೆಯೊಂದಿಗೆ 3, 6, 12 ತಿಂಗಳುಗಳ ಮುಂಗಡ ಪಾವತಿಸಿ',
  'select member': 'ಸದಸ್ಯರನ್ನು ಆಯ್ಕೆಮಾಡಿ',
  'payment stream': 'ಪಾವತಿ ವಿಧ',
  'monthly contribution': 'ಮಾಸಿಕ ವಂತಿಗೆ',
  'loan emi advance': 'ಸಾಲದ ಇಎಂಐ ಮುಂಗಡ',
  'both (combined)': 'ಎರಡೂ (ಒಟ್ಟಿಗೆ)',
  'quick presets': 'ತ್ವರಿತ ಆಯ್ಕೆಗಳು',
  '1-tap period selection': 'ಒಂದೇ ಸ್ಪರ್ಶದಲ್ಲಿ ಅವಧಿ ಆಯ್ಕೆ',
  'next 3 mos': 'ಮುಂದಿನ 3 ತಿಂಗಳು',
  'next 6 mos': 'ಮುಂದಿನ 6 ತಿಂಗಳು',
  'next 12 mos': 'ಮುಂದಿನ 12 ತಿಂಗಳು',
  'select unpaid': 'ಬಾಕಿ ಇರುವುದನ್ನು ಆರಿಸಿ',
  'clear selection': 'ಆಯ್ಕೆ ತೆರವುಗೊಳಿಸಿ',
  'advance coverage span': 'ಮುಂಗಡ ಪಾವತಿ ಅವಧಿ',
  'total selected': 'ಒಟ್ಟು ಆಯ್ಕೆ',
  'grand total payable:': 'ಒಟ್ಟು ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ:',
  'recording advance...': 'ಮುಂಗಡ ದಾಖಲಿಸಲಾಗುತ್ತಿದೆ...',

  // Notice board & Graphs & Reports
  'notice board': 'ಸೂಚನಾ ಫಲಕ',
  'dividend pay': 'ಲಾಭಾಂಶ ಪಾವತಿ',
  'master report': 'ಮುಖ್ಯ ವರದಿ',
  'balance sheet': 'ಬ್ಯಾಲೆನ್ಸ್ ಶೀಟ್',
  'monthly report': 'ಮಾಸಿಕ ವರದಿ',
  'all member statements': 'ಎಲ್ಲಾ ಸದಸ್ಯರ ವಿವರಗಳು',
  'loan portfolio & balances': 'ಸಾಲದ ಪಟ್ಟಿ ಮತ್ತು ಬಾಕಿಗಳು',
  'send backup': 'ಬ್ಯಾಕಪ್ ಕಳುಹಿಸಿ',
  'financial statements': 'ಹಣಕಾಸು ವಿವರಗಳು',
  'member & loan exports': 'ಸದಸ್ಯ ಮತ್ತು ಸಾಲದ ರಫ್ತು',
  'system': 'ಸಿಸ್ಟಮ್',
  'target year': 'ಗುರಿ ವರ್ಷ',
  'bank interest (₹)': 'ಬ್ಯಾಂಕ್ ಬಡ್ಡಿ (₹)',
  'expenses (₹)': 'ಖರ್ಚುಗಳು (₹)',
  'total interest earned': 'ಗಳಿಸಿದ ಒಟ್ಟು ಬಡ್ಡಿ',
  'net dividend pool': 'ನಿವ್ವಳ ಲಾಭಾಂಶ ನಿಧಿ',
  'registered members': 'ನೋಂದಾಯಿತ ಸದಸ್ಯರು',
  'dividend rate': 'ಲಾಭಾಂಶ ದರ',
  'current payout / member': 'ಪ್ರಸ್ತುತ ಪಾವತಿ / ಸದಸ್ಯ',
  'download excel': 'ಎಕ್ಸೆಲ್ ಡೌನ್‌ಲೋಡ್',
  'quick print': 'ತ್ವರಿತ ಪ್ರಿಂಟ್',
  'download master report': 'ಮುಖ್ಯ ವರದಿ ಡೌನ್‌ಲೋಡ್',
  'download balance sheet': 'ಬ್ಯಾಲೆನ್ಸ್ ಶೀಟ್ ಡೌನ್‌ಲೋಡ್',
  'collection month': 'ಸಂಗ್ರಹ ತಿಂಗಳು',
  'collection year': 'ಸಂಗ್ರಹ ವರ್ಷ',
  'export statements (zip)': 'ವಿವರಗಳನ್ನು ರಫ್ತು ಮಾಡಿ (ZIP)',
  'download pdf': 'PDF ಡೌನ್‌ಲೋಡ್',
  'portfolio scope': 'ಸಾಲದ ವ್ಯಾಪ್ತಿ',
  'total group funds': 'ಒಟ್ಟು ಗುಂಪಿನ ನಿಧಿ',
  'loans sanctioned': 'ಮಂಜೂರಾದ ಸಾಲಗಳು',
  'loans repaid': 'ಮರುಪಾವತಿಸಿದ ಸಾಲಗಳು',
  'outstanding loans': 'ಬಾಕಿ ಸಾಲಗಳು',
  'available balance': 'ಲಭ್ಯವಿರುವ ಬಾಕಿ',
  'total contributed': 'ಒಟ್ಟು ವಂತಿಗೆ',
  'paid months': 'ಪಾವತಿಸಿದ ತಿಂಗಳುಗಳು',
  'consistency rate': 'ನಿಯಮಿತತೆ ದರ',
  'avg. monthly': 'ಮಾಸಿಕ ಸರಾಸರಿ',
  'loan portfolio': 'ಸಾಲದ ವಿವರ',
  'rolling 12m': 'ಕಳೆದ 12 ತಿಂಗಳು',
  '12 rolling months': '12 ತಿಂಗಳುಗಳು',
  'on-time deposits': 'ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ಪಾವತಿ',
  'mean contribution': 'ಸರಾಸರಿ ವಂತಿಗೆ',
  'export history': 'ಇತಿಹಾಸ ರಫ್ತು',
  'export as pdf': 'PDF ಆಗಿ ರಫ್ತು ಮಾಡಿ',
  'export as excel (.xlsx)': 'ಎಕ್ಸೆಲ್ (.xlsx) ಆಗಿ ರಫ್ತು ಮಾಡಿ',
  'export statement for': 'ವಿವರ ಪಟ್ಟಿ ರಫ್ತು',
  'search member...': 'ಸದಸ್ಯರನ್ನು ಹುಡುಕಿ...',
  'export': 'ರಫ್ತು',
  'actions': 'ಕ್ರಿಯೆಗಳು',
  'print record': 'ದಾಖಲೆ ಪ್ರಿಂಟ್',
  'print application': 'ಅರ್ಜಿ ಪ್ರಿಂಟ್',
  'view receipt': 'ರಸೀದಿ ನೋಡಿ',
  'download receipt pdf': 'ರಸೀದಿ PDF ಡೌನ್‌ಲೋಡ್',
  'settle loan': 'ಸಾಲ ತೀರಿಸಿ',
  'delete application': 'ಅರ್ಜಿ ಅಳಿಸಿ',
  'due alerts': 'ಬಾಕಿ ಎಚ್ಚರಿಕೆಗಳು',
};

// Word-level dictionary for common finance terms, months, and Indian / Karnataka names
const KN_WORD_MAP: Record<string, string> = {
  // Finance & App words
  online: 'ಆನ್ ಲೈನ್',
  payment: 'ಪೇಮೆಂಟ್',
  payments: 'ಪೇಮೆಂಟ್ಸ್',
  cash: 'ನಗದು',
  upi: 'ಯುಪಿಐ',
  bank: 'ಬ್ಯಾಂಕ್',
  transfer: 'ವರ್ಗಾವಣೆ',
  member: 'ಸದಸ್ಯ',
  members: 'ಸದಸ್ಯರು',
  contribution: 'ವಂತಿಗೆ',
  contributions: 'ವಂತಿಗೆಗಳು',
  contrib: 'ವಂತಿಗೆ',
  loan: 'ಸಾಲ',
  loans: 'ಸಾಲಗಳು',
  interest: 'ಬಡ್ಡಿ',
  int: 'ಬಡ್ಡಿ',
  principal: 'ಅಸಲು',
  prin: 'ಅಸಲು',
  balance: 'ಬಾಕಿ',
  total: 'ಒಟ್ಟು',
  status: 'ಸ್ಥಿತಿ',
  date: 'ದಿನಾಂಕ',
  month: 'ತಿಂಗಳು',
  months: 'ತಿಂಗಳುಗಳು',
  mos: 'ತಿಂಗಳು',
  mo: 'ತಿಂ',
  year: 'ವರ್ಷ',
  years: 'ವರ್ಷಗಳು',
  name: 'ಹೆಸರು',
  contact: 'ಸಂಪರ್ಕ',
  phone: 'ಫೋನ್',
  mobile: 'ಮೊಬೈಲ್',
  email: 'ಇಮೇಲ್',
  address: 'ವಿಳಾಸ',
  call: 'ಕರೆ',
  history: 'ಇತಿಹಾಸ',
  filter: 'ಫಿಲ್ಟರ್',
  all: 'ಎಲ್ಲಾ',
  active: 'ಸಕ್ರಿಯ',
  settled: 'ತೀರಿಸಲಾಗಿದೆ',
  closed: 'ಮುಕ್ತಾಯ',
  paid: 'ಪಾವತಿಸಲಾಗಿದೆ',
  pending: 'ಬಾಕಿ ಇದೆ',
  due: 'ಬಾಕಿ',
  overdue: 'ಅವಧಿ ಮೀರಿದೆ',
  verification: 'ಪರಿಶೀಲನೆ',
  verified: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ',
  unpaid: 'ಪಾವತಿಸದ',
  summary: 'ಸಾರಾಂಶ',
  report: 'ವರದಿ',
  reports: 'ವರದಿಗಳು',
  download: 'ಡೌನ್‌ಲೋಡ್',
  export: 'ರಫ್ತು',
  exporting: 'ರಫ್ತು ಮಾಡಲಾಗುತ್ತಿದೆ',
  print: 'ಪ್ರಿಂಟ್',
  receipt: 'ರಸೀದಿ',
  rcpt: 'ರಸೀದಿ',
  approve: 'ಅನುಮೋದಿಸಿ',
  approved: 'ಅನುಮೋದಿಸಲಾಗಿದೆ',
  decline: 'ನಿರಾಕರಿಸಿ',
  declined: 'ನಿರಾಕರಿಸಲಾಗಿದೆ',
  rejected: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ',
  delete: 'ಅಳಿಸಿ',
  edit: 'ತಿದ್ದುಪಡಿ',
  save: 'ಉಳಿಸಿ',
  cancel: 'ರದ್ದುಗೊಳಿಸಿ',
  close: 'ಮುಚ್ಚಿ',
  submit: 'ಸಲ್ಲಿಸಿ',
  confirm: 'ದೃಢೀಕರಿಸಿ',
  search: 'ಹುಡುಕಿ',
  action: 'ಕ್ರಿಯೆ',
  actions: 'ಕ್ರಿಯೆಗಳು',
  details: 'ವಿವರಗಳು',
  amount: 'ಮೊತ್ತ',
  mode: 'ವಿಧಾನ',
  method: 'ವಿಧಾನ',
  collection: 'ಸಂಗ್ರಹ',
  collections: 'ಸಂಗ್ರಹಗಳು',
  sanctioned: 'ಮಂಜೂರಾದ',
  disbursed: 'ವಿತರಿಸಿದ',
  repaid: 'ಮರುಪಾವತಿ',
  repayment: 'ಮರುಪಾವತಿ',
  repayments: 'ಮರುಪಾವತಿಗಳು',
  notice: 'ಸೂಚನೆ',
  notices: 'ಸೂಚನೆಗಳು',
  board: 'ಫಲಕ',
  statement: 'ವಿವರ ಪಟ್ಟಿ',
  statements: 'ವಿವರ ಪಟ್ಟಿಗಳು',
  advance: 'ಮುಂಗಡ',
  adv: 'ಮುಂಗಡ',
  reminder: 'ಜ್ಞಾಪನೆ',
  reminders: 'ಜ್ಞಾಪನೆಗಳು',
  savings: 'ಉಳಿತಾಯ',
  account: 'ಖಾತೆ',
  record: 'ದಾಖಲಿಸಿ',
  records: 'ದಾಖಲೆಗಳು',
  installment: 'ಕಂತು',
  installments: 'ಕಂತುಗಳು',
  tenure: 'ಅವಧಿ',
  user: 'ಬಳಕೆದಾರ',
  admin: 'ನಿರ್ವಾಹಕರು',
  administrator: 'ನಿರ್ವಾಹಕರು',
  borrower: 'ಸಾಲಗಾರರು',
  unnamed: 'ಹೆಸರಿಲ್ಲದ',
  unnati: 'ಉನ್ನತಿ',
  trust: 'ಟ್ರಸ್ಟ್',
  group: 'ಗುಂಪು',
  period: 'ಅವಧಿ',
  joined: 'ಸೇರಿದ್ದಾರೆ',
  live: 'ಲೈವ್',
  split: 'ವಿಭಜನೆ',
  penalty: 'ದಂಡ',
  penalties: 'ದಂಡಗಳು',
  base: 'ಮೂಲ',
  late: 'ತಡ',
  fee: 'ಶುಲ್ಕ',
  fees: 'ಶುಲ್ಕಗಳು',
  breakdown: 'ವಿವರ',
  progress: 'ಪ್ರಗತಿ',
  cleared: 'ತೀರಿದೆ',
  emis: 'ಇಎಂಐಗಳು',
  emi: 'ಇಎಂಐ',
  left: 'ಬಾಕಿ',
  starts: 'ಪ್ರಾರಂಭ',
  monthly: 'ಮಾಸಿಕ',
  pdf: 'PDF',
  excel: 'ಎಕ್ಸೆಲ್',
  whatsapp: 'ವಾಟ್ಸಾಪ್',
  consolidated: 'ಸಂಯೋಜಿತ',
  subscriptions: 'ವಂತಿಗೆಗಳು',
  subscription: 'ವಂತಿಗೆ',
  count: 'ಸಂಖ್ಯೆ',
  perfect: 'ಅತ್ಯುತ್ತಮ',
  good: 'ಉತ್ತಮ',
  attention: 'ಗಮನ',
  coverage: 'ಅವಧಿ',
  selected: 'ಆಯ್ಕೆಯಾಗಿದೆ',
  remaining: 'ಬಾಕಿ',
  estimated: 'ಅಂದಾಜು',
  reducing: 'ಕಡಿಮೆಯಾಗುವ',
  recovery: 'ವಸೂಲಾತಿ',
  compliance: 'ಪಾಲನೆ',
  recorded: 'ದಾಖಲಾಗಿದೆ',
  recipient: 'ಸ್ವೀಕರಿಸುವವರು',
  transport: 'ಸಾರಿಗೆ',

  // Months (full & abbreviated)
  january: 'ಜನವರಿ',
  february: 'ಫೆಬ್ರವರಿ',
  march: 'ಮಾರ್ಚ್',
  april: 'ಏಪ್ರಿಲ್',
  may: 'ಮೇ',
  june: 'ಜೂನ್',
  july: 'ಜುಲೈ',
  august: 'ಆಗಸ್ಟ್',
  september: 'ಸೆಪ್ಟೆಂಬರ್',
  october: 'ಅಕ್ಟೋಬರ್',
  november: 'ನವೆಂಬರ್',
  december: 'ಡಿಸೆಂಬರ್',
  jan: 'ಜನವರಿ',
  feb: 'ಫೆಬ್ರವರಿ',
  mar: 'ಮಾರ್ಚ್',
  apr: 'ಏಪ್ರಿಲ್',
  jun: 'ಜೂನ್',
  jul: 'ಜುಲೈ',
  aug: 'ಆಗಸ್ಟ್',
  sep: 'ಸೆಪ್ಟೆಂಬರ್',
  oct: 'ಅಕ್ಟೋಬರ್',
  nov: 'ನವೆಂಬರ್',
  dec: 'ಡಿಸೆಂಬರ್',

  // Common Indian & Karnataka names for accurate Kannada member list rendering
  arun: 'ಅರುಣ್',
  kumar: 'ಕುಮಾರ್',
  venu: 'ವೇಣು',
  venugopal: 'ವೇಣುಗೋಪಾಲ್',
  pranesh: 'ಪ್ರಾಣೇಶ್',
  gururaj: 'ಗುರುರಾಜ್',
  suresh: 'ಸುರೇಶ್',
  ramesh: 'ರಮೇಶ್',
  mahesh: 'ಮಹೇಶ್',
  ganesh: 'ಗಣೇಶ್',
  rajesh: 'ರಾಜೇಶ್',
  naveen: 'ನವೀನ್',
  praveen: 'ಪ್ರವೀಣ್',
  kiran: 'ಕಿರಣ್',
  vinay: 'ವಿನಯ್',
  harish: 'ಹರೀಶ್',
  satish: 'ಸತೀಶ್',
  sathish: 'ಸತೀಶ್',
  manjunath: 'ಮಂಜುನಾಥ್',
  manjunatha: 'ಮಂಜುನಾಥ',
  venkatesh: 'ವೆಂಕಟೇಶ್',
  nagaraj: 'ನಾಗರಾಜ್',
  nagaraja: 'ನಾಗರಾಜ',
  santosh: 'ಸಂತೋಷ್',
  santhosh: 'ಸಂತೋಷ್',
  anil: 'ಅನಿಲ್',
  sunil: 'ಸುನಿಲ್',
  prakash: 'ಪ್ರಕಾಶ್',
  deepak: 'ದೀಪಕ್',
  deepa: 'ದೀಪಾ',
  kavitha: 'ಕವಿತಾ',
  kavita: 'ಕವಿತಾ',
  lakshmi: 'ಲಕ್ಷ್ಮಿ',
  shiva: 'ಶಿವ',
  shivaraj: 'ಶಿವರಾಜ್',
  shivaraju: 'ಶಿವರಾಜು',
  ravi: 'ರವಿ',
  ravikumar: 'ರವಿಕುಮಾರ್',
  raghu: 'ರಘು',
  raghavendra: 'ರಾಘವೇಂದ್ರ',
  ashok: 'ಅಶೋಕ್',
  mohan: 'ಮೋಹನ್',
  krishna: 'ಕೃಷ್ಣ',
  rama: 'ರಾಮ',
  srinivas: 'ಶ್ರೀನಿವಾಸ್',
  shrinivas: 'ಶ್ರೀನಿವಾಸ್',
  babu: 'ಬಾಬು',
  rao: 'ರಾವ್',
  gowda: 'ಗೌಡ',
  reddy: 'ರೆಡ್ಡಿ',
  sharma: 'ಶರ್ಮಾ',
  naik: 'ನಾಯ್ಕ್',
  bhat: 'ಭಟ್',
  hegde: 'ಹೆಗ್ಡೆ',
  murthy: 'ಮೂರ್ತಿ',
  prasad: 'ಪ್ರಸಾದ್',
  chetan: 'ಚೇತನ್',
  karthik: 'ಕಾರ್ತಿಕ್',
  rohit: 'ರೋಹಿತ್',
  amit: 'ಅಮಿತ್',
  sumit: 'ಸುಮಿತ್',
  sanjay: 'ಸಂಜಯ್',
  vijay: 'ವಿಜಯ್',
  ajay: 'ಅಜಯ್',
  anand: 'ಆನಂದ್',
  girish: 'ಗಿರೀಶ್',
  shankar: 'ಶಂಕರ್',
  jagadish: 'ಜಗದೀಶ್',
  basavaraj: 'ಬಸವರಾಜ್',
  mallikarjun: 'ಮಲ್ಲಿಕಾರ್ಜುನ್',
  chandra: 'ಚಂದ್ರ',
  shekar: 'ಶೇಖರ್',
  shekhar: 'ಶೇಖರ್',
  chandrashekar: 'ಚಂದ್ರಶೇಖರ್',
  uma: 'ಉಮಾ',
  asha: 'ಆಶಾ',
  usha: 'ಉಷಾ',
  pooja: 'ಪೂಜಾ',
  priya: 'ಪ್ರಿಯಾ',
  divya: 'ದಿವ್ಯಾ',
  rekha: 'ರೇಖಾ',
  geetha: 'ಗೀತಾ',
  seetha: 'ಸೀತಾ',
  latha: 'ಲತಾ',
  sudha: 'ಸುಧಾ',
  padma: 'ಪದ್ಮಾ',
  meena: 'ಮೀನಾ',
  shilpa: 'ಶಿಲ್ಪಾ',
  sneha: 'ಸ್ನೇಹಾ',
  swathi: 'ಸ್ವಾತಿ',
  vidya: 'ವಿದ್ಯಾ',
  shruthi: 'ಶ್ರುತಿ',
  nandini: 'ನಂದಿನಿ',
  rashmi: 'ರಶ್ಮಿ',
  prema: 'ಪ್ರೇಮಾ',
  vani: 'ವಾಣಿ',
  manju: 'ಮಂಜು',
  raghav: 'ರಾಘವ್',
  sagar: 'ಸಾಗರ್',
  varun: 'ವರುಣ್',
  tarun: 'ತರುಣ್',
  nikhil: 'ನಿಖಿಲ್',
  akhil: 'ಅಖಿಲ್',
  vikas: 'ವಿಕಾಸ್',
  sachin: 'ಸಚಿನ್',
  rahul: 'ರಾಹುಲ್',
  yashwanth: 'ಯಶವಂತ್',
  darshan: 'ದರ್ಶನ್',
  punith: 'ಪುನೀತ್',
  puneeth: 'ಪುನೀತ್',
  lokesh: 'ಲೋಕೇಶ್',
  umesh: 'ಉಮೇಶ್',
  dinesh: 'ದಿನೇಶ್',
  naresh: 'ನರೇಶ್',
  mukesh: 'ಮುಕೇಶ್',
  rakesh: 'ರಾಕೇಶ್',
  yogesh: 'ಯೋಗೇಶ್',
  shashi: 'ಶಶಿ',
  shashidhar: 'ಶಶಿಧರ್',
  subramanya: 'ಸುಬ್ರಹ್ಮಣ್ಯ',
  narayana: 'ನಾರಾಯಣ',
  vishwanath: 'ವಿಶ್ವನಾಥ್',
  pradeep: 'ಪ್ರದೀಪ್',
  sandeep: 'ಸಂದೀಪ್',
  kuldeep: 'ಕುಲ್ದೀಪ್',
  abhishek: 'ಅಭಿಷೇಕ್',
  vivek: 'ವಿವೇಕ್',
  vikram: 'ವಿಕ್ರಮ್',
  keshav: 'ಕೇಶವ್',
  gopal: 'ಗೋಪಾಲ್',
  sridhar: 'ಶ್ರೀಧರ್',
  shridhar: 'ಶ್ರೀಧರ್',
  vadiraj: 'ವಾದಿರಾಜ್',
  pavan: 'ಪವನ್',
  nithin: 'ನಿತಿನ್',
  anitha: 'ಅನಿತಾ',
  anita: 'ಅನಿತಾ',
  sunitha: 'ಸುನಿತಾ',
  sunita: 'ಸುನಿತಾ',
  savitha: 'ಸವಿತಾ',
  mamatha: 'ಮಮತಾ',
  roopa: 'ರೂಪಾ',
  bhavya: 'ಭವ್ಯಾ',
  pavithra: 'ಪವಿತ್ರಾ',
  shwetha: 'ಶ್ವೇತಾ',
  megha: 'ಮೇಘಾ',
  neha: 'ನೇಹಾ',
  pallavi: 'ಪಲ್ಲವಿ',
  archana: 'ಅರ್ಚನಾ',
  chandana: 'ಚಂದನಾ',
  harshitha: 'ಹರ್ಷಿತಾ',
  keerthi: 'ಕೀರ್ತಿ',
  jayanth: 'ಜಯಂತ್',
  suhas: 'ಸುಹಾಸ್',
  tejas: 'ತೇಜಸ್',
  goutham: 'ಗೌತಮ್',
  gautham: 'ಗೌತಮ್',
  bharath: 'ಭರತ್',
  sharath: 'ಶರತ್',
  shashank: 'ಶಶಾಂಕ್',
  mayur: 'ಮಯೂರ್',
  pramod: 'ಪ್ರಮೋದ್',
  vinod: 'ವಿನೋದ್',
  manoj: 'ಮನೋಜ್',
  kishore: 'ಕಿಶೋರ್',
  sudhakar: 'ಸುಧಾಕರ್',
  prabhakar: 'ಪ್ರಭಾಕರ್',
  ravindra: 'ರವೀಂದ್ರ',
  narendra: 'ನರೇಂದ್ರ',
  surendra: 'ಸುರೇಂದ್ರ',
  mahendra: 'ಮಹೇಂದ್ರ',
  devendra: 'ದೇವೇಂದ್ರ',
  upendra: 'ಉಪೇಂದ್ರ',
  rajendra: 'ರಾಜೇಂದ್ರ',
  shailendra: 'ಶೈಲೇಂದ್ರ',
  siddharth: 'ಸಿದ್ಧಾರ್ಥ್',
  siddappa: 'ಸಿದ್ದಪ್ಪ',
  basappa: 'ಬಸಪ್ಪ',
  veeresh: 'ವೀರೇಶ್',
  sharan: 'ಶರಣ್',
  mallesh: 'ಮಲ್ಲೇಶ್',
  nanjunda: 'ನಂಜುಂಡ',
  raju: 'ರಾಜು',
  somu: 'ಸೋಮು',
  sudhir: 'ಸುಧೀರ್',
  madhu: 'ಮಧು',
  ratna: 'ರತ್ನ',
  rathna: 'ರತ್ನ',
  devi: 'ದೇವಿ',
  amma: 'ಅಮ್ಮ',
  appa: 'ಅಪ್ಪ',
  anna: 'ಅಣ್ಣ',
  swamy: 'ಸ್ವಾಮಿ',
  acharya: 'ಆಚಾರ್ಯ',
  shastry: 'ಶಾಸ್ತ್ರಿ',
  joshi: 'ಜೋಶಿ',
  kulkarni: 'ಕುಲಕರ್ಣಿ',
  deshpande: 'ದೇಶಪಾಂಡೆ',
  patil: 'ಪಾಟೀಲ್',
  desai: 'ದೇಸಾಯಿ',
  iyer: 'ಅಯ್ಯರ್',
  iyengar: 'ಅಯ್ಯಂಗಾರ್',
  kamath: 'ಕಾಮತ್',
  shenoy: 'ಶೆಣೈ',
  pai: 'ಪೈ',
  shetty: 'ಶೆಟ್ಟಿ',
  poojary: 'ಪೂಜಾರಿ',
  alva: 'ಆಳ್ವ',
  bhandary: 'ಭಂಡಾರಿ',
  gowri: 'ಗೌರಿ',
  lakshmana: 'ಲಕ್ಷ್ಮಣ',
  bharathi: 'ಭಾರತಿ',
  aravind: 'ಅರವಿಂದ್',
  arvind: 'ಅರವಿಂದ್',
  satyanarayana: 'ಸತ್ಯನಾರಾಯಣ',
  narasimha: 'ನರಸಿಂಹ',
  venkat: 'ವೆಂಕಟ್',
  sri: 'ಶ್ರೀ',
  shri: 'ಶ್ರೀ',
};

const INITIAL_LETTER_KN: Record<string, string> = {
  a: 'ಎ',
  b: 'ಬಿ',
  c: 'ಸಿ',
  d: 'ಡಿ',
  e: 'ಇ',
  f: 'ಎಫ್',
  g: 'ಜಿ',
  h: 'ಎಚ್',
  i: 'ಐ',
  j: 'ಜೆ',
  k: 'ಕೆ',
  l: 'ಎಲ್',
  m: 'ಎಂ',
  n: 'ಎನ್',
  o: 'ಒ',
  p: 'ಪಿ',
  q: 'ಕ್ಯೂ',
  r: 'ಆರ್',
  s: 'ಎಸ್',
  t: 'ಟಿ',
  u: 'ಯು',
  v: 'ವಿ',
  w: 'ಡಬ್ಲ್ಯೂ',
  x: 'ಎಕ್ಸ್',
  y: 'ವೈ',
  z: 'ಝೆಡ್',
};

const INDEP_VOWELS: Array<[string, string]> = [
  ['aa', 'ಆ'],
  ['ai', 'ಐ'],
  ['au', 'ಔ'],
  ['ou', 'ಔ'],
  ['ee', 'ಈ'],
  ['ii', 'ಈ'],
  ['oo', 'ಊ'],
  ['uu', 'ಊ'],
  ['ae', 'ಏ'],
  ['a', 'ಅ'],
  ['i', 'ಇ'],
  ['u', 'ಉ'],
  ['e', 'ಎ'],
  ['o', 'ಒ'],
];

const MATRA_VOWELS: Array<[string, string]> = [
  ['aa', 'ಾ'],
  ['ai', 'ೈ'],
  ['au', 'ೌ'],
  ['ou', 'ೌ'],
  ['ee', 'ೀ'],
  ['ii', 'ೀ'],
  ['oo', 'ೂ'],
  ['uu', 'ೂ'],
  ['ae', 'ೇ'],
  ['a', ''],
  ['i', 'ಿ'],
  ['u', 'ು'],
  ['e', 'ೆ'],
  ['o', 'ೊ'],
];

const CONSONANTS: Array<[string, string]> = [
  ['ksh', 'ಕ್ಷ'],
  ['gny', 'ಜ್ಞ'],
  ['chh', 'ಛ'],
  ['sh', 'ಶ'],
  ['ch', 'ಚ'],
  ['th', 'ತ'],
  ['dh', 'ಧ'],
  ['bh', 'ಭ'],
  ['ph', 'ಫ'],
  ['gh', 'ಘ'],
  ['kh', 'ಖ'],
  ['jh', 'ಝ'],
  ['ny', 'ಞ'],
  ['gn', 'ಜ್ಞ'],
  ['qu', 'ಕ್ವ'],
  ['k', 'ಕ'],
  ['g', 'ಗ'],
  ['c', 'ಕ'],
  ['j', 'ಜ'],
  ['t', 'ಟ'],
  ['d', 'ಡ'],
  ['n', 'ನ'],
  ['p', 'ಪ'],
  ['b', 'ಬ'],
  ['m', 'ಮ'],
  ['y', 'ಯ'],
  ['r', 'ರ'],
  ['l', 'ಲ'],
  ['v', 'ವ'],
  ['w', 'ವ'],
  ['s', 'ಸ'],
  ['h', 'ಹ'],
  ['f', 'ಫ'],
  ['z', 'ಜ'],
  ['q', 'ಕ'],
  ['x', 'ಕ್ಸ್'],
];

/**
 * Phonetic English/Indic word -> Kannada script transliterator
 * Converts any unknown word or Indian name cleanly into Kannada characters.
 */
export function phoneticWordToKannada(rawWord: string): string {
  if (!rawWord) return '';
  // Skip if already has Kannada characters or no ASCII letters
  if (/[\u0C80-\u0CFF]/.test(rawWord) || !/[a-zA-Z]/.test(rawWord)) {
    return rawWord;
  }

  const lower = rawWord.toLowerCase();
  if (KN_WORD_MAP[lower]) {
    return KN_WORD_MAP[lower];
  }
  if (lower.length === 1 && INITIAL_LETTER_KN[lower]) {
    return INITIAL_LETTER_KN[lower];
  }

  let i = 0;
  let out = '';

  while (i < lower.length) {
    // Handle soft c before e/i/y
    if (lower[i] === 'c' && (lower[i + 1] === 'e' || lower[i + 1] === 'i' || lower[i + 1] === 'y')) {
      let matchedVowel = '';
      let vLen = 0;
      for (const [vk, vv] of MATRA_VOWELS) {
        if (lower.startsWith(vk, i + 1)) {
          matchedVowel = vv;
          vLen = vk.length;
          break;
        }
      }
      if (vLen > 0) {
        out += 'ಸ' + matchedVowel;
        i += 1 + vLen;
      } else if (lower[i + 1] === 'y') {
        out += 'ಸೈ';
        i += 2;
      } else {
        out += 'ಸ್';
        i += 1;
      }
      continue;
    }

    // Match consonant
    let consMatch: [string, string] | null = null;
    for (const entry of CONSONANTS) {
      if (lower.startsWith(entry[0], i)) {
        consMatch = entry;
        break;
      }
    }

    if (consMatch) {
      const [cLatin, cKn] = consMatch;
      i += cLatin.length;

      // Handle silent trailing 'e' on English words like "date", "rate", "name"
      if (i === lower.length - 1 && lower[i] === 'e' && lower.length > 3) {
        out += cKn + '್';
        i += 1;
        continue;
      }

      // Check following vowel
      let matchedMatra: [string, string] | null = null;
      for (const entry of MATRA_VOWELS) {
        if (lower.startsWith(entry[0], i)) {
          matchedMatra = entry;
          break;
        }
      }

      if (matchedMatra) {
        out += cKn + matchedMatra[1];
        i += matchedMatra[0].length;
      } else {
        // Consonant followed by another consonant or end of word -> halant
        if (cKn.endsWith('್')) {
          out += cKn;
        } else {
          out += cKn + '್';
        }
      }
      continue;
    }

    // Match independent vowel
    let vowelMatch: [string, string] | null = null;
    for (const entry of INDEP_VOWELS) {
      if (lower.startsWith(entry[0], i)) {
        vowelMatch = entry;
        break;
      }
    }

    if (vowelMatch) {
      out += vowelMatch[1];
      i += vowelMatch[0].length;
      continue;
    }

    // Any other char (digit, punctuation)
    out += rawWord[i];
    i += 1;
  }

  return out;
}

/**
 * Translates / transliterates any UI phrase or dynamic text into Kannada.
 * Preserves emails, URLs, numbers, currency symbols, and existing Kannada text.
 */
export function translateToKannada(input: string): string {
  if (!input || typeof input !== 'string') return input || '';
  const trimmed = input.trim();
  if (!trimmed) return input;

  // Exact phrase match first
  const exact = KN_PHRASE_MAP[trimmed.toLowerCase()];
  if (exact) return exact;

  // Tokenize keeping whitespace, punctuation, and emails intact
  const emailOrWordRegex = /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|https?:\/\/\S+|[A-Za-z]+|[^A-Za-z]+)/g;
  const parts = input.match(emailOrWordRegex);
  if (!parts) return input;

  return parts
    .map((part) => {
      // Preserve emails & URLs as-is
      if (part.includes('@') || part.startsWith('http://') || part.startsWith('https://')) {
        return part;
      }
      // Translate English word tokens
      if (/^[A-Za-z]+$/.test(part)) {
        return phoneticWordToKannada(part);
      }
      return part;
    })
    .join('');
}

/**
 * Converts a member name (or "First Last") cleanly into Kannada script.
 */
export function transliterateNameToKannada(name: string): string {
  if (!name || typeof name !== 'string') return '';
  if (/[\u0C80-\u0CFF]/.test(name)) return name;
  // Preserve email if passed directly as fallback
  if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(name.trim())) {
    return name;
  }
  return translateToKannada(name);
}

interface AppPreferencesContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
  isKn: boolean;
  knText: (enText: string, knOverride?: string) => string;
  knName: (name: string) => string;
  fontSize: number;
  setFontSize: (size: number) => void;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

function clampFontSize(val: number): number {
  if (!Number.isFinite(val)) return FONT_DEFAULT;
  return Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(val)));
}

export const AppPreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_LANG_KEY);
        if (saved === 'kn' || saved === 'en') return saved;
      } catch {
        // ignore
      }
    }
    return 'en';
  });

  const [fontSize, setFontSizeState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_FONT_KEY);
        if (saved) return clampFontSize(Number(saved));
      } catch {
        // ignore
      }
    }
    return FONT_DEFAULT;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    const clamped = clampFontSize(fontSize);
    const scale = clamped / FONT_DEFAULT;

    root.style.setProperty('--unnati-font-size', `${clamped}px`);
    root.style.setProperty('--unnati-font-scale', String(scale));

    if (clamped === FONT_DEFAULT) {
      root.removeAttribute('data-font-scaled');
      root.style.removeProperty('--text-xs');
      root.style.removeProperty('--text-sm');
      root.style.removeProperty('--text-base');
      root.style.removeProperty('--text-lg');
      root.style.removeProperty('--text-xl');
      root.style.removeProperty('--text-2xl');
      root.style.removeProperty('--text-3xl');
      root.style.removeProperty('--text-4xl');
    } else {
      root.setAttribute('data-font-scaled', 'true');
      root.style.setProperty('--text-xs', `${Math.min(26, Math.round(12 * scale * 10) / 10)}px`);
      root.style.setProperty('--text-sm', `${Math.min(28, Math.round(14 * scale * 10) / 10)}px`);
      root.style.setProperty('--text-base', `${clamped}px`);
      root.style.setProperty('--text-lg', `${Math.min(34, Math.round(18 * scale * 10) / 10)}px`);
      root.style.setProperty('--text-xl', `${Math.min(36, Math.round(20 * scale * 10) / 10)}px`);
      root.style.setProperty('--text-2xl', `${Math.min(40, Math.round(24 * scale * 10) / 10)}px`);
      root.style.setProperty('--text-3xl', `${Math.min(44, Math.round(30 * scale * 10) / 10)}px`);
      root.style.setProperty('--text-4xl', `${Math.min(48, Math.round(36 * scale * 10) / 10)}px`);
    }

    try {
      localStorage.setItem(STORAGE_FONT_KEY, String(clamped));
    } catch {
      // ignore
    }
  }, [fontSize]);

  const setLanguage = (lang: AppLanguage) => setLanguageState(lang);
  const setFontSize = (size: number) => setFontSizeState(clampFontSize(size));
  const increaseFont = () => setFontSizeState((prev) => clampFontSize(prev + FONT_STEP));
  const decreaseFont = () => setFontSizeState((prev) => clampFontSize(prev - FONT_STEP));
  const resetFont = () => setFontSizeState(FONT_DEFAULT);

  const t = (key: TranslationKey): string => {
    return language === 'kn' ? KN_DICT[key] : EN_DICT[key];
  };

  const knText = (enText: string, knOverride?: string): string => {
    if (language !== 'kn') return enText;
    if (knOverride) return knOverride;
    return translateToKannada(enText);
  };

  const knName = (name: string): string => {
    if (language !== 'kn') return name;
    return transliterateNameToKannada(name);
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isKn: language === 'kn',
        knText,
        knName,
        fontSize,
        setFontSize,
        increaseFont,
        decreaseFont,
        resetFont,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
};

export function useAppPreferences(): AppPreferencesContextValue {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error('useAppPreferences must be used within AppPreferencesProvider');
  }
  return ctx;
}
