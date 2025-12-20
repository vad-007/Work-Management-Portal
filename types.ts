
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

export enum ActionCategory {
  GENERAL = 'General Note',
  MAIL_TO_CUSTOMER = 'Mail to Customer',
  QUERY_TO_INDUSTRY = 'Query to Industry',
  METER_READ_REQ = 'Meter Read Request',
  BILLING_ALIGNMENT = 'Billing Realignment',
  INDUSTRY_VAL = 'Industry Charge Validation',
  TECH_DISCREPANCY = 'Technical Discrepancy',
  FINANCIAL_ADJUSTMENT = 'Financial Adjustment'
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

export interface CaseAction {
  id: string;
  timestamp: string;
  user: string;
  note: string;
  statusAtTime: CaseStatus;
  category: ActionCategory;
  financialSnapshot?: {
    industryKwh?: number;
    industryAmount?: number;
    billingKwh?: number;
    billingAmount?: number;
    originalBillingKwh?: number;
    originalBillingAmount?: number;
  };
}

export interface CaseData {
  id: string;
  status: CaseStatus;
  type: string;
  assignedTo?: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  history: CaseAction[];
  utilityType?: 'Electricity' | 'Gas';
  imbalanceAmount?: string;
  
  // Industry Side
  industryKwh?: number;
  industryAmount?: number;
  
  // Billing Side (New / Corrected)
  billingKwh?: number;
  billingAmount?: number;
  billedInvoiceRef?: string;
  
  // Billing Side (Original / Reversed)
  originalBillingKwh?: number;
  originalBillingAmount?: number;
  reversedInvoiceRef?: string;
}

export interface ProductionMetric {
  date: string;
  hoursWorked: number;
  accountsProcessed: number;
  effectiveness: number;
  adherence: number;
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
