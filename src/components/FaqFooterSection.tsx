import React, { useState } from 'react';
import { ChevronDown, Send, Mail, ExternalLink, Copy, Check, AlertCircle } from 'lucide-react';
import { useAppPreferences } from '../lib/i18n';

type FaqCategory = 'all' | 'subscriptions' | 'loans' | 'membership';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  categoryLabelKn: string;
  question: string;
  questionKn: string;
  answer: string;
  answerKn: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'when-to-pay',
    category: 'subscriptions',
    categoryLabel: 'Subscriptions',
    categoryLabelKn: 'ವಂತಿಗೆಗಳು',
    question: 'When should I pay my monthly subscription?',
    questionKn: 'ನಾನು ನನ್ನ ಮಾಸಿಕ ವಂತಿಗೆಯನ್ನು ಯಾವಾಗ ಪಾವತಿಸಬೇಕು?',
    answer:
      'Please pay your monthly contribution between the 1st and 10th of every month. Paying on or before the 10th keeps your account regular and avoids any late fee.',
    answerKn:
      'ಪ್ರತಿ ತಿಂಗಳ 1ರಿಂದ 10ನೇ ತಾರೀಖಿನೊಳಗೆ ನಿಮ್ಮ ಮಾಸಿಕ ವಂತಿಗೆಯನ್ನು ಪಾವತಿಸಿ. 10ನೇ ತಾರೀಖಿನೊಳಗೆ ಪಾವತಿಸುವುದರಿಂದ ನಿಮ್ಮ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿರುತ್ತದೆ ಮತ್ತು ದಂಡ ಶುಲ್ಕ ತಪ್ಪುತ್ತದೆ.',
  },
  {
    id: 'subscription-amount',
    category: 'subscriptions',
    categoryLabel: 'Subscriptions',
    categoryLabelKn: 'ವಂತಿಗೆಗಳು',
    question: 'What is the monthly subscription amount?',
    questionKn: 'ಮಾಸಿಕ ವಂತಿಗೆ ಮೊತ್ತ ಎಷ್ಟು?',
    answer: 'The fixed monthly contribution is ₹1,000 per member every month.',
    answerKn: 'ಪ್ರತಿ ಸದಸ್ಯರಿಗೆ ಪ್ರತಿ ತಿಂಗಳ ನಿಗದಿತ ವಂತಿಗೆ ₹1,000 ಆಗಿರುತ್ತದೆ.',
  },
  {
    id: 'who-can-join',
    category: 'membership',
    categoryLabel: 'Membership',
    categoryLabelKn: 'ಸದಸ್ಯತ್ವ',
    question: 'Who is Unnati Trust (R) limited to?',
    questionKn: 'ಉನ್ನತಿ ಟ್ರಸ್ಟ್ (ರಿ.) ಸೇವೆ ಯಾರಿಗೆ ಸೀಮಿತವಾಗಿದೆ?',
    answer:
      'Access is limited to approved, pre-registered members of the Unnati savings group. Only email accounts or member logins added by the administration can sign in and participate.',
    answerKn:
      'ಈ ಸೌಲಭ್ಯವು ಉನ್ನತಿ ಉಳಿತಾಯ ಗುಂಪಿನ ಅನುಮೋದಿತ ಮತ್ತು ಮುಂಚಿತವಾಗಿ ನೋಂದಾಯಿತ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ ಸೀಮಿತವಾಗಿದೆ. ಆಡಳಿತ ಮಂಡಳಿಯಿಂದ ಸೇರಿಸಲಾದ ಇಮೇಲ್ ಅಥವಾ ಸದಸ್ಯರ ಲಾಗಿನ್‌ಗಳು ಮಾತ್ರ ಪ್ರವೇಶಿಸಬಹುದು.',
  },
  {
    id: 'reminders',
    category: 'subscriptions',
    categoryLabel: 'Reminders',
    categoryLabelKn: 'ಜ್ಞಾಪನೆಗಳು',
    question: 'How do contribution and loan reminders work?',
    questionKn: 'ವಂತಿಗೆ ಮತ್ತು ಸಾಲ ಮರುಪಾವತಿ ಜ್ಞಾಪನೆಗಳು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ?',
    answer:
      'For monthly contributions, reminders are sent on the 5th of every month if your ₹1,000 payment is not yet recorded. For active loans, reminders go out on the 5th and a final alert is sent on the 9th of every month before the 10th due date. Admins can also share WhatsApp and email reminders.',
    answerKn:
      'ಮಾಸಿಕ ₹1,000 ವಂತಿಗೆ ದಾಖಲಾಗದಿದ್ದರೆ ಪ್ರತಿ ತಿಂಗಳ 5ನೇ ತಾರೀಖಿನಂದು ಜ್ಞಾಪನೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಸಕ್ರಿಯ ಸಾಲಗಳ ಮರುಪಾವತಿಗಾಗಿ 10ನೇ ತಾರೀಖಿನ ಮೊದಲು ಪ್ರತಿ ತಿಂಗಳ 5ನೇ ತಾರೀಖು ಮತ್ತು 9ನೇ ತಾರೀಖಿನಂದು ಅಂತಿಮ ಜ್ಞಾಪನೆ ಬರುತ್ತದೆ. ನಿರ್ವಾಹಕರು ವಾಟ್ಸಾಪ್ ಮತ್ತು ಇಮೇಲ್ ಮೂಲಕವೂ ಜ್ಞಾಪನೆಗಳನ್ನು ಕಳುಹಿಸಬಹುದು.',
  },
  {
    id: 'late-fee',
    category: 'subscriptions',
    categoryLabel: 'Late Fee',
    categoryLabelKn: 'ವಿಳಂಬ ಶುಲ್ಕ',
    question: 'Is there a late fee if I pay after the 10th?',
    questionKn: '10ನೇ ತಾರೀಖಿನ ನಂತರ ಪಾವತಿಸಿದರೆ ವಿಳಂಬ ಶುಲ್ಕ ಇದೆಯೇ?',
    answer:
      'Yes. Any monthly contribution paid after the 10th of the month (from the 11th onward) includes a ₹100 late fee, making the total ₹1,100 for that month. Overdue loan repayments paid after the 10th can also carry a late fee.',
    answerKn:
      'ಹೌದು. ತಿಂಗಳ 10ನೇ ತಾರೀಖಿನ ನಂತರ (11ನೇ ತಾರೀಖಿನಿಂದ) ಪಾವತಿಸುವ ಮಾಸಿಕ ವಂತಿಗೆಗೆ ₹100 ವಿಳಂಬ ಶುಲ್ಕ ಸೇರಿ ಒಟ್ಟು ₹1,100 ಪಾವತಿಸಬೇಕಾಗುತ್ತದೆ. 10ನೇ ತಾರೀಖಿನ ನಂತರ ಪಾವತಿಸುವ ಸಾಲದ ಕಂತಿಗೂ ವಿಳಂಬ ಶುಲ್ಕ ಅನ್ವಯವಾಗಬಹುದು.',
  },
  {
    id: 'loan-sanction-limit',
    category: 'loans',
    categoryLabel: 'Loans',
    categoryLabelKn: 'ಸಾಲಗಳು',
    question: 'How does loan sanction work and what is the maximum loan limit?',
    questionKn: 'ಸಾಲ ಮಂಜೂರಾತಿ ಹೇಗೆ ನಡೆಯುತ್ತದೆ ಮತ್ತು ಗರಿಷ್ಠ ಸಾಲದ ಮಿತಿ ಎಷ್ಟು?',
    answer:
      'Members can apply for a loan from ₹1,000 up to a maximum limit of ₹1,00,000 (₹1 Lakh), subject to admin approval and available group funds. Approved loans are repaid in fixed ₹5,000 monthly principal installments (for example, ₹50,000 over 10 months or ₹1,00,000 over 20 months), starting from the month after sanction.',
    answerKn:
      'ಸದಸ್ಯರು ₹1,000 ರಿಂದ ಗರಿಷ್ಠ ₹1,00,000 (1 ಲಕ್ಷ ರೂಪಾಯಿ) ವರೆಗೆ ಸಾಲಕ್ಕಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು (ಆಡಳಿತ ಅನುಮೋದನೆ ಮತ್ತು ಲಭ್ಯವಿರುವ ನಿಧಿಗೆ ಒಳಪಟ್ಟಿರುತ್ತದೆ). ಮಂಜೂರಾದ ಸಾಲವನ್ನು ಮುಂದಿನ ತಿಂಗಳಿನಿಂದ ಪ್ರತಿ ತಿಂಗಳು ₹5,000 ಅಸಲು ಕಂತಿನಲ್ಲಿ ಮರುಪಾವತಿಸಬೇಕು (ಉದಾ: ₹50,000 ಕ್ಕೆ 10 ತಿಂಗಳು, ₹1,00,000 ಕ್ಕೆ 20 ತಿಂಗಳು).',
  },
  {
    id: 'loan-fcfs',
    category: 'loans',
    categoryLabel: 'Loans',
    categoryLabelKn: 'ಸಾಲಗಳು',
    question: 'What does First-Come, First-Served (FCFS) loan sanction mean?',
    questionKn: 'ಮೊದಲು ಬಂದವರಿಗೆ ಮೊದಲ ಆದ್ಯತೆ (FCFS) ಸಾಲ ಮಂಜೂರಾತಿ ಎಂದರೇನು?',
    answer:
      'Loan applications are reviewed and sanctioned strictly in the order they are submitted, based on available group balance. Applying earlier ensures priority in the queue when multiple requests arrive in the same period.',
    answerKn:
      'ಲಭ್ಯವಿರುವ ಗುಂಪಿನ ನಿಧಿಯ ಆಧಾರದ ಮೇಲೆ ಸಾಲದ ಅರ್ಜಿಗಳನ್ನು ಸಲ್ಲಿಸಿದ ಕ್ರಮದಲ್ಲಿಯೇ (ಮೊದಲು ಅರ್ಜಿ ಸಲ್ಲಿಸಿದವರಿಗೆ ಮೊದಲು) ಪರಿಶೀಲಿಸಿ ಮಂಜೂರು ಮಾಡಲಾಗುತ್ತದೆ. ಬೇಗ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದರಿಂದ ಸರದಿಯಲ್ಲಿ ಆದ್ಯತೆ ಸಿಗುತ್ತದೆ.',
  },
  {
    id: 'loan-interest',
    category: 'loans',
    categoryLabel: 'Loans',
    categoryLabelKn: 'ಸಾಲಗಳು',
    question: 'How is interest calculated on a loan?',
    questionKn: 'ಸಾಲದ ಮೇಲಿನ ಬಡ್ಡಿಯನ್ನು ಹೇಗೆ ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ?',
    answer:
      'Loans carry 0.5% monthly reducing interest, calculated only on your remaining unpaid principal each month. As you repay principal every month, your interest amount automatically drops.',
    answerKn:
      'ಸಾಲಗಳಿಗೆ ಪ್ರತಿ ತಿಂಗಳು ಬಾಕಿ ಇರುವ ಅಸಲಿನ ಮೇಲೆ 0.5% ಕಡಿಮೆಯಾಗುವ (Reducing) ಬಡ್ಡಿ ವಿಧಿಸಲಾಗುತ್ತದೆ. ಪ್ರತಿ ತಿಂಗಳು ಅಸಲು ಕಡಿಮೆಯಾದಂತೆ ನಿಮ್ಮ ಬಡ್ಡಿ ಮೊತ್ತವೂ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
  },
  {
    id: 'new-member-joining',
    category: 'membership',
    categoryLabel: 'Membership',
    categoryLabelKn: 'ಸದಸ್ಯತ್ವ',
    question: 'When are new members added, and how does joining between January and June work?',
    questionKn: 'ಹೊಸ ಸದಸ್ಯರನ್ನು ಯಾವಾಗ ಸೇರಿಸಿಕೊಳ್ಳಲಾಗುತ್ತದೆ ಮತ್ತು ಜನವರಿಯಿಂದ ಜೂನ್ ನಡುವೆ ಸೇರುವ ನಿಯಮವೇನು?',
    answer:
      'New members are normally added in January of a new year (such as January 2027). If someone wants to join later in the same year, joining is allowed only up to June by paying the full subscription from January up to that month—for example, ₹3,000 if joining in March (Jan–Mar), or ₹6,000 if joining in June (Jan–Jun). New additions are closed from July onward for that year.',
    answerKn:
      'ಸಾಮಾನ್ಯವಾಗಿ ಹೊಸ ವರ್ಷದ ಜನವರಿ ತಿಂಗಳಲ್ಲಿ (ಉದಾಹರಣೆಗೆ ಜನವರಿ 2027) ಹೊಸ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿಕೊಳ್ಳಲಾಗುತ್ತದೆ. ಅದೇ ವರ್ಷದ ಬೇರೆ ತಿಂಗಳಲ್ಲಿ ಸೇರಲು ಬಯಸಿದರೆ ಜೂನ್ ತಿಂಗಳವರೆಗೆ ಮಾತ್ರ ಅವಕಾಶವಿರುತ್ತದೆ—ಜನವರಿಯಿಂದ ಆ ತಿಂಗಳವರೆಗಿನ ಒಟ್ಟು ವಂತಿಗೆಯನ್ನು ಪಾವತಿಸಿ ಸೇರಬಹುದು (ಉದಾ: ಮಾರ್ಚ್‌ನಲ್ಲಿ ಸೇರಿದರೆ ₹3,000, ಜೂನ್‌ನಲ್ಲಿ ಸೇರಿದರೆ ₹6,000). ಜುಲೈ ತಿಂಗಳಿನಿಂದ ಆ ವರ್ಷಕ್ಕೆ ಹೊಸ ಸೇರ್ಪಡೆ ಇರುವುದಿಲ್ಲ.',
  },
  {
    id: 'advance-and-prepayment',
    category: 'loans',
    categoryLabel: 'Payments',
    categoryLabelKn: 'ಪಾವತಿಗಳು',
    question: 'Can I pay subscriptions in advance or pay extra toward my loan principal?',
    questionKn: 'ಮುಂಬರುವ ತಿಂಗಳುಗಳ ವಂತಿಗೆಯನ್ನು ಮುಂಗಡವಾಗಿ ಅಥವಾ ಸಾಲದ ಅಸಲನ್ನು ಹೆಚ್ಚುವರಿಯಾಗಿ ಕಟ್ಟಬಹುದೇ?',
    answer:
      'Yes. You can pay multiple upcoming monthly contributions at once using the Pay Advance option, and each ₹1,000 is credited to its respective month. For loans, you can make extra principal payments in the same month to reduce your balance faster with ₹0 extra interest on that additional payment.',
    answerKn:
      'ಹೌದು. "ಮುಂಗಡ ಪಾವತಿಸಿ" (Pay Advance) ಆಯ್ಕೆಯ ಮೂಲಕ ಹಲವು ತಿಂಗಳುಗಳ ವಂತಿಗೆಯನ್ನು ಒಟ್ಟಿಗೆ ಕಟ್ಟಬಹುದು; ಪ್ರತಿ ₹1,000 ಆಯಾ ತಿಂಗಳಿಗೆ ಜಮೆಯಾಗುತ್ತದೆ. ಸಾಲದಲ್ಲೂ ಅದೇ ತಿಂಗಳಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಅಸಲನ್ನು ₹0 ಹೆಚ್ಚುವರಿ ಬಡ್ಡಿಯೊಂದಿಗೆ ಕಟ್ಟಿ ಸಾಲದ ಬಾಕಿಯನ್ನು ಬೇಗ ಕಡಿಮೆ ಮಾಡಬಹುದು.',
  },
  {
    id: 'receipts-and-dividend',
    category: 'membership',
    categoryLabel: 'Statements & Dividend',
    categoryLabelKn: 'ವಿವರಗಳು ಮತ್ತು ಲಾಭಾಂಶ',
    question: 'Where can I get payment receipts, statements, and dividend details?',
    questionKn: 'ಪಾವತಿ ರಸೀದಿಗಳು, ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಮತ್ತು ಲಾಭಾಂಶದ ವಿವರಗಳು ಎಲ್ಲಿ ಸಿಗುತ್ತವೆ?',
    answer:
      'Every approved contribution and loan repayment generates a PDF receipt you can download or print, and you can export your full consolidated PDF statement anytime from your dashboard. Interest earned by the group is tracked in the annual reports for year-end dividend distribution.',
    answerKn:
      'ಅನುಮೋದಿತ ಪ್ರತಿ ವಂತಿಗೆ ಮತ್ತು ಸಾಲ ಮರುಪಾವತಿಗೆ PDF ರಸೀದಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಅಥವಾ ಪ್ರಿಂಟ್ ಮಾಡಬಹುದು. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ ನಿಮ್ಮ ಸಂಪೂರ್ಣ PDF ವಿವರವನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಪಡೆಯಬಹುದು. ಗುಂಪಿನ ಬಡ್ಡಿ ಆದಾಯವನ್ನು ವಾರ್ಷಿಕ ಲಾಭಾಂಶ ಹಂಚಿಕೆಗಾಗಿ ವರದಿಗಳಲ್ಲಿ ಪಾರದರ್ಶಕವಾಗಿ ದಾಖಲಿಸಲಾಗುತ್ತದೆ.',
  },
];

const CATEGORY_TABS: Array<{ id: FaqCategory; label: string; labelKn: string }> = [
  { id: 'all', label: 'All', labelKn: 'ಎಲ್ಲಾ' },
  { id: 'subscriptions', label: 'Subscriptions & Fees', labelKn: 'ವಂತಿಗೆ ಮತ್ತು ಶುಲ್ಕಗಳು' },
  { id: 'loans', label: 'Loans', labelKn: 'ಸಾಲಗಳು' },
  { id: 'membership', label: 'Membership & Statements', labelKn: 'ಸದಸ್ಯತ್ವ ಮತ್ತು ವಿವರಗಳು' },
];

const ABOUT_CONTENT = {
  headingEn: 'About Unnati',
  headingKn: 'ಉನ್ನತಿ ಬಗ್ಗೆ',
  subtitleEn: 'Group Saving & Credit Society Platform',
  subtitleKn: 'ಗುಂಪು ಉಳಿತಾಯ ಮತ್ತು ಸಾಲ ನಿರ್ವಹಣಾ ವೇದಿಕೆ',
  paragraphsEn: [
    'This application, Unnati, is a comprehensive financial management platform designed for a group saving and credit society. It manages member contributions, loan distributions, and repayment tracking with a focus on transparency and automated financial integrity.',
    'The app facilitates a "Rotating Savings and Credit" style system where members contribute monthly funds to a pool (Group Savings). This pool is then used to issue loans to members. Interest earned from these loans is redistributed back into the group savings, increasing the overall fund value for all members.',
  ],
  paragraphsKn: [
    'ಉನ್ನತಿ ಎಂಬ ಈ ಅಪ್ಲಿಕೇಶನ್ ಗುಂಪು ಉಳಿತಾಯ ಮತ್ತು ಸಾಲ ಸಹಕಾರಿ ಸಂಘಕ್ಕಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಸಮಗ್ರ ಹಣಕಾಸು ನಿರ್ವಹಣಾ ವೇದಿಕೆಯಾಗಿದೆ. ಇದು ಪಾರದರ್ಶಕತೆ ಮತ್ತು ಸ್ವಯಂಚಾಲಿತ ಹಣಕಾಸು ನಿಖರತೆಯೊಂದಿಗೆ ಸದಸ್ಯರ ವಂತಿಗೆಗಳು, ಸಾಲ ವಿತರಣೆ ಮತ್ತು ಮರುಪಾವತಿ ಟ್ರ್ಯಾಕಿಂಗ್ ಅನ್ನು ನಿರ್ವಹಿಸುತ್ತದೆ.',
    'ಈ ಆ್ಯಪ್ "ಆವರ್ತಕ ಉಳಿತಾಯ ಮತ್ತು ಸಾಲ" ಮಾದರಿಯ ವ್ಯವಸ್ಥೆಯನ್ನು ಸುಗಮಗೊಳಿಸುತ್ತದೆ, ಇದರಲ್ಲಿ ಸದಸ್ಯರು ಪ್ರತಿ ತಿಂಗಳು ಸಾಮೂಹಿಕ ನಿಧಿಗೆ (ಗುಂಪು ಉಳಿತಾಯ) ಹಣವನ್ನು ಜಮೆ ಮಾಡುತ್ತಾರೆ. ಈ ನಿಧಿಯನ್ನು ಸದಸ್ಯರಿಗೆ ಸಾಲ ನೀಡಲು ಬಳಸಲಾಗುತ್ತದೆ. ಈ ಸಾಲಗಳಿಂದ ಬರುವ ಬಡ್ಡಿಯನ್ನು ಮತ್ತೆ ಗುಂಪಿನ ಉಳಿತಾಯಕ್ಕೆ ಹಂಚಲಾಗುತ್ತದೆ, ಇದರಿಂದ ಎಲ್ಲಾ ಸದಸ್ಯರಿಗೆ ಒಟ್ಟು ನಿಧಿಯ ಮೌಲ್ಯ ಹೆಚ್ಚಾಗುತ್ತದೆ.',
  ],
  visionLabelEn: 'Vision',
  visionLabelKn: 'ದೃಷ್ಟಿಕೋನ',
  visionEn: "To help family member's growth, stability and commitment to future generations.",
  visionKn: 'ಕುಟುಂಬದ ಸದಸ್ಯರ ಬೆಳವಣಿಗೆ, ಸ್ಥಿರತೆ ಮತ್ತು ಮುಂದಿನ ಪೀಳಿಗೆಗೆ ಬದ್ಧತೆಯನ್ನು ಬೆಂಬಲಿಸುವುದು.',
  missionLabelEn: 'Mission',
  missionLabelKn: 'ಧ್ಯೇಯ',
  missionEn: 'To preserve, grow, and transfer wealth across generations while safeguarding it from misuse.',
  missionKn: 'ಸಂಪತ್ತನ್ನು ದುರುಪಯೋಗದಿಂದ ರಕ್ಷಿಸುತ್ತಾ, ಪೀಳಿಗೆಗಳಿಂದ ಪೀಳಿಗೆಗೆ ಉಳಿಸುವುದು, ಬೆಳೆಸುವುದು ಮತ್ತು ವರ್ಗಾಯಿಸುವುದು.',
};

const DEVELOPERS = [
  {
    nameEn: 'Arun JM',
    nameKn: 'ಅರುಣ್ ಜೆಎಂ',
    email: 'arun2102000@gmail.com',
  },
  {
    nameEn: 'Venugopal JP',
    nameKn: 'ವೇಣುಗೋಪಾಲ್ ಜೆಪಿ',
    email: 'jpvenu2000@gmail.com',
  },
];

const TERMS_CONTENT = {
  headingEn: 'Terms & Conditions',
  headingKn: 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು',
  subtitleEn: 'Loan eligibility, interest, repayment, and usage guidelines',
  subtitleKn: 'ಸಾಲದ ಅರ್ಹತೆ, ಬಡ್ಡಿ, ಮರುಪಾವತಿ ಮತ್ತು ಬಳಕೆಯ ಮಾರ್ಗಸೂಚಿಗಳು',
  items: [
    {
      en: 'Loan will be given on a first-come, first-served basis based on the amount availability with the trust.',
      kn: 'ಟ್ರಸ್ಟ್‌ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಮೊತ್ತದ ಆಧಾರದ ಮೇಲೆ ಮೊದಲು ಬಂದವರಿಗೆ ಮೊದಲ ಆದ್ಯತೆಯ ಮೇರೆಗೆ ಸಾಲವನ್ನು ನೀಡಲಾಗುತ್ತದೆ.',
    },
    {
      en: 'Interest Rate: 0.5% per month on a Reducing Interest Rate.',
      kn: 'ಬಡ್ಡಿ ದರ: ಪ್ರತಿ ತಿಂಗಳು 0.5% ಕಡಿಮೆಯಾಗುವ (Reducing) ಬಡ್ಡಿ ದರ.',
    },
    {
      en: 'Loan of maximum 1L for any member will be given and its repayment must be done in max 20 months.',
      kn: 'ಯಾವುದೇ ಸದಸ್ಯರಿಗೆ ಗರಿಷ್ಠ ₹1 ಲಕ್ಷದವರೆಗೆ ಸಾಲ ನೀಡಲಾಗುತ್ತದೆ ಮತ್ತು ಅದರ ಮರುಪಾವತಿಯನ್ನು ಗರಿಷ್ಠ 20 ತಿಂಗಳೊಳಗೆ ಪೂರ್ಣಗೊಳಿಸಬೇಕು.',
    },
    {
      en: 'If loan is not paid for any month, then interest of that default month will be collected along with next payment.',
      kn: 'ಯಾವುದೇ ತಿಂಗಳು ಸಾಲದ ಕಂತು ಪಾವತಿಸದಿದ್ದರೆ, ಆ ಬಾಕಿ ತಿಂಗಳ ಬಡ್ಡಿಯನ್ನು ಮುಂದಿನ ಪಾವತಿಯೊಂದಿಗೆ ವಸೂಲಿ ಮಾಡಲಾಗುತ್ತದೆ.',
    },
    {
      en: 'Loan will be given based on the trust.',
      kn: 'ನಂಬಿಕೆಯ ಆಧಾರದ ಮೇಲೆ ಸಾಲವನ್ನು ನೀಡಲಾಗುತ್ತದೆ.',
    },
    {
      en: 'Request not to misuse the loan facility.',
      kn: 'ಸಾಲದ ಸೌಲಭ್ಯವನ್ನು ದುರುಪಯೋಗಪಡಿಸಿಕೊಳ್ಳದಂತೆ ವಿನಂತಿಸಲಾಗಿದೆ.',
    },
    {
      en: 'Only one Loan per person. Upon closing of the current loan, they shall request for another loan.',
      kn: 'ಒಬ್ಬ ಸದಸ್ಯರಿಗೆ ಒಮ್ಮೆ ಒಂದೇ ಸಾಲ ಮಾತ್ರ. ಪ್ರಸ್ತುತ ಸಾಲವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತೀರಿಸಿದ ನಂತರವೇ ಮತ್ತೊಂದು ಸಾಲಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು.',
    },
  ],
  footerNoteEn: 'For more details: kindly contact and enquiry.',
  footerNoteKn: 'ಹೆಚ್ಚಿನ ವಿವರಗಳಿಗಾಗಿ: ದಯವಿಟ್ಟು ಸಂಪರ್ಕಿಸಿ ಮತ್ತು ವಿಚಾರಿಸಿ.',
};

interface FaqFooterSectionProps {
  senderName?: string;
  senderEmail?: string;
  onNotifyContactTeam?: (message: string) => Promise<boolean>;
}

const CONTACT_RECIPIENT_EMAILS = DEVELOPERS.map((d) => d.email);

const getFeedbackApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location.origin.includes('capacitor')) {
    return 'https://ais-pre-b3p2r2pdo3w65e5qjebwlf-552793991303.asia-southeast1.run.app';
  }
  return '';
};

export const FaqFooterSection: React.FC<FaqFooterSectionProps> = ({
  senderName,
  senderEmail,
  onNotifyContactTeam,
}) => {
  const { isKn } = useAppPreferences();
  const [activeFooterSection, setActiveFooterSection] = useState<'faq' | 'about' | 'developers' | 'terms' | 'feedback' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('all');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [fallbackContext, setFallbackContext] = useState<{
    message: string;
    isAuthError: boolean;
    notifiedInApp: boolean;
  } | null>(null);
  const [copiedFallback, setCopiedFallback] = useState(false);

  const isFaqSectionOpen = activeFooterSection === 'faq';
  const isAboutSectionOpen = activeFooterSection === 'about';
  const isDevelopersSectionOpen = activeFooterSection === 'developers';
  const isTermsSectionOpen = activeFooterSection === 'terms';
  const isFeedbackSectionOpen = activeFooterSection === 'feedback';

  const buildEmailLinks = (msg: string) => {
    const to = CONTACT_RECIPIENT_EMAILS.join(',');
    const subject = `Unnati App Feedback${senderName ? ` from ${senderName}` : ''}`;
    const bodyLines = [
      senderName || senderEmail
        ? `From: ${senderName || 'Member'}${senderEmail ? ` (${senderEmail})` : ''}`
        : 'From: Unnati App User',
      '',
      'Feedback Message:',
      msg,
    ];
    const body = bodyLines.join('\n');
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const mailtoUrl = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { gmailUrl, mailtoUrl, fullCopyText: `To: ${to}\nSubject: ${subject}\n\n${body}` };
  };

  const handleCopyFallback = async () => {
    if (!fallbackContext) return;
    const { fullCopyText } = buildEmailLinks(fallbackContext.message);
    try {
      await navigator.clipboard.writeText(fullCopyText);
      setCopiedFallback(true);
      setTimeout(() => setCopiedFallback(false), 2500);
    } catch {
      setCopiedFallback(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = feedbackMessage.trim();
    if (!trimmed) {
      setFeedbackStatus({
        type: 'error',
        text: isKn ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ನಮೂದಿಸಿ.' : 'Please enter your feedback before submitting.',
      });
      return;
    }

    setIsSendingFeedback(true);
    setFeedbackStatus(null);
    setFallbackContext(null);
    setCopiedFallback(false);
    try {
      const response = await fetch(`${getFeedbackApiBaseUrl()}/api/send-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          senderName,
          senderEmail,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(data?.message || 'Failed to send feedback.') as Error & { errorCode?: string };
        err.errorCode = data?.errorCode;
        throw err;
      }
      setFeedbackMessage('');
      setFallbackContext(null);
      setFeedbackStatus({
        type: 'success',
        text: isKn
          ? 'ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಸಂಪರ್ಕ ತಂಡಕ್ಕೆ ಇಮೇಲ್ ಮಾಡಲಾಗಿದೆ.'
          : 'Thank you! Your feedback has been emailed to our contact team.',
      });
    } catch (err: any) {
      const msg = String(err?.message || '');
      const isAuthError =
        err?.errorCode === 'SMTP_AUTH_FAILED' ||
        /535|BadCredentials|Invalid login|Username and Password not accepted/i.test(msg);

      let notifiedInApp = false;
      if (onNotifyContactTeam) {
        try {
          notifiedInApp = await onNotifyContactTeam(trimmed);
        } catch {
          notifiedInApp = false;
        }
      }

      setFallbackContext({
        message: trimmed,
        isAuthError,
        notifiedInApp,
      });
      setFeedbackStatus({
        type: 'error',
        text: isAuthError
          ? isKn
            ? 'ಸರ್ವರ್ ಇಮೇಲ್ ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ (535 Gmail App Password ಅಗತ್ಯವಿದೆ). ಕೆಳಗಿನ Gmail ಅಥವಾ Email ಬಟನ್ ಮೂಲಕ ತಕ್ಷಣ ಕಳುಹಿಸಿ.'
            : 'Automatic server email could not authenticate with Gmail (requires a valid 16-digit Gmail App Password in Settings > Secrets). Use a quick send option below so your message reaches the team immediately:'
          : msg || (isKn ? 'ಸರ್ವರ್ ಮೂಲಕ ಇಮೇಲ್ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಕೆಳಗಿನ ಆಯ್ಕೆಯ ಮೂಲಕ ಕಳುಹಿಸಿ.' : 'Automatic server email failed. Please send your message directly using an option below:'),
      });
    } finally {
      setIsSendingFeedback(false);
    }
  };

  const filteredItems =
    selectedCategory === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory);

  const allOpen =
    filteredItems.length > 0 && filteredItems.every((item) => Boolean(openIds[item.id]));

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleAllVisible = () => {
    const nextState = !allOpen;
    setOpenIds((prev) => {
      const updated = { ...prev };
      for (const item of filteredItems) {
        updated[item.id] = nextState;
      }
      return updated;
    });
  };

  return (
    <div className="mb-2.5">
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3">
        <button
          type="button"
          aria-expanded={isFaqSectionOpen}
          aria-controls="unnati-faq-panel"
          onClick={() =>
            setActiveFooterSection((prev) => (prev === 'faq' ? null : 'faq'))
          }
          className="inline-flex items-center gap-1 px-2 py-1 text-xs sm:text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline underline-offset-4 decoration-indigo-300 dark:decoration-indigo-500/60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span>{isKn ? 'FAQ (ಪ್ರಶ್ನೋತ್ತರ)' : 'FAQ'}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-150 ${
              isFaqSectionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 select-none text-xs">
          ·
        </span>

        <button
          type="button"
          aria-expanded={isAboutSectionOpen}
          aria-controls="unnati-about-panel"
          onClick={() =>
            setActiveFooterSection((prev) => (prev === 'about' ? null : 'about'))
          }
          className="inline-flex items-center gap-1 px-2 py-1 text-xs sm:text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline underline-offset-4 decoration-indigo-300 dark:decoration-indigo-500/60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span>{isKn ? 'ನಮ್ಮ ಬಗ್ಗೆ' : 'About'}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-150 ${
              isAboutSectionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 select-none text-xs">
          ·
        </span>

        <button
          type="button"
          aria-expanded={isDevelopersSectionOpen}
          aria-controls="unnati-developers-panel"
          onClick={() =>
            setActiveFooterSection((prev) => (prev === 'developers' ? null : 'developers'))
          }
          className="inline-flex items-center gap-1 px-2 py-1 text-xs sm:text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline underline-offset-4 decoration-indigo-300 dark:decoration-indigo-500/60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span>{isKn ? 'ಸಂಪರ್ಕಿಸಿ' : 'Contact'}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-150 ${
              isDevelopersSectionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 select-none text-xs">
          ·
        </span>

        <button
          type="button"
          aria-expanded={isTermsSectionOpen}
          aria-controls="unnati-terms-panel"
          onClick={() =>
            setActiveFooterSection((prev) => (prev === 'terms' ? null : 'terms'))
          }
          className="inline-flex items-center gap-1 px-2 py-1 text-xs sm:text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline underline-offset-4 decoration-indigo-300 dark:decoration-indigo-500/60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span>{isKn ? 'ನಿಯಮಗಳು' : 'Terms'}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-150 ${
              isTermsSectionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 select-none text-xs">
          ·
        </span>

        <button
          type="button"
          aria-expanded={isFeedbackSectionOpen}
          aria-controls="unnati-feedback-panel"
          onClick={() => {
            setFeedbackStatus(null);
            setActiveFooterSection((prev) => (prev === 'feedback' ? null : 'feedback'));
          }}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs sm:text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline underline-offset-4 decoration-indigo-300 dark:decoration-indigo-500/60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span>{isKn ? 'ಪ್ರತಿಕ್ರಿಯೆ' : 'Feedback'}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-150 ${
              isFeedbackSectionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {isFeedbackSectionOpen && (
        <section
          id="unnati-feedback-panel"
          aria-labelledby="unnati-feedback-heading"
          className="text-left mt-2.5 mb-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden max-w-xl mx-auto"
        >
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="unnati-feedback-heading"
                className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                {isKn ? 'ಪ್ರತಿಕ್ರಿಯೆ' : 'Feedback'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isKn
                  ? 'ನಿಮ್ಮ ಸಲಹೆ ಅಥವಾ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ — ಸಂಪರ್ಕ ತಂಡಕ್ಕೆ ಇಮೇಲ್ ಮಾಡಲಾಗುತ್ತದೆ'
                  : 'Share your feedback — it will be emailed directly to our contact team'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveFooterSection(null)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {isKn ? 'ಮುಚ್ಚಿ' : 'Close'}
            </button>
          </div>

          <form onSubmit={handleSubmitFeedback} className="p-3.5 sm:p-4 space-y-2.5">
            <div>
              <label
                htmlFor="unnati-feedback-input"
                className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                {isKn ? 'ನಿಮ್ಮ ಸಂದೇಶ' : 'Your Feedback'}
              </label>
              <textarea
                id="unnati-feedback-input"
                rows={3}
                maxLength={5000}
                value={feedbackMessage}
                onChange={(e) => {
                  setFeedbackMessage(e.target.value);
                  if (feedbackStatus) setFeedbackStatus(null);
                  if (fallbackContext) setFallbackContext(null);
                }}
                placeholder={
                  isKn
                    ? 'ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆ ಅಥವಾ ಸಲಹೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...'
                    : 'Enter your feedback or message here...'
                }
                disabled={isSendingFeedback}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-y disabled:opacity-60"
              />
            </div>

            {feedbackStatus && (
              <div
                role="status"
                className={`px-3 py-2 rounded-lg text-xs font-medium border space-y-2 ${
                  feedbackStatus.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700/70'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-700/70'
                }`}
              >
                <div className="flex items-start gap-2">
                  {feedbackStatus.type === 'error' && (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <p>{feedbackStatus.text}</p>
                    {fallbackContext?.notifiedInApp && (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                        {isKn
                          ? 'ಸೂಚನೆ: ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಆ್ಯಪ್‌ನ ಒಳಗಿನ ಸಂಪರ್ಕ ತಂಡದ ಅಧಿಸೂಚನೆಗಳಿಗೂ ಉಳಿಸಲಾಗಿದೆ.'
                          : 'Note: Your feedback has also been saved to the contact team’s in-app notifications.'}
                      </p>
                    )}
                  </div>
                </div>

                {fallbackContext && (() => {
                  const { gmailUrl, mailtoUrl } = buildEmailLinks(fallbackContext.message);
                  return (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <a
                        href={gmailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-2xs transition-colors"
                      >
                        <Mail className="w-3 h-3" />
                        <span>{isKn ? 'Gmail ಮೂಲಕ ಕಳುಹಿಸಿ' : 'Send via Gmail'}</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                      </a>
                      <a
                        href={mailtoUrl}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 text-[11px] font-semibold transition-colors"
                      >
                        <Mail className="w-3 h-3" />
                        <span>{isKn ? 'Email ಆ್ಯಪ್ ತೆರೆಯಿರಿ' : 'Open Email App'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyFallback}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        {copiedFallback ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>{isKn ? 'ನಕಲಿಸಲಾಗಿದೆ' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>{isKn ? 'ಸಂದೇಶ ನಕಲಿಸಿ' : 'Copy Message'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={isSendingFeedback || !feedbackMessage.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-2xs transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Send className="w-3 h-3" />
                <span>
                  {isSendingFeedback
                    ? isKn
                      ? 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...'
                      : 'Sending...'
                    : isKn
                      ? 'ಸಲ್ಲಿಸಿ'
                      : 'Submit'}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {isTermsSectionOpen && (
        <section
          id="unnati-terms-panel"
          aria-labelledby="unnati-terms-heading"
          className="text-left mt-2.5 mb-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden"
        >
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="unnati-terms-heading"
                className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                {isKn ? TERMS_CONTENT.headingKn : TERMS_CONTENT.headingEn}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isKn ? TERMS_CONTENT.subtitleKn : TERMS_CONTENT.subtitleEn}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveFooterSection(null)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {isKn ? 'ಮುಚ್ಚಿ' : 'Close'}
            </button>
          </div>

          <ol className="divide-y divide-slate-200 dark:divide-slate-700/80">
            {TERMS_CONTENT.items.map((item, idx) => (
              <li
                key={idx}
                className="px-3.5 py-2 sm:px-5 sm:py-2.5 flex items-baseline gap-2.5"
              >
                <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-400 dark:text-slate-400 shrink-0">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-snug max-w-4xl">
                  {isKn ? item.kn : item.en}
                </p>
              </li>
            ))}
          </ol>

          <div className="px-3.5 py-2 sm:px-5 sm:py-2.5 border-t border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-300">
              {isKn ? TERMS_CONTENT.footerNoteKn : TERMS_CONTENT.footerNoteEn}
            </p>
            <button
              type="button"
              onClick={() => setActiveFooterSection('developers')}
              className="text-[11px] sm:text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
            >
              {isKn ? 'ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ನೋಡಿ' : 'View Contact Details'}
            </button>
          </div>
        </section>
      )}

      {isDevelopersSectionOpen && (
        <section
          id="unnati-developers-panel"
          aria-labelledby="unnati-developers-heading"
          className="text-left mt-2.5 mb-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden max-w-2xl mx-auto"
        >
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="unnati-developers-heading"
                className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                {isKn ? 'ಸಂಪರ್ಕಿಸಿ' : 'Contact'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isKn ? 'ಅಪ್ಲಿಕೇಶನ್ ಅಭಿವೃದ್ಧಿ ಮತ್ತು ಬೆಂಬಲ ಸಂಪರ್ಕಗಳು' : 'Application development & support contacts'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveFooterSection(null)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {isKn ? 'ಮುಚ್ಚಿ' : 'Close'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-700/80">
            {DEVELOPERS.map((dev) => (
              <div key={dev.email} className="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-0.5">
                <div className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white">
                  {isKn ? dev.nameKn : dev.nameEn}
                </div>
                <a
                  href={`mailto:${dev.email}`}
                  className="inline-block text-xs font-mono text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
                >
                  {dev.email}
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {isAboutSectionOpen && (
        <section
          id="unnati-about-panel"
          aria-labelledby="unnati-about-heading"
          className="text-left mt-2.5 mb-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden"
        >
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="unnati-about-heading"
                className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                {isKn ? ABOUT_CONTENT.headingKn : ABOUT_CONTENT.headingEn}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isKn ? ABOUT_CONTENT.subtitleKn : ABOUT_CONTENT.subtitleEn}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveFooterSection(null)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {isKn ? 'ಮುಚ್ಚಿ' : 'Close'}
            </button>
          </div>

          <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 space-y-2 max-w-4xl">
            {(isKn ? ABOUT_CONTENT.paragraphsKn : ABOUT_CONTENT.paragraphsEn).map((para, idx) => (
              <p
                key={idx}
                className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                {para}
              </p>
            ))}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700/80 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-700/80 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 space-y-1">
              <h3 className="text-[11px] font-bold tracking-wide uppercase text-indigo-600 dark:text-indigo-400">
                {isKn ? ABOUT_CONTENT.visionLabelKn : ABOUT_CONTENT.visionLabelEn}
              </h3>
              <p className="text-xs sm:text-[13px] font-medium text-slate-900 dark:text-slate-100 leading-snug">
                {isKn ? ABOUT_CONTENT.visionKn : ABOUT_CONTENT.visionEn}
              </p>
            </div>

            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 space-y-1">
              <h3 className="text-[11px] font-bold tracking-wide uppercase text-indigo-600 dark:text-indigo-400">
                {isKn ? ABOUT_CONTENT.missionLabelKn : ABOUT_CONTENT.missionLabelEn}
              </h3>
              <p className="text-xs sm:text-[13px] font-medium text-slate-900 dark:text-slate-100 leading-snug">
                {isKn ? ABOUT_CONTENT.missionKn : ABOUT_CONTENT.missionEn}
              </p>
            </div>
          </div>
        </section>
      )}

      {isFaqSectionOpen && (
        <section
          id="unnati-faq-panel"
          aria-labelledby="unnati-faq-heading"
          className="text-left mt-2.5 mb-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden"
        >
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 dark:border-slate-700/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
            <div className="min-w-0">
              <h2
                id="unnati-faq-heading"
                className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                {isKn ? 'FAQ (ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು)' : 'FAQ'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isKn
                  ? 'ವಂತಿಗೆ, ಜ್ಞಾಪನೆಗಳು, ಸಾಲಗಳು, ವಿಳಂಬ ಶುಲ್ಕ ಮತ್ತು ಸದಸ್ಯತ್ವ ನಿಯಮಗಳ ಸರಳ ಉತ್ತರಗಳು.'
                  : 'Quick answers on subscriptions, reminders, loans, late fees, and membership rules.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="tablist"
                aria-label={isKn ? 'ಪ್ರಶ್ನೋತ್ತರ ವಿಭಾಗಗಳು' : 'FAQ categories'}
                className="flex flex-wrap items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-700"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = selectedCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(tab.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isKn ? tab.labelKn : tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={toggleAllVisible}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {allOpen
                  ? isKn
                    ? 'ಎಲ್ಲಾ ಮುಚ್ಚಿ'
                    : 'Collapse all'
                  : isKn
                    ? 'ಎಲ್ಲಾ ತೆರೆಯಿರಿ'
                    : 'Expand all'}
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-700/80">
            {filteredItems.map((item, idx) => {
              const isOpen = Boolean(openIds[item.id]);
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;
              const numberLabel = `${String(idx + 1).padStart(2, '0')}.`;

              return (
                <div key={item.id}>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full px-3.5 py-2 sm:px-5 sm:py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                  >
                    <div className="min-w-0 flex items-baseline gap-2.5">
                      <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-400 dark:text-slate-400 shrink-0">
                        {numberLabel}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          {isKn ? item.questionKn : item.question}
                        </span>
                        <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 block">
                          {isKn ? item.categoryLabelKn : item.categoryLabel}
                        </span>
                      </div>
                    </div>

                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 dark:text-slate-300 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="px-3.5 pb-2.5 pt-0.5 sm:px-5 sm:pb-3 pl-9 sm:pl-11 text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl"
                    >
                      {isKn ? item.answerKn : item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
