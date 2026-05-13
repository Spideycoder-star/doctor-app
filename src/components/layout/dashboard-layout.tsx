import { Sidebar } from './sidebar';

export default function DashboardLayout({ children, user, role }: { children: React.ReactNode; user: any; role: string }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar profile={user} role={role} />
      <div className="lg:ml-64 min-h-screen">
        <main className="p-4 md:p-6 lg:p-8 pb-20 lg:pb-8">{children}</main>
      </div>
    </div>
  );
}