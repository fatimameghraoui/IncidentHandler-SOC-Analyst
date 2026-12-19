'use client';
// SAMPLE DATA PAGE: the backend has no /incidents endpoints yet.
// Everything here works in the browser only and is lost when you reload.
import Link from 'next/link';
import { useState } from 'react';
import { ChevronLeftIcon } from '@/components/icons';
import { Badge, Card, Mono, PageBody, PageHeader, SampleNote, btnPrimary, td, th, tr } from '@/components/kit';
import { useCurrentUser } from '@/lib/use-current-user';
import { SEVERITY_STYLE, nice, type Severity } from '@/lib/alerts';

const STATUSES = ['NEW', 'INVESTIGATING', 'CONTAINED', 'CLOSED'] as const;
type Status = (typeof STATUSES)[number];

const STATUS_ON: Record<Status, string> = {
  NEW: 'border-blue-300 bg-blue-500/15 text-blue-300',
  INVESTIGATING: 'border-orange-300 bg-orange-500/15 text-orange-300',
  CONTAINED: 'border-violet-300 bg-violet-500/20 text-violet-300',
  CLOSED: 'border-zinc-300 bg-zinc-500/20 text-zinc-300',
};

const LINKED_ALERTS: { id: string; sev: Severity; title: string; source: string; time: string }[] = [
  { id: 'ALR-1042', sev: 'Critical', title: 'ET EXPLOIT Apache Log4j RCE attempt', source: 'Suricata', time: '22:31' },
  { id: 'ALR-1039', sev: 'Medium', title: 'ET SCAN Nmap SYN scan', source: 'Suricata', time: '22:02' },
  { id: 'ALR-1033', sev: 'Medium', title: 'SQL injection attempt in nginx log', source: 'Wazuh', time: '20:21' },
];

type Note = { who: string; when: string; text: string };
type Event = { who: string; what: string; when: string };

export default function IncidentPage() {
  const me = useCurrentUser().user?.name ?? 'You';
  const [status, setStatus] = useState<Status>('INVESTIGATING');
  const [severity, setSeverity] = useState<Severity>('Critical');
  const [assignee, setAssignee] = useState('Sara K.');
  const [draft, setDraft] = useState('');
  const [notes, setNotes] = useState<Note[]>([
    {
      who: 'Sara K.',
      when: '22:41',
      text: 'Payload tried LDAP callback to 185.220.101.34:1389. No outbound LDAP seen in firewall logs yet. Checking Log4j version on web-01.',
    },
    { who: 'Sara K.', when: '22:35', text: 'Same IP did an Nmap scan at 22:02 and SQLi at 20:21. Grouping all three.' },
  ]);
  const [timeline, setTimeline] = useState<Event[]>([
    { who: 'Sara K.', what: 'added a note', when: '22:41' },
    { who: 'Sara K.', what: 'changed status to Investigating', when: '22:38' },
    { who: 'AI triage', what: 'suggested Real attack (accepted by Sara K.)', when: '22:36' },
    { who: 'Sara K.', what: 'took ownership of the incident', when: '22:35' },
    { who: 'Sara K.', what: 'created the incident from 3 alerts', when: '22:34' },
  ]);

  function log(what: string) {
    setTimeline((list) => [{ who: me, what, when: 'just now' }, ...list]);
  }

  function changeStatus(s: Status) {
    if (s === status) return;
    setStatus(s);
    log(`changed status to ${nice(s)}`);
  }

  function addNote() {
    const text = draft.trim();
    if (!text) return;
    setNotes((list) => [{ who: me, when: 'just now', text }, ...list]);
    setDraft('');
    log('added a note');
  }

  const selectClass = 'h-[34px] rounded-lg border border-zinc-800 bg-[#0f0f12] px-2 text-[13px] text-zinc-50';

  return (
    <>
      <PageHeader title="Incident" subtitle="Group related alerts, track the work, write notes" />
      <PageBody>
        <Link href="/overview" className="inline-flex items-center gap-1.5 self-start text-[13px] text-zinc-400 hover:text-zinc-50">
          <ChevronLeftIcon size={15} /> Back to overview
        </Link>

        <SampleNote>
          Sample data. To make this page real, add these backend endpoints: GET /incidents, GET /incidents/:id,
          PATCH /incidents/:id, POST /incidents/:id/notes.
        </SampleNote>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Mono className="text-zinc-400">INC-207</Mono>
            <Badge className={SEVERITY_STYLE[severity]}>{severity}</Badge>
            <span className="text-xs text-zinc-400">Opened 22:34 · 3 alerts · host web-01</span>
          </div>
          <h2 className="text-[22px] font-semibold tracking-tight">Log4j exploit attempt on web-01</h2>
        </div>

        <Card className="flex flex-wrap items-end gap-4 p-4">
          <div className="flex flex-[3_1_420px] flex-col gap-2">
            <div className="text-[13px] text-zinc-400">Status (click to change)</div>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={status === s}
                  onClick={() => changeStatus(s)}
                  className={`h-[34px] flex-[1_1_110px] rounded-lg border px-3 text-[13px] ${
                    status === s ? `${STATUS_ON[s]} font-semibold` : 'border-zinc-800 bg-[#0f0f12] text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  {nice(s)}
                </button>
              ))}
            </div>
          </div>
          <label className="flex flex-[1_1_180px] flex-col gap-2 text-[13px] text-zinc-400">
            Assigned analyst
            <select
              value={assignee}
              onChange={(e) => {
                setAssignee(e.target.value);
                log(`assigned the incident to ${e.target.value}`);
              }}
              className={selectClass}
            >
              <option>Sara K.</option>
              <option>Omar B.</option>
              <option>Lina M.</option>
              <option>Unassigned</option>
            </select>
          </label>
          <label className="flex flex-[1_1_140px] flex-col gap-2 text-[13px] text-zinc-400">
            Severity
            <select
              value={severity}
              onChange={(e) => {
                setSeverity(e.target.value as Severity);
                log(`changed severity to ${e.target.value}`);
              }}
              className={selectClass}
            >
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </label>
        </Card>

        <div className="flex flex-wrap items-start gap-4">
          <div className="flex min-w-0 flex-[3_1_480px] flex-col gap-4">
            <Card className="flex flex-col">
              <div className="flex items-center justify-between px-[18px] pb-1.5 pt-4">
                <h2 className="text-[15px] font-semibold">Linked alerts</h2>
                <Link href="/alerts" className="text-[13px] text-zinc-400 hover:text-zinc-50">Add alerts</Link>
              </div>
              <div className="overflow-x-auto px-1.5 pb-2">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr>
                      <th scope="col" className={`${th} w-[14%]`}>ID</th>
                      <th scope="col" className={`${th} w-[14%]`}>Severity</th>
                      <th scope="col" className={`${th} w-[46%]`}>Alert</th>
                      <th scope="col" className={`${th} w-[14%]`}>Source</th>
                      <th scope="col" className={`${th} w-[12%]`}>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LINKED_ALERTS.map((a) => (
                      <tr key={a.id} className={tr}>
                        <td className={td}><Mono className="text-zinc-400">{a.id}</Mono></td>
                        <td className={td}><Badge className={SEVERITY_STYLE[a.sev]}>{a.sev}</Badge></td>
                        <td className={td}>{a.title}</td>
                        <td className={`${td} text-zinc-300`}>{a.source}</td>
                        <td className={`${td} text-zinc-400`}>{a.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="flex flex-col gap-3 p-[18px]">
              <h2 className="text-[15px] font-semibold">Investigation notes</h2>
              <label htmlFor="note" className="sr-only">New note</label>
              <textarea
                id="note"
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write what you found…"
                className="resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-[13px] text-zinc-50"
              />
              <div className="flex justify-end">
                <button type="button" onClick={addNote} className={btnPrimary}>Add note</button>
              </div>
              {notes.map((n, i) => (
                <div key={i} className="flex flex-col gap-1 border-t border-[#1f1f23] pt-3">
                  <div className="text-xs text-zinc-400">
                    <span className="font-medium text-zinc-50">{n.who}</span> · {n.when}
                  </div>
                  <div className="text-[13px] leading-relaxed text-zinc-300">{n.text}</div>
                </div>
              ))}
            </Card>
          </div>

          <Card className="min-w-0 flex-[2_1_300px] p-[18px]">
            <h2 className="mb-3.5 text-[15px] font-semibold">Timeline</h2>
            <ol className="flex flex-col">
              {timeline.map((t, i) => (
                <li key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="mt-[3px] h-2.5 w-2.5 rounded-full border-2 border-zinc-500 bg-zinc-950" />
                    {i < timeline.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-zinc-800" />}
                  </div>
                  <div className="pb-4 text-[13px]">
                    <span className="font-medium">{t.who}</span> <span className="text-zinc-300">{t.what}</span>
                    <div className="mt-0.5 text-xs text-zinc-400">{t.when}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </PageBody>
    </>
  );
}
