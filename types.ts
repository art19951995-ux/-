
export type Position = 'Classic' | 'Two-Handed' | 'Backup' | 'Stroker' | 'Cranker';

export interface ScoreEntry {
  date: string;
  value: number;
}

export type CouponActionType = 'PURCHASE' | 'USE';

export interface CouponTransaction {
  id: string;
  date: string;
  type: CouponActionType;
  amount: number;
  userName?: string; // Who used it
  note?: string; // Reason or location
}

export interface Member {
  id: string;
  name: string;
  style: Position;
  averageScore: number;
  scores: ScoreEntry[];
  duesPaidMonths: string[]; // Format: "2024-05"
  // Added properties to fix FinanceManager errors
  couponsRemaining: number;
  couponHistory: { date: string; count: number }[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
}

export type ViewType = 'dashboard' | 'members' | 'scores' | 'dues' | 'coupons' | 'announcements';
