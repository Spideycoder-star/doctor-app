"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Mail, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error } = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }).then(r => r.json());
      if (error) throw new Error(error);
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Failed to send reset email");
    }
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center">
          <Mail className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-heading font-bold mb-2">Check Your Email</h2>
          <p className="text-slate-500">We've sent a password reset link to {email}</p>
          <Button variant="outline" className="mt-6" onClick={() => router.push("/auth/login")}>Back to Login</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <button onClick={() => router.push("/auth/login")} className="flex items-center gap-2 text-slate-500 hover:text-brand-600 mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Login
        </button>
        <h2 className="text-2xl font-heading font-bold text-center mb-2">Reset Password</h2>
        <p className="text-center text-slate-500 text-sm mb-6">Enter your email and we'll send you a reset link</p>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
          <Button type="submit" className="w-full" loading={loading}>{loading ? "Sending..." : "Send Reset Link"}</Button>
        </form>
      </Card>
    </div>
  );
}