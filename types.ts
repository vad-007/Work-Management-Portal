export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  REPORTING = 'REPORTING',
  CASE_ENQUIRY = 'CASE_ENQUIRY',
  ATTENDANCE = 'ATTENDANCE'
}

export enum CaseStatus {
  AVAILABLE = 'Available',
  WIP = 'Work in Progress',
  COMPLETED = 'Completed',
  BLOCKED = 'Blocked'
}

export enum UserStatus {
  REGULAR = 'Regular',
  LUNCH = 'Lunch',
  MEETING = 'Meeting',
  TRAINING = 'Training',
  COMFORT_BREAK = 'Comfort Break'
}

export const STATUS_CONFIG: Record<UserStatus, { color: string; label: string; type: 'Available' | 'Unavailable'; barColor: string }> = {
  [UserStatus.REGULAR]: { color: 'text-blue-600', label: 'Regular', type: 'Available', barColor: 'bg-gradient-to-r from-blue-500 via-indigo-500 to-indigo-600' },
  [UserStatus.LUNCH]: { color: 'text-amber-600', label: 'Lunch', type: 'Unavailable', barColor: 'bg-amber-400' },
  [UserStatus.MEETING]: { color: 'text-purple-600', label: 'Meeting', type: 'Unavailable', barColor: 'bg-purple-500' },
  [UserStatus.TRAINING]: { color: 'text-pink-600', label: 'Training', type: 'Unavailable', barColor: 'bg-pink-500' },
  [UserStatus.COMFORT_BREAK]: { color: 'text-teal-600', label: 'Comfort Break', type: 'Unavailable', barColor: 'bg-teal-500' }
};

export interface User {
  id: string;
  name: string;
  role: string;
  isOnline: boolean;
  status: UserStatus;
}

export interface ProductionMetric {
  date: string;
  hoursWorked: number;
  accountsProcessed: number;
  effectiveness: number; // Accounts per hour
  adherence: number; // Percentage
}

export interface CaseData {
  id: string;
  status: CaseStatus;
  type: string;
  assignedTo?: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface AttendancePlan {
  date: string;
  plannedHours: number;
  actualHours: number;
}

export interface ReportItem {
  caseId: string;
  clientName: string;
  type: string;
  status: string;
  receivedDate: string;
  aging: number;
}