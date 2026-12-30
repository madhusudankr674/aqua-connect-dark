import type { ComplaintStatus } from '../types/complaint';

export const COMPLAINT_STATUS_ORDER: ComplaintStatus[] = [
  'Submitted',
  'Acknowledged',
  'In Progress',
  'Referred for Laboratory Testing',
  'Resolved',
  'Closed',
];

export const ALLOWED_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  Submitted: ['Acknowledged', 'In Progress', 'Referred for Laboratory Testing'],
  Acknowledged: ['In Progress', 'Referred for Laboratory Testing', 'Resolved'],
  'In Progress': ['Referred for Laboratory Testing', 'Resolved'],
  'Referred for Laboratory Testing': ['In Progress', 'Resolved'],
  Resolved: ['Closed'],
  Closed: [],
};

export function canTransitionStatus(
  current: ComplaintStatus,
  next: ComplaintStatus,
  isAdmin = false
): boolean {
  if (current === next) return true;
  if (current === 'Closed' && !isAdmin) return false;
  return ALLOWED_TRANSITIONS[current].includes(next);
}

export function getAllowedNextStatuses(
  current: ComplaintStatus,
  isAdmin = false
): ComplaintStatus[] {
  if (current === 'Closed' && isAdmin) {
    return ['Closed'];
  }
  return [current, ...ALLOWED_TRANSITIONS[current]];
}

export interface StatusStyleMeta {
  textColor: string;
  bgColor: string;
  borderColor: string;
  pinBg: string;
  pinBorder: string;
}

export function getStatusStyle(status: ComplaintStatus): StatusStyleMeta {
  switch (status) {
    case 'Submitted':
      return {
        textColor: 'text-sky-300',
        bgColor: 'bg-sky-950/70',
        borderColor: 'border-sky-800',
        pinBg: '#0284c7',
        pinBorder: '#075985',
      };
    case 'Acknowledged':
      return {
        textColor: 'text-indigo-300',
        bgColor: 'bg-indigo-950/70',
        borderColor: 'border-indigo-800',
        pinBg: '#4f46e5',
        pinBorder: '#312e81',
      };
    case 'In Progress':
      return {
        textColor: 'text-amber-300',
        bgColor: 'bg-amber-950/70',
        borderColor: 'border-amber-800',
        pinBg: '#d97706',
        pinBorder: '#92400e',
      };
    case 'Referred for Laboratory Testing':
      return {
        textColor: 'text-rose-300',
        bgColor: 'bg-rose-950/70',
        borderColor: 'border-rose-800',
        pinBg: '#e11d48',
        pinBorder: '#881337',
      };
    case 'Resolved':
      return {
        textColor: 'text-emerald-300',
        bgColor: 'bg-emerald-950/70',
        borderColor: 'border-emerald-800',
        pinBg: '#16a34a',
        pinBorder: '#14532d',
      };
    case 'Closed':
      return {
        textColor: 'text-zinc-300',
        bgColor: 'bg-zinc-900',
        borderColor: 'border-zinc-700',
        pinBg: '#475569',
        pinBorder: '#1e293b',
      };
  }
}
