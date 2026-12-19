// Alert type (same fields as the Prisma Alert model) and small display helpers.

export type Alert = {
  id: number | string;
  source: 'WAZUH' | 'SURICATA' | string;
  rule: string;
  level: number;
  host: string | null;
  srcIp: string | null;
  dstIp: string | null;
  raw: unknown;
  status: 'NEW' | 'TRIAGED' | 'CLOSED' | string;
  aiScore: number | null;
  aiVerdict: string | null;
  aiExplain: string | null;
  analystVerdict: string | null;
  incidentId: number | string | null;
  createdAt: string;
};

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export const SEVERITIES: Severity[] = ['Critical', 'High', 'Medium', 'Low'];

// Wazuh rule levels go from 0 to 15. Suricata levels should be saved on the same scale.
export function severityOf(level: number): Severity {
  if (level >= 12) return 'Critical';
  if (level >= 8) return 'High';
  if (level >= 5) return 'Medium';
  return 'Low';
}

export const SEVERITY_STYLE: Record<Severity, string> = {
  Critical: 'bg-red-500/15 text-red-300',
  High: 'bg-orange-500/15 text-orange-300',
  Medium: 'bg-yellow-500/15 text-yellow-300',
  Low: 'bg-blue-500/15 text-blue-300',
};

export const SEVERITY_BAR: Record<Severity, string> = {
  Critical: 'bg-red-500',
  High: 'bg-orange-500',
  Medium: 'bg-yellow-500',
  Low: 'bg-blue-500',
};

// Works for alert status (NEW, TRIAGED, CLOSED) and incident status
// (NEW, INVESTIGATING, CONTAINED, CLOSED).
export function statusStyle(status: string): string {
  switch (status) {
    case 'NEW':
      return 'bg-blue-500/15 text-blue-300';
    case 'TRIAGED':
    case 'INVESTIGATING':
      return 'bg-orange-500/15 text-orange-300';
    case 'CONTAINED':
      return 'bg-violet-500/20 text-violet-300';
    default:
      return 'bg-zinc-500/20 text-zinc-300';
  }
}

// "INVESTIGATING" -> "Investigating"
export function nice(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export function sourceLabel(source: string): string {
  if (source === 'WAZUH') return 'Wazuh';
  if (source === 'SURICATA') return 'Suricata';
  return source;
}

export function alertCode(id: number | string): string {
  return `ALR-${id}`;
}

// aiScore can be 0..1 or 0..100. We always show 0..100. null = AI did not check it yet.
export function priorityOf(alert: Alert): number | null {
  if (alert.aiScore === null || alert.aiScore === undefined) return null;
  return Math.round(alert.aiScore <= 1 ? alert.aiScore * 100 : alert.aiScore);
}

export function priorityBar(score: number): string {
  if (score >= 85) return 'bg-red-500';
  if (score >= 60) return 'bg-orange-500';
  return 'bg-zinc-500';
}

export function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

// The raw event can be saved as text or as JSON. Show it nicely in both cases.
export function prettyRaw(raw: unknown): string {
  if (raw === null || raw === undefined || raw === '') return 'No raw event saved.';
  if (typeof raw === 'string') {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  }
  return JSON.stringify(raw, null, 2);
}
