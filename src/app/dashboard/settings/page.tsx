"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Save, Bell, Lock, Shield, Moon, Sun } from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setSaved(true); setTimeout(() => setSaved(false), 2000); }, 1000);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-heading font-bold text-slate-900 mb-2">Settings</h1>
      <p className="text-slate-500 text-sm mb-8">Manage your preferences and account</p>

      <div className="space-y-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Bell className="h-5 w-5 text-brand-500" /> Notifications
          </h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-medium text-slate-800">Email Notifications</p>
                <p className="text-sm text-slate-500">Receive booking confirmations and reminders</p>
              </div>
              <input
                type="checkbox"
                checked={notifications}
                onChange={e => setNotifications(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-medium text-slate-800">Marketing Emails</p>
                <p className="text-sm text-slate-500">Tips, promotions, and health news</p>
              </div>
              <input
                type="checkbox"
                checked={marketing}
                onChange={e => setMarketing(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Moon className="h-5 w-5 text-brand-500" /> Appearance
          </h3>
          <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 cursor-pointer">
            <div>
              <p className="font-medium text-slate-800">Dark Mode</p>
              <p className="text-sm text-slate-500">Use dark theme across the app</p>
            </div>
            <input
              type="checkbox"
              checked={darkMode}
              onChange={e => setDarkMode(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Lock className="h-5 w-5 text-brand-500" /> Security
          </h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start" onClick={() => {}}>
              <Lock className="h-4 w-4 mr-2" /> Change Password
            </Button>
            <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700 hover:border-red-200">
              <Shield className="h-4 w-4 mr-2" /> Deactivate Account
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Button onClick={handleSave} disabled={loading} className="w-full sm:w-auto">
          <Save className="h-4 w-4 mr-2" />
          {loading ? "Saving..." : saved ? "✓ Saved!" : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}