'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Card, ErrorBox, Mono, PageBody, PageHeader, SampleNote, td, th, tr } from '@/components/kit';
import { api } from '@/lib/api';
import { SEVERITIES, SEVERITY_BAR, SEVERITY_STYLE, nice, severityOf, statusStyle, type Alert } from '@/lib/alerts';

// SAMPLE DATA: replace when the backend has GET /incidents and GET /activity
const SAMPLE_INCIDENTS = [
  { id: 'INC-207', title: 'Log4j exploit attempt on web-01', severity: 'Critical' as const, status: 'INVESTIGATING', assignee: 'Sara K.' },
  { id: 'INC-206', title: 'SSH brute force on bastion-01', severity: 'High' as const, status: 'INVESTIGATING', assignee: 'Omar B.' },
  { id: 'INC-205', title: 'Ransomware behaviour on fs-01', severity: 'Critical' as const, status: 'CONTAINED', assignee: 'Lina M.' },
  { id: 'INC-204', title: 'Cobalt Strike beacon from ws-087', severity: 'High' as const, status: 'NEW', assignee: 'Unassigned' },
];
const SAMPLE_ACTIVITY = [
  { who: 'Sara K.', what: 'changed INC-207 to Investigating', when: '4 min ago' },
  { who: 'AI triage', what: 'marked ALR-1042 as real attack (87%)', when: '5 min ago' },
  { who: 'Omar B.', what: 'added a note on INC-206', when: '12 min ago' },
  { who: 'Lina M.', what: 'contained INC-205 (fs-01 isolated)', when: '38 min ago' },
];

const HOUR = 60 * 60 * 1000;

export default function OverviewPage() {
  // "now" is saved when the alerts arrive, so the numbers stay the same on every render
  const [data, setData] = useState<{ alerts: Alert[]; now: number }>({ alerts: [], now: 0 });
  const [error, setError] = useState('');
  const { alerts, now } = data;

  useEffect(() => {
    api<Alert[]>('/alerts')
      .then((list) => setData({ alerts: list, now: Date.now() }))
      .catch((e: Error) => setError(e.message));
  }, []);

  const today = now
    ? new Date(now).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  // All numbers below are calculated from the real alerts
  const stats = useMemo(() => {
    const open = alerts.filter((a) => a.status !== 'CLOSED');
    const last24 = alerts.filter((a) => now - new Date(a.createdAt).getTime() < 24 * HOUR);

    const bySeverity = SEVERITIES.map((sev) => ({
      sev,
      count: open.filter((a) => severityOf(a.level) === sev).length,
    }));

    // 24 bars, one per hour, the last bar is the current hour
    const hours = Array.from({ length: 24 }, (_, i) => {
      const start = new Date(now - (23 - i) * HOUR);
      start.setMinutes(0, 0, 0);
      return { label: `${String(start.getHours()).padStart(2, '0')}:00`, start: start.getTime(), count: 0 };
    });
    for (const a of last24) {
      const t = new Date(a.createdAt).getTime();
      for (let i = hours.length - 1; i >= 0; i--) {
        if (t >= hours[i].start) {
          hours[i].count++;
          break;
        }
      }
    }
    const max = Math.max(...hours.map((h) => h.count), 0);
    const peak = hours.find((h) => h.count === max);

    const wazuh = alerts.filter((a) => a.source === 'WAZUH').length;
    const wazuhPct = alerts.length ? Math.round((wazuh / alerts.length) * 100) : 0;

    return {
      open: open.length,
      newToday: last24.length,
      critical: bySeverity[0].count,
      criticalNew: open.filter((a) => severityOf(a.level) === 'Critical' && a.status === 'NEW').length,
      bySeverity,
      hours,
      max,
      peak,
      wazuhPct,
    };
  }, [alerts, now]);

  const kpis = [
    { label: 'Open alerts', value: stats.open, note: `+${stats.newToday} in the last 24 hours`, noteClass: 'text-red-300' },
    { label: 'Critical alerts', value: stats.critical, note: `${stats.criticalNew} still new`, noteClass: 'text-orange-300' },
    { label: 'Open incidents', value: 6, note: 'Sample data', noteClass: 'text-yellow-200' },
    { label: 'Mean time to respond', value: '2h 14m', note: 'Sample data', noteClass: 'text-yellow-200' },
  ];

  return (
    <>
      <PageHeader title="Overview" subtitle={today ? `${today} · last 24 hours` : 'Last 24 hours'} />
      <PageBody>
        {error && <ErrorBox>{error}</ErrorBox>}

        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          {kpis.map((k) => (
            <Card key={k.label} className="flex flex-col gap-1.5 p-[18px]">
              <div className="text-[13px] text-zinc-400">{k.label}</div>
              <div className="text-3xl font-semibold tracking-tight">{k.value}</div>
              <div className={`text-xs ${k.noteClass}`}>{k.note}</div>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <Card className="flex min-w-0 flex-[2_1_460px] flex-col gap-3.5 p-[18px]">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold">Alerts in the last 24 hours</h2>
              <div className="text-xs text-zinc-400">
                {stats.newToday} alerts
                {stats.peak && stats.max > 0 ? ` · peak ${stats.max} at ${stats.peak.label} (orange = busiest hours)` : ''}
              </div>
            </div>
            <div
              role="img"
              aria-label={`Bar chart of alerts per hour. Peak ${stats.max} alerts.`}
              className="flex h-[200px] items-end gap-1 border-b border-zinc-800"
            >
              {stats.hours.map((h) => (
                <div
                  key={h.start}
                  title={`${h.label} · ${h.count} alerts`}
                  className={`flex-1 rounded-t-[3px] ${
                    stats.max > 0 && h.count >= stats.max * 0.85 ? 'bg-orange-500' : 'bg-zinc-600'
                  }`}
                  style={{ height: stats.max ? `${Math.max((h.count / stats.max) * 100, h.count ? 4 : 1)}%` : '1%' }}
                />
              ))}
            </div>
            <div className="flex justify-between text-[11px] text-zinc-400">
              {[0, 6, 12, 18, 23].map((i) => (
                <span key={i}>{stats.hours[i].label}</span>
              ))}
            </div>
          </Card>

          <Card className="flex flex-[1_1_280px] flex-col gap-3.5 p-[18px]">
            <h2 className="text-[15px] font-semibold">Open alerts by severity</h2>
            {stats.bySeverity.map(({ sev, count }) => (
              <div key={sev} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[13px]">
                  <span>{sev}</span>
                  <span className="text-zinc-400">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-[#1f1f23]">
                  <div
                    className={`h-2 rounded-full ${SEVERITY_BAR[sev]}`}
                    style={{ width: stats.open ? `${(count / stats.open) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
            <div className="flex flex-col gap-2.5 border-t border-zinc-800 pt-3">
              <div className="text-[13px] font-semibold">By source</div>
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-[#1f1f23]">
                <div className="bg-zinc-400" style={{ width: `${stats.wazuhPct}%` }} />
                <div className="bg-zinc-600" style={{ width: `${alerts.length ? 100 - stats.wazuhPct : 0}%` }} />
              </div>
              <div className="flex justify-between text-xs text-zinc-400">
                <span>Wazuh (host) {stats.wazuhPct}%</span>
                <span>Suricata (network) {alerts.length ? 100 - stats.wazuhPct : 0}%</span>
              </div>
            </div>
          </Card>
        </div>

        <SampleNote>
          Recent incidents and Activity log use sample data. They become real when the backend has
          GET /incidents and GET /activity.
        </SampleNote>

        <div className="flex flex-wrap gap-4">
          <Card className="flex min-w-0 flex-[2_1_460px] flex-col">
            <div className="flex items-center justify-between px-[18px] pb-1.5 pt-4">
              <h2 className="text-[15px] font-semibold">Recent incidents</h2>
              <Link href="/incidents" className="text-[13px] text-zinc-400 hover:text-zinc-50">View all</Link>
            </div>
            <div className="overflow-x-auto px-1.5 pb-2">
              <table className="w-full text-[13px]">
                <thead>
                  <tr>
                    <th scope="col" className={`${th} w-[12%]`}>ID</th>
                    <th scope="col" className={`${th} w-[42%]`}>Title</th>
                    <th scope="col" className={`${th} w-[14%]`}>Severity</th>
                    <th scope="col" className={`${th} w-[16%]`}>Status</th>
                    <th scope="col" className={`${th} w-[16%]`}>Assigned</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_INCIDENTS.map((inc) => (
                    <tr key={inc.id} className={tr}>
                      <td className={td}>
                        <Link href="/incidents"><Mono className="text-zinc-400">{inc.id}</Mono></Link>
                      </td>
                      <td className={td}>
                        <Link href="/incidents" className="text-zinc-200 hover:text-white">{inc.title}</Link>
                      </td>
                      <td className={td}><Badge className={SEVERITY_STYLE[inc.severity]}>{inc.severity}</Badge></td>
                      <td className={td}><Badge className={statusStyle(inc.status)}>{nice(inc.status)}</Badge></td>
                      <td className={`${td} text-zinc-400`}>{inc.assignee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="flex flex-[1_1_280px] flex-col gap-3.5 p-[18px]">
            <h2 className="text-[15px] font-semibold">Activity log</h2>
            <ul className="flex flex-col gap-3.5">
              {SAMPLE_ACTIVITY.map((item, i) => (
                <li key={i} className="flex gap-2.5 text-[13px]">
                  <span className="mt-[5px] h-2 w-2 flex-none rounded-full bg-zinc-600" />
                  <div>
                    <span className="font-medium">{item.who}</span> <span className="text-zinc-300">{item.what}</span>
                    <div className="mt-0.5 text-xs text-zinc-400">{item.when}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </PageBody>
    </>
  );
}
