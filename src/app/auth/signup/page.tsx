"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "", confirmPassword: "" });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return setError("Passwords don't match");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");
      toast({ title: "Account Created!", description: "Check your email to verify your account" });
      setTimeout(() => router.push("/auth/login"), 1000);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <h2 className="text-2xl font-heading font-bold text-center mb-2">Create Account</h2>
        <p className="text-center text-slate-500 text-sm mb-6">Join MediBook today</p>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

        {/* Role Selector */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setRole("patient")}
            className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all ${
              role === "patient" ? "bg-brand-600 text-white border-brand-600" : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            🧑 Patient
          </button>
          <button
            onClick={() => setRole("doctor")}
            className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all ${
              role === "doctor" ? "bg-brand-600 text-white border-brand-600" : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            👨‍⚕️ Doctor
          </button>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <Input label="Full Name" placeholder="John Doe" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required />
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          <Input label="Phone" type="tel" placeholder="+1 234 567 8900" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          <Input label="Confirm Password" type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required />
          <Button type="submit" className="w-full" loading={loading}>{loading ? "Creating..." : "Create Account"}</Button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-4">
          Already have an account? <Link href="/auth/login" className="text-brand-600 font-medium">Sign In</Link>
        </p>
      </Card>
    </div>
  );
}