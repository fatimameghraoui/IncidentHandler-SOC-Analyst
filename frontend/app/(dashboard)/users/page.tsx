'use client';
// SAMPLE DATA PAGE: the backend has no /users endpoints yet.
// Changes here are only in the browser and are lost when you reload.
import { useState } from 'react';
import { Badge, Card, ErrorBox, PageBody, PageHeader, SampleNote, btnPrimary, btnSecondary, td, th, tr } from '@/components/kit';
import type { Role } from '@/lib/api';
import { useCurrentUser } from '@/lib/use-current-user';

type Row = { name: string; email: string; role: Role; active: boolean; lastLogin: string };

const SAMPLE_USERS: Row[] = [
  { name: 'Nadia R.', email: 'nadia.r@soc.example.com', role: 'ADMIN', active: true, lastLogin: 'Today 09:12' },
  { name: 'Sara K.', email: 'sara.k@soc.example.com', role: 'ANALYST', active: true, lastLogin: 'Today 22:30' },
  { name: 'Omar B.', email: 'omar.b@soc.example.com', role: 'ANALYST', active: true, lastLogin: 'Today 22:18' },
  { name: 'Lina M.', email: 'lina.m@soc.example.com', role: 'ANALYST', active: true, lastLogin: 'Today 21:40' },
  { name: 'Youssef T.', email: 'youssef.t@soc.example.com', role: 'VIEWER', active: true, lastLogin: 'Yesterday' },
  { name: 'Intern account', email: 'intern@soc.example.com', role: 'VIEWER', active: false, lastLogin: '3 weeks ago' },
];

const ROLES: { role: Role; text: string }[] = [
  { role: 'ADMIN', text: 'Everything, plus manage users and settings' },
  { role: 'ANALYST', text: 'Triage alerts, create and work on incidents' },
  { role: 'VIEWER', text: 'Read only: dashboards, alerts and incidents' },
];

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function UsersPage() {
  const { user } = useCurrentUser();
  const isAdmin = user ? user.role === 'ADMIN' : null;
  const [users, setUsers] = useState(SAMPLE_USERS);

  function update(email: string, change: Partial<Row>) {
    setUsers((list) => list.map((u) => (u.email === email ? { ...u, ...change } : u)));
  }

  const disabled = users.filter((u) => !u.active).length;

  return (
    <>
      <PageHeader title="Users and roles" subtitle="Who can sign in and what they can do" />
      <PageBody>
        {isAdmin === false && <ErrorBox>Only Admins can see this page.</ErrorBox>}
        {isAdmin && (
          <>
            <SampleNote>
              Sample data. To make this page real, add these backend endpoints (Admin only): GET /users,
              PATCH /users/:id (role, active). New users can already be made with POST /auth/register.
            </SampleNote>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[13px] text-zinc-400">
                Only Admins can see this page. {users.length} users, {disabled} disabled.
              </div>
              <button type="button" className={btnPrimary} disabled title="Needs a backend endpoint">
                Invite user
              </button>
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
              {ROLES.map((r) => (
                <Card key={r.role} className="flex flex-col gap-1 p-4">
                  <div className="text-sm font-semibold">{r.role.charAt(0) + r.role.slice(1).toLowerCase()}</div>
                  <div className="text-[13px] text-zinc-400">{r.text}</div>
                </Card>
              ))}
            </div>

            <Card className="overflow-x-auto px-1.5 py-1.5">
              <table className="w-full min-w-[760px] text-[13px]">
                <thead>
                  <tr>
                    <th scope="col" className={th}>Name</th>
                    <th scope="col" className={th}>Email</th>
                    <th scope="col" className={th}>Role</th>
                    <th scope="col" className={th}>Status</th>
                    <th scope="col" className={th}>Last login</th>
                    <th scope="col" className={th}><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.email} className={tr}>
                      <th scope="row" className={`${td} text-left font-medium`}>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-semibold">
                            {initials(u.name)}
                          </span>
                          {u.name}
                        </div>
                      </th>
                      <td className={`${td} text-zinc-400`}>{u.email}</td>
                      <td className={td}>
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          onChange={(e) => update(u.email, { role: e.target.value as Role })}
                          className="h-8 rounded-lg border border-zinc-800 bg-[#0f0f12] px-2 text-[13px] text-zinc-50"
                        >
                          <option value="ADMIN">Admin</option>
                          <option value="ANALYST">Analyst</option>
                          <option value="VIEWER">Viewer</option>
                        </select>
                      </td>
                      <td className={td}>
                        <Badge className={u.active ? 'bg-green-500/15 text-green-300' : 'bg-zinc-500/20 text-zinc-300'}>
                          {u.active ? 'Active' : 'Disabled'}
                        </Badge>
                      </td>
                      <td className={`${td} text-zinc-400`}>{u.lastLogin}</td>
                      <td className={`${td} text-right`}>
                        <button
                          type="button"
                          onClick={() => update(u.email, { active: !u.active })}
                          className={`${btnSecondary} h-8`}
                        >
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </>
        )}
      </PageBody>
    </>
  );
}
