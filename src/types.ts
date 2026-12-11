export type UserRole = 'admin' | 'user';

export interface UserProfile {
  id?: string;
  uid?: string; // Optional until they log in
  email: string;
  phoneNumber?: string;
  displayName?: string;
  address?: string;
  role: UserRole;
  joinDate: string; // ISO date string
}

export interface Contribution {
  id?: string;
  userId: string;
  userEmail: string;
  month: number; // 1-12
  year: number;
  amount: number;
  status: 'paid' | 'pending';
  paymentMethod?: 'cash' | 'online';
  timestamp: any; // Firestore Timestamp
  isAdvance?: boolean;
  coveredMonths?: Array<{ month: number; year: number; amount: number }>;
  advanceSpanText?: string;
  transactionGroupId?: string;
}

export interface Loan {
  id?: string;
  userId: string;
  userEmail: string;
  userName?: string;
  phoneNumber?: string;
  amount: number;
  details?: string;
  status: 'pending' | 'approved' | 'declined' | 'paid';
  approvedAmount?: number;
  interestRate?: number;
  createdAt: any;
  approvedAt?: any;
  installments?: number;
  declineReason?: string;
  paymentMode?: 'Online' | 'Cash' | 'Cash + Online';
  cashAmount?: number;
  onlineAmount?: number;
}

export interface LoanPayment {
  id?: string;
  loanId: string;
  userId: string;
  month: number;
  year: number;
  amount: number;
  interest: number;
  status: 'paid' | 'pending';
  timestamp: any;
  approvedAt?: any;
  paymentMethod?: 'Cash' | 'Online';
  userEmail?: string;
  paymentMode?: 'Cash' | 'Online';
  isAdvance?: boolean;
  coveredMonths?: Array<{ month: number; year: number; principal: number; interest: number }>;
  coveredDefaultMonths?: Array<{ month: number; year: number; interest: number }>;
  advanceSpanText?: string;
  isExtraPrincipal?: boolean;
  installmentNum?: number;
  note?: string;
}

export interface Notice {
  id?: string;
  title: string;
  content: string;
  createdAt: any;
  authorName: string;
  priority: 'normal' | 'high';
}

export interface AppNotification {
  id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'loan' | 'payment' | 'notice' | 'system';
  read: boolean;
  link?: string;
  createdAt: any;
}