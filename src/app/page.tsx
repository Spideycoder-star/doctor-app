"use client";
import Link from "next/link";
import { Calendar, Clock, MapPin, Users, ArrowRight, Stethoscope, Heart, Shield, Star, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Stethoscope className="h-4 w-4" />
                Now Booking Online
              </div>
              <h1 className="text-4xl md:text-6xl font-heading font-bold text-slate-900 leading-tight mb-6">
                Book Your Doctor <span className="text-brand-600">Appointment</span> in Seconds
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
                Skip the waiting room. Find verified doctors, see real-time availability, and book appointments instantly — all for free.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/auth/signup">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started Free →
                  </Button>
                </Link>
                <Link href="/doctors">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Browse Doctors
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-slate-500">
                <div className="flex items-center gap-1"><Shield className="h-4 w-4 text-green-500" /> Verified Doctors</div>
                <div className="flex items-center gap-1"><Clock className="h-4 w-4 text-blue-500" /> Real-time Slots</div>
                <div className="flex items-center gap-1"><Heart className="h-4 w-4 text-red-500" /> Free to Use</div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
                <div className="bg-brand-50 rounded-xl p-6 mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
                      <Stethoscope className="h-5 w-5 text-brand-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Dr. Sarah Chen</p>
                      <p className="text-sm text-slate-500">Cardiologist</p>
                    </div>
                    <Badge variant="success" className="ml-auto">Available</Badge>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {["09:00", "09:30", "10:00", "10:30", "11:00"].map((t, i) => (
                      <div key={i} className={`p-2 rounded-lg text-center text-xs ${
                        i < 3 ? "bg-white border border-brand-300 text-brand-700" : "bg-amber-50 border border-amber-200 text-amber-600 animate-pulse"
                      }`}>
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-sm">AJ</div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">Alex Johnson</p>
                    <p className="text-sm text-slate-500">Booked Cardiology - Today 2:30 PM</p>
                  </div>
                  <Badge variant="success">Confirmed</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-heading font-bold text-center mb-4">How It Works</h2>
          <p className="text-center text-slate-500 mb-16">Book a doctor appointment in 4 simple steps</p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Users, title: "Create Account", desc: "Sign up as a patient or doctor. Takes less than a minute." },
              { icon: Stethoscope, title: "Find a Doctor", desc: "Browse verified doctors by specialty, location, or rating." },
              { icon: Calendar, title: "Book a Slot", desc: "Pick a date & time. Your slot is locked instantly for 5 minutes." },
              { icon: CheckCircle, title: "Get Confirmed", desc: "Submit your booking and receive an email confirmation." },
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center mx-auto mb-4">
                  <step.icon className="h-8 w-8 text-brand-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-heading font-bold text-center mb-16">Why Choose MediBook?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Clock, title: "Real-Time Availability", desc: "No more calling clinics. See available slots and book instantly online." },
              { icon: Shield, title: "Verified & Trusted", desc: "All doctors are verified with credentials. Your data is encrypted and secure." },
              { icon: Calendar, title: "Smart Reminders", desc: "Get automatic reminders before your appointment. Never miss a visit again." },
            ].map((feat, i) => (
              <div key={i} className="bg-slate-50 rounded-2xl p-8 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center mb-4">
                  <feat.icon className="h-6 w-6 text-brand-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">Ready to Book Your Appointment?</h2>
          <p className="text-brand-100 text-lg mb-8">Join thousands of patients who trust MediBook for their healthcare needs.</p>
          <Link href="/auth/signup">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto">
              Get Started — It's Free
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

function Button({ children, variant = "default", size = "default", className, ...props }: {
  children: React.ReactNode; variant?: "default" | "outline" | "secondary"; size?: "default" | "lg" | "sm"; className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles = {
    default: "bg-brand-600 hover:bg-brand-700 text-white",
    outline: "border border-brand-600 text-brand-600 hover:bg-brand-50",
    secondary: "bg-white text-brand-600 hover:bg-brand-50",
  };
  const sizes = { default: "px-6 py-3", lg: "px-8 py-4 text-lg", sm: "px-4 py-2 text-sm" };
  return <button className={`rounded-lg font-medium transition-colors ${styles[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
}