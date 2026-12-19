'use client';
// Shared layout for every page that has the sidebar.
// It also checks that the user is logged in.
import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { api } from '@/lib/api';
import type { Alert } from '@/lib/alerts';
import { useCurrentUser } from '@/lib/use-current-user';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, ready } = useCurrentUser();
  const [newAlerts, setNewAlerts] = useState<number | null>(null);

  // Not logged in? Go to the login page.
  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  // Number on the "Alerts" link in the sidebar = alerts with status NEW
  useEffect(() => {
    if (!user) return;
    api<Alert[]>('/alerts')
      .then((alerts) => setNewAlerts(alerts.filter((a) => a.status === 'NEW').length))
      .catch(() => setNewAlerts(null));
  }, [user]);

  if (!user) return <div className="min-h-screen bg-zinc-950" />;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-50 [color-scheme:dark] md:flex-row">
      <Sidebar user={user} newAlerts={newAlerts} />
      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
