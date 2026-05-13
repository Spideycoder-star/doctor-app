"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { Users, Search, Shield, Ban, CheckCircle, XCircle, Mail } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/admin/users")
      .then(r => r.json())
      .then(data => { setUsers(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggle = async (id: string, current: boolean) => {
    await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !current }),
    });
    setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !current } : u));
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">Manage Users</h2>
          <p className="text-slate-500 text-sm mt-1">View and manage all patients and doctors</p>
        </div>
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search users..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-brand-500/20 focus:border-brand-500 outline-none w-64" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(user => (
            <Card key={user.id} className="p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
              <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-700 flex-shrink-0">
                {(user.full_name || "U")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900">{user.full_name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge variant={user.role === "admin" ? "default" : user.role === "doctor" ? "info" : "secondary"}>
                  {user.role}
                </Badge>
                <Badge variant={user.is_active ? "success" : "destructive"}>
                  {user.is_active ? "Active" : "Inactive"}
                </Badge>
                <Button
                  variant="ghost" size="sm"
                  onClick={() => handleToggle(user.id, user.is_active)}
                  title={user.is_active ? "Deactivate" : "Activate"}
                >
                  {user.is_active ? <Ban className="h-4 w-4 text-red-500" /> : <CheckCircle className="h-4 w-4 text-green-500" />}
                </Button>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && (
            <Card className="p-8 text-center"><Users className="h-12 w-12 text-slate-300 mx-auto mb-2" /><p className="text-slate-500">No users found</p></Card>
          )}
        </div>
      )}
    </div>
  );
}