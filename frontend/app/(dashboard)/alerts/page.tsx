'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Badge, Card, ErrorBox, Mono, PageBody, PageHeader, btnPrimary, selectClass, td, th, tr } from '@/components/kit';
import { api } from '@/lib/api';
import {
  SEVERITIES,
  SEVERITY_STYLE,
  alertCode,
  formatTime,
  nice,
  priorityBar,
  priorityOf,
  severityOf,
  sourceLabel,
  statusStyle,
  type Alert,
  type Severity,
} from '@/lib/alerts';

export default function AlertsPage() {
  // Suspense is needed because we read ?q= from the URL
  return (
    <Suspense>
      <AlertsView />
    </Suspense>
  );
}

function AlertsView() {
  const searchParams = useSearchParams();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState(searchParams.get('q') ?? ''); // text from /alerts?q=...
  const [severity, setSeverity] = useState<'All' | Severity>('All');
  const [source, setSource] = useState('All');
  const [host, setHost] = useState('All');
  const [status, setStatus] = useState('All');
  const [selected, setSelected] = useState<Array<Alert['id']>>([]);

  useEffect(() => {
    api<Alert[]>('/alerts')
      .then(setAlerts)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const hosts = useMemo(
    () => Array.from(new Set(alerts.map((a) => a.host).filter((h): h is string => !!h))).sort(),
    [alerts],
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts
      .filter((a) => severity === 'All' || severityOf(a.level) === severity)
      .filter((a) => source === 'All' || a.source === source)
      .filter((a) => host === 'All' || a.host === host)
      .filter((a) => status === 'All' || a.status === status)
      .filter(
        (a) =>
          !q ||
          [a.rule, a.host, a.srcIp, a.dstIp, alertCode(a.id)].some((v) => v?.toLowerCase().includes(q)),
      )
      // Riskiest first (AI priority, then level), then newest first
      .sort(
        (a, b) =>
          (priorityOf(b) ?? -1) - (priorityOf(a) ?? -1) ||
          b.level - a.level ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [alerts, search, severity, source, host, status]);

  function toggle(id: Alert['id']) {
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }
  const allSelected = rows.length > 0 && rows.every((a) => selected.includes(a.id));

  return (
    <>
      <PageHeader
        title="Alerts"
        subtitle="Wazuh and Suricata alerts, newest and riskiest first"
        search={search}
        onSearch={setSearch}
      />
      <PageBody>
        {error && <ErrorBox>{error}</ErrorBox>}

        <Card className="flex flex-wrap items-center gap-3 px-4 py-3.5">
          <span className="text-[13px] text-zinc-400">Severity</span>
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...SEVERITIES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeverity(s)}
                aria-pressed={severity === s}
                className={`h-8 rounded-lg border px-3 text-[13px] ${
                  severity === s
                    ? 'border-zinc-50 bg-zinc-50 font-medium text-zinc-950'
                    : 'border-zinc-800 bg-[#0f0f12] text-zinc-300 hover:bg-zinc-900'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <span className="hidden h-6 w-px bg-zinc-800 sm:block" />
          <label className="flex items-center gap-2 text-[13px] text-zinc-400">
            Source
            <select value={source} onChange={(e) => setSource(e.target.value)} className={selectClass}>
              <option value="All">All sources</option>
              <option value="WAZUH">Wazuh</option>
              <option value="SURICATA">Suricata</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-[13px] text-zinc-400">
            Host
            <select value={host} onChange={(e) => setHost(e.target.value)} className={selectClass}>
              <option value="All">All hosts</option>
              {hosts.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-[13px] text-zinc-400">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="All">Any status</option>
              <option value="NEW">New</option>
              <option value="TRIAGED">Triaged</option>
              <option value="CLOSED">Closed</option>
            </select>
          </label>
          <div className="ml-auto flex gap-2">
            {/* Grouping needs POST /incidents in the backend. For now it opens the Incidents page. */}
            <Link href="/incidents" className={btnPrimary}>
              Group into incident{selected.length ? ` (${selected.length})` : ''}
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col">
          <div className="flex justify-between px-[18px] pb-1 pt-3.5 text-[13px] text-zinc-400">
            <span>{loading ? 'Loading…' : `${rows.length} of ${alerts.length} shown`}</span>
            <span>Sorted by priority score</span>
          </div>
          <div className="overflow-x-auto px-1.5 pb-1.5">
            <table className="w-full min-w-[900px] text-[13px]">
              <thead>
                <tr>
                  <th scope="col" className={`${th} w-[3%]`}>
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={allSelected}
                      onChange={() => setSelected(allSelected ? [] : rows.map((a) => a.id))}
                    />
                  </th>
                  <th scope="col" className={`${th} w-[9%]`}>ID</th>
                  <th scope="col" className={`${th} w-[9%]`}>Severity</th>
                  <th scope="col" className={`${th} w-[31%]`}>Alert</th>
                  <th scope="col" className={`${th} w-[9%]`}>Source</th>
                  <th scope="col" className={`${th} w-[13%]`}>Host / source IP</th>
                  <th scope="col" className={`${th} w-[7%]`}>Time</th>
                  <th scope="col" className={`${th} w-[10%]`}>Status</th>
                  <th scope="col" className={`${th} w-[9%]`}>Priority</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => {
                  const sev = severityOf(a.level);
                  const score = priorityOf(a);
                  return (
                    <tr key={a.id} className={tr}>
                      <td className={td}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${alertCode(a.id)}`}
                          checked={selected.includes(a.id)}
                          onChange={() => toggle(a.id)}
                        />
                      </td>
                      <td className={td}>
                        <Link href={`/alerts/${a.id}`}><Mono className="text-zinc-400">{alertCode(a.id)}</Mono></Link>
                      </td>
                      <td className={td}><Badge className={SEVERITY_STYLE[sev]}>{sev}</Badge></td>
                      <td className={td}>
                        <Link href={`/alerts/${a.id}`} className="font-medium text-zinc-200 hover:text-white">{a.rule}</Link>
                      </td>
                      <td className={`${td} text-zinc-300`}>{sourceLabel(a.source)}</td>
                      <td className={td}>
                        <div>{a.host ?? '—'}</div>
                        <Mono className="text-[11px] text-zinc-400">{a.srcIp ?? '—'}</Mono>
                      </td>
                      <td className={`${td} text-zinc-400`}>{formatTime(a.createdAt)}</td>
                      <td className={td}><Badge className={statusStyle(a.status)}>{nice(a.status)}</Badge></td>
                      <td className={td}>
                        {score === null ? (
                          <span className="text-zinc-500" title="AI has not checked this alert yet">—</span>
                        ) : (
                          <div className="flex min-w-[60px] flex-col gap-1">
                            <span className="font-semibold">{score}</span>
                            <div className="rounded-full bg-[#1f1f23]">
                              <div className={`h-1 rounded-full ${priorityBar(score)}`} style={{ width: `${score}%` }} />
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-6 text-center text-zinc-500">
                      {alerts.length === 0 ? 'No alerts yet' : 'No alerts match these filters'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </PageBody>
    </>
  );
}
