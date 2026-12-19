'use client';
// Small building blocks used on every page, so all pages look the same.
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { SearchIcon } from './icons';

export const btnPrimary =
  'inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-zinc-50 bg-zinc-50 px-3.5 text-[13px] font-medium text-zinc-950 hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50';

export const btnSecondary =
  'inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-[#0f0f12] px-3.5 text-[13px] font-medium text-zinc-50 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50';

export const selectClass =
  'h-8 rounded-lg border border-zinc-800 bg-[#0f0f12] px-2 text-[13px] text-zinc-50';

// Table styles (same as the mockup's ".t" table)
export const th = 'whitespace-nowrap border-b border-zinc-800 px-3 py-2.5 text-left font-medium text-zinc-400';
export const td = 'border-b border-[#1f1f23] px-3 py-2.5 align-middle';
export const tr = 'hover:bg-[#131316] [&:last-child>td]:border-b-0 [&:last-child>th]:border-b-0';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-zinc-800 bg-[#0f0f12] ${className}`}>{children}</section>;
}

export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

export function Mono({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono text-xs ${className}`}>{children}</span>;
}

// Yellow box that says "this part uses sample data".
export function SampleNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-yellow-500/40 bg-yellow-500/5 px-3 py-2 text-xs text-yellow-200">
      {children}
    </div>
  );
}

export function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{children}</div>
  );
}

type HeaderProps = {
  title: string;
  subtitle?: string;
  // If you give search + onSearch, the search box filters on this page.
  // If not, pressing Enter opens the Alerts page with the search text.
  search?: string;
  onSearch?: (value: string) => void;
};

export function PageHeader({ title, subtitle, search, onSearch }: HeaderProps) {
  const router = useRouter();
  const [text, setText] = useState('');
  const controlled = onSearch !== undefined;

  return (
    <header className="flex flex-wrap items-center gap-4 border-b border-zinc-800 px-7 py-[18px]">
      <div className="flex-[1_1_240px]">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <div className="mt-0.5 text-[13px] text-zinc-400">{subtitle}</div>}
      </div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!controlled) router.push(`/alerts?q=${encodeURIComponent(text)}`);
        }}
        className="flex h-9 flex-[0_1_280px] items-center gap-2 rounded-lg border border-zinc-800 bg-[#0b0b0d] px-3 text-zinc-400"
      >
        <SearchIcon size={15} />
        <input
          aria-label="Search"
          placeholder="Search alerts, IPs, hosts…"
          value={controlled ? search ?? '' : text}
          onChange={(e) => (controlled ? onSearch(e.target.value) : setText(e.target.value))}
          className="w-full bg-transparent text-[13px] text-zinc-50 outline-none placeholder:text-zinc-500"
        />
      </form>
      <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 px-2.5 py-1.5 text-xs text-green-300">
        <span className="h-[7px] w-[7px] rounded-full bg-green-500" />
        Wazuh + Suricata
      </div>
    </header>
  );
}

// The page body under the header.
export function PageBody({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-[1400px] flex-col gap-5 px-7 py-6">{children}</div>;
}
