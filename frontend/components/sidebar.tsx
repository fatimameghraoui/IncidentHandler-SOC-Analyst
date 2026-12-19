'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout, type User } from '@/lib/api';
import { nice } from '@/lib/alerts';
import { BellIcon, DashboardIcon, LogOutIcon, ShieldIcon, UsersIcon } from './icons';

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function Sidebar({ user, newAlerts }: { user: User; newAlerts: number | null }) {
  const pathname = usePathname();

  const links = [
    { href: '/overview', label: 'Overview', icon: DashboardIcon },
    { href: '/alerts', label: 'Alerts', icon: BellIcon, count: newAlerts },
    { href: '/incidents', label: 'Incidents', icon: ShieldIcon },
    // Only admins see the Users page
    ...(user.role === 'ADMIN' ? [{ href: '/users', label: 'Users', icon: UsersIcon, tag: 'Admin' }] : []),
  ];

  return (
    <aside className="flex flex-col gap-6 border-b border-zinc-800 bg-[#0b0b0d] px-3.5 py-5 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center gap-2.5 px-2">
        <div className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-zinc-50 text-zinc-950">
          <ShieldIcon size={16} />
        </div>
        <div className="text-[15px] font-semibold">IncidentHandler</div>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        <div className="px-3 pb-1.5 text-[11px] uppercase tracking-wider text-zinc-400">Workspace</div>
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + '/');
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-[9px] text-sm ${
                active ? 'bg-[#1f1f23] font-medium text-zinc-50' : 'text-zinc-400 hover:bg-[#131316] hover:text-zinc-50'
              }`}
            >
              <Icon />
              <span>{link.label}</span>
              {'count' in link && link.count ? (
                <span className="ml-auto rounded-full bg-red-500/20 px-[7px] py-px text-[11px] text-red-300">
                  {link.count}
                </span>
              ) : null}
              {'tag' in link && link.tag ? <span className="ml-auto text-[11px] text-zinc-400">{link.tag}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 rounded-[10px] border border-zinc-800 p-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold">
          {initials(user.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium">{user.name}</div>
          <div className="text-xs text-zinc-400">{nice(user.role)}</div>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Sign out"
          className="flex rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50"
        >
          <LogOutIcon />
        </button>
      </div>
    </aside>
  );
}
