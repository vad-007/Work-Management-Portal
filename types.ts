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

export interface User {
  id: string;
  name: string;
  role: string;
  isOnline: boolean;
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