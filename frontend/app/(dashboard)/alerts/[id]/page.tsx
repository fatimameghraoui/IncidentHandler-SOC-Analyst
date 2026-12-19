'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeftIcon, SparkleIcon } from '@/components/icons';
import { Badge, Card, ErrorBox, Mono, PageBody, PageHeader, btnPrimary, btnSecondary } from '@/components/kit';
import { ApiError, api } from '@/lib/api';
import { useCurrentUser } from '@/lib/use-current-user';
import {
  SEVERITY_STYLE,
  alertCode,
  formatDateTime,
  formatTime,
  nice,
  prettyRaw,
  priorityOf,
  severityOf,
  sourceLabel,
  statusStyle,
  type Alert,
} from '@/lib/alerts';

const REAL = 'Real attack';
const FALSE = 'False alarm';

function Field({ label, children, mono = false }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-[3px]">
      <div className="text-xs text-zinc-400">{label}</div>
      <div className={mono ? 'font-mono text-xs' : 'text-[13px]'}>{children}</div>
    </div>
  );
}

function looksReal(verdict: string) {
  const v = verdict.toLowerCase();
  return v.includes('real') || v.includes('true') || v.includes('malicious') || v.includes('attack');
}

export default function AlertDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [alert, setAlert] = useState<Alert | null>(null);
  const [related, setRelated] = useState<Alert[]>([]);
  const [error, setError] = useState('');
  const { user } = useCurrentUser();
  const canEdit = user?.role === 'ADMIN' || user?.role === 'ANALYST';

  // AI panel state: 'open' = Accept / Change buttons, 'changing' = form, 'done' = saved
  const [mode, setMode] = useState<'open' | 'changing' | 'done'>('open');
  const [myVerdict, setMyVerdict] = useState(REAL);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    api<Alert>(`/alerts/${id}`)
      .then((a) => {
        setAlert(a);
        if (a.analystVerdict) setMode('done');
        // Related alerts = same source IP or same host
        api<Alert[]>('/alerts')
          .then((all) =>
            setRelated(
              all
                .filter((x) => x.id !== a.id && ((a.srcIp && x.srcIp === a.srcIp) || (a.host && x.host === a.host)))
                .slice(0, 5),
            ),
          )
          .catch(() => setRelated([]));
      })
      .catch((e: ApiError) => setError(e.status === 404 ? 'Alert not found.' : e.message));
  }, [id]);

  // Saves the analyst decision. Needs PATCH /alerts/:id in the backend (see SETUP.md).
  async function saveVerdict(verdict: string, note?: string) {
    if (!alert) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await api<Alert>(`/alerts/${alert.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ analystVerdict: verdict, status: 'TRIAGED', reason: note }),
      });
      setAlert({ ...alert, ...updated, analystVerdict: verdict, status: updated.status ?? 'TRIAGED' });
      setMode('done');
    } catch (e) {
      const err = e as ApiError;
      setSaveError(
        err.status === 404
          ? 'The backend has no PATCH /alerts/:id yet, so the verdict was not saved. See SETUP.md.'
          : err.message,
      );
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <>
        <PageHeader title="Alert detail" />
        <PageBody>
          <Link href="/alerts" className="inline-flex items-center gap-1.5 self-start text-[13px] text-zinc-400 hover:text-zinc-50">
            <ChevronLeftIcon size={15} /> Back to alerts
          </Link>
          <ErrorBox>{error}</ErrorBox>
        </PageBody>
      </>
    );
  }

  if (!alert) {
    return (
      <>
        <PageHeader title="Alert detail" />
        <PageBody>
          <div className="text-sm text-zinc-400">Loading…</div>
        </PageBody>
      </>
    );
  }

  const sev = severityOf(alert.level);
  const score = priorityOf(alert);

  return (
    <>
      <PageHeader title="Alert detail" subtitle="Look at the evidence, then accept or change the AI suggestion" />
      <PageBody>
        <Link href="/alerts" className="inline-flex items-center gap-1.5 self-start text-[13px] text-zinc-400 hover:text-zinc-50">
          <ChevronLeftIcon size={15} /> Back to alerts
        </Link>

        <div className="flex flex-wrap items-start gap-4">
          <div className="flex flex-[1_1_420px] flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Mono className="text-zinc-400">{alertCode(alert.id)}</Mono>
              <Badge className={SEVERITY_STYLE[sev]}>{sev}</Badge>
              <Badge className={statusStyle(alert.status)}>{nice(alert.status)}</Badge>
              {score !== null && <span className="text-xs text-zinc-400">Priority {score}</span>}
            </div>
            <h2 className="text-[22px] font-semibold tracking-tight">{alert.rule}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/incidents" className={btnPrimary}>
              {alert.incidentId ? 'Open incident' : 'Add to incident'}
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-4">
          {/* Left column */}
          <div className="flex min-w-0 flex-[3_1_480px] flex-col gap-4">
            <Card className="flex flex-col gap-3.5 p-[18px]">
              <h2 className="text-[15px] font-semibold">Details</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Field label="Source">
                  {sourceLabel(alert.source)} {alert.source === 'SURICATA' ? '(network IDS)' : '(host agent)'}
                </Field>
                <Field label="Rule level">{alert.level} / 15</Field>
                <Field label="Time">{formatDateTime(alert.createdAt)}</Field>
                <Field label="Host">{alert.host ?? '—'}</Field>
                <Field label="Source IP" mono>{alert.srcIp ?? '—'}</Field>
                <Field label="Destination IP" mono>{alert.dstIp ?? '—'}</Field>
                <Field label="Incident">{alert.incidentId ? `INC-${alert.incidentId}` : 'Not in an incident'}</Field>
                <Field label="Analyst verdict">{alert.analystVerdict ?? 'Not decided yet'}</Field>
                <Field label="Seen before">
                  {related.length === 0 ? 'No other alerts from this IP or host' : `${related.length} related alerts`}
                </Field>
              </div>
            </Card>

            <Card className="flex flex-col gap-3 p-[18px]">
              <h2 className="text-[15px] font-semibold">Raw event</h2>
              <pre className="overflow-x-auto rounded-lg border border-[#1f1f23] bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-300">
                {prettyRaw(alert.raw)}
              </pre>
            </Card>

            <Card className="flex flex-col px-[18px] pb-2 pt-[18px]">
              <h2 className="mb-2 text-[15px] font-semibold">Related alerts</h2>
              {related.length === 0 && (
                <div className="border-t border-[#1f1f23] py-2.5 text-[13px] text-zinc-500">No related alerts.</div>
              )}
              {related.map((r) => {
                const rs = severityOf(r.level);
                return (
                  <Link
                    key={r.id}
                    href={`/alerts/${r.id}`}
                    className="flex items-center gap-2.5 border-t border-[#1f1f23] py-2.5 text-[13px] hover:text-white"
                  >
                    <Mono className="text-zinc-400">{alertCode(r.id)}</Mono>
                    <Badge className={SEVERITY_STYLE[rs]}>{rs}</Badge>
                    <span className="min-w-0 flex-1 truncate">{r.rule}</span>
                    <span className="text-zinc-400">{formatTime(r.createdAt)}</span>
                  </Link>
                );
              })}
            </Card>
          </div>

          {/* Right column: AI panel */}
          <div className="min-w-0 flex-[2_1_360px]">
            <section
              aria-label="AI triage suggestion"
              className="flex flex-col gap-4 rounded-xl border border-zinc-700 bg-[#0f0f12] p-[18px]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1f1f23]">
                  <SparkleIcon size={15} />
                </span>
                <h2 className="text-[15px] font-semibold">AI triage suggestion</h2>
                <span className="ml-auto rounded-full border border-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
                  Optional · needs review
                </span>
              </div>

              {alert.aiVerdict ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className={`rounded-[10px] border p-3 ${
                        looksReal(alert.aiVerdict)
                          ? 'border-red-500/35 bg-red-500/10'
                          : 'border-green-500/35 bg-green-500/10'
                      }`}
                    >
                      <div className={`text-xs ${looksReal(alert.aiVerdict) ? 'text-red-300' : 'text-green-300'}`}>
                        Verdict
                      </div>
                      <div className="mt-0.5 text-lg font-semibold">{alert.aiVerdict}</div>
                      {score !== null && <div className="mt-0.5 text-xs text-zinc-300">Score {score} / 100</div>}
                    </div>
                    <div className="rounded-[10px] border border-zinc-800 p-3">
                      <div className="text-xs text-zinc-400">Rule severity</div>
                      <div className="mt-1.5">
                        <Badge className={SEVERITY_STYLE[sev]}>{sev}</Badge>
                      </div>
                      <div className="mt-1.5 text-xs text-zinc-400">From level {alert.level}</div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 text-[13px] font-semibold">Why</div>
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-zinc-300">
                      {alert.aiExplain ?? 'No explanation saved.'}
                    </p>
                  </div>
                </>
              ) : (
                <div className="rounded-[10px] border border-dashed border-zinc-800 p-3 text-[13px] text-zinc-400">
                  The AI has not checked this alert yet. When the AI add-on runs, it fills aiVerdict, aiScore and
                  aiExplain. You can still give your own verdict.
                </div>
              )}

              {canEdit && mode === 'open' && (
                <div className="flex gap-2 border-t border-zinc-800 pt-3.5">
                  {alert.aiVerdict && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveVerdict(alert.aiVerdict as string)}
                      className={`${btnPrimary} h-10 flex-1`}
                    >
                      Accept
                    </button>
                  )}
                  <button type="button" onClick={() => setMode('changing')} className={`${btnSecondary} h-10 flex-1`}>
                    {alert.aiVerdict ? 'Change' : 'Give my verdict'}
                  </button>
                </div>
              )}

              {canEdit && mode === 'changing' && (
                <div className="flex flex-col gap-2.5 border-t border-zinc-800 pt-3.5">
                  <div className="text-[13px] font-medium">Your verdict</div>
                  <div className="flex gap-2">
                    {[REAL, FALSE].map((v) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={myVerdict === v}
                        onClick={() => setMyVerdict(v)}
                        className={`h-9 flex-1 rounded-lg border text-[13px] ${
                          myVerdict === v
                            ? 'border-zinc-50 bg-zinc-50 font-medium text-zinc-950'
                            : 'border-zinc-800 bg-[#0f0f12] text-zinc-300'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  <label htmlFor="why" className="text-[13px] font-medium">Reason</label>
                  <textarea
                    id="why"
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. This is our own vulnerability scanner"
                    className="resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-[13px] text-zinc-50"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveVerdict(myVerdict, reason)}
                      className={`${btnPrimary} h-10 flex-1`}
                    >
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setMode('open')} className={`${btnSecondary} h-10 flex-1`}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {mode === 'done' && (
                <div className="flex items-center gap-2.5 border-t border-zinc-800 pt-3.5 text-[13px]">
                  <span className="h-2 w-2 flex-none rounded-full bg-green-500" />
                  <span className="flex-1">Analyst verdict saved: {alert.analystVerdict}</span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setMode('changing')}
                      className="min-h-8 text-[13px] text-zinc-400 underline hover:text-zinc-50"
                    >
                      Change
                    </button>
                  )}
                </div>
              )}

              {!canEdit && <div className="text-xs text-zinc-400">Viewers can read but not change the verdict.</div>}
              {saveError && <ErrorBox>{saveError}</ErrorBox>}

              <div className="text-[11px] text-zinc-400">
                Model: local LLM via FastAPI add-on · the analyst always makes the final decision
              </div>
            </section>
          </div>
        </div>
      </PageBody>
    </>
  );
}
