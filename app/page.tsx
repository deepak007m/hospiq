'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Route, Users, BarChart3, Clock, AlertCircle } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-ivory text-brand-charcoal overflow-x-hidden pt-20">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-brand-ivory/80 backdrop-blur-md border-b border-brand-champagne/30 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/">
              <span className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#5C1A1A' }}>HOSPIQ</span>
            </Link>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-brand-charcoal">
            <a href="#solutions" className="hover:text-brand-burgundy transition-colors">Solutions</a>
            <a href="#features" className="hover:text-brand-burgundy transition-colors">Features</a>
            <a href="#analytics" className="hover:text-brand-burgundy transition-colors">Analytics</a>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="/login" className="hover:text-brand-burgundy transition-colors">Sign In</Link>
            <Link href="/signup" className="px-5 py-2.5 bg-brand-burgundy text-white rounded-full hover:bg-brand-burgundy/90 transition-all shadow-md">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-24 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <span className="inline-block py-1.5 px-4 mb-6 rounded-full border border-brand-champagne bg-brand-burgundy/5 text-brand-burgundy text-sm font-semibold tracking-wide">
            Intelligent Guest Service Orchestration
          </span>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-[1.1]" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
            Every Guest Request.<br />
            <span className="text-brand-burgundy italic">One Intelligent Operation.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            HOSPIQ helps premium hotels coordinate guest requests, staff operations, and service delivery from one centralized, intelligent platform.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/signup" className="group px-8 py-4 bg-brand-burgundy text-white rounded-full font-medium hover:bg-brand-burgundy/90 transition-all shadow-lg hover:shadow-xl flex items-center gap-2">
              Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/login" className="px-8 py-4 bg-white text-brand-burgundy rounded-full font-medium border border-brand-champagne hover:bg-brand-ivory transition-all shadow-sm">
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Dashboard Preview Abstract */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mt-20 relative mx-auto max-w-5xl"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-brand-ivory z-10 bottom-0 h-1/2 mt-auto" />
          <div className="bg-white rounded-t-3xl border border-brand-champagne shadow-2xl overflow-hidden p-2">
            <div className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden relative">
              {/* Header */}
              <div className="h-12 border-b border-gray-200 bg-white flex items-center px-6 gap-4">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="h-6 w-48 bg-gray-100 rounded-md ml-4" />
              </div>
              {/* Body layout */}
              <div className="flex h-96">
                <div className="w-64 border-r border-gray-200 bg-white p-4 hidden md:block">
                  <div className="h-8 w-full bg-gray-100 rounded-md mb-2" />
                  <div className="h-8 w-full bg-gray-100 rounded-md mb-2" />
                  <div className="h-8 w-3/4 bg-gray-100 rounded-md" />
                </div>
                <div className="flex-1 p-6 bg-[#FAF8F5]">
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="h-24 bg-white rounded-xl border border-gray-200 shadow-sm" />
                    <div className="h-24 bg-white rounded-xl border border-gray-200 shadow-sm" />
                    <div className="h-24 bg-white rounded-xl border border-gray-200 shadow-sm" />
                  </div>
                  <div className="h-48 bg-white rounded-xl border border-gray-200 shadow-sm" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Problem -> Solution Section */}
      <section id="solutions" className="py-24 bg-white border-y border-brand-champagne/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 font-playfair text-[#2C2C2C]">
              Hotel operations shouldn't depend on scattered messages and phone calls.
            </h2>
            <p className="text-gray-600 text-lg">
              We transform chaotic guest requests into a streamlined, trackable workflow that guarantees SLA compliance and unparalleled guest satisfaction.
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-4xl mx-auto text-sm font-semibold text-brand-burgundy">
            {['Guest Request', 'Intelligent Routing', 'Staff Assignment', 'SLA Tracking', 'Completion'].map((step, i) => (
              <div key={step} className="flex items-center gap-4 md:gap-0 md:flex-col text-center group">
                <div className="w-12 h-12 rounded-full bg-brand-burgundy/5 border border-brand-burgundy/20 flex items-center justify-center mb-3 group-hover:bg-brand-burgundy group-hover:text-white transition-colors shadow-sm">
                  0{i + 1}
                </div>
                <span>{step}</span>
                {i < 4 && <ArrowRight className="hidden md:block w-4 h-4 text-brand-champagne mt-4 absolute right-[-20px] top-4 opacity-50" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-brand-ivory">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-playfair text-[#2C2C2C]">Premium Suite Features</h2>
            <p className="text-gray-600 max-w-2xl">Everything your team needs to deliver luxury service efficiently.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Route />}
              title="Intelligent Routing"
              desc="Automatically categorize and route requests to Housekeeping, Maintenance, or Room Service without human intervention."
            />
            <FeatureCard
              icon={<AlertCircle />}
              title="Priority Detection"
              desc="Identify and escalate critical incidents immediately through semantic understanding of guest messages."
            />
            <FeatureCard
              icon={<Users />}
              title="Smart Staff Assignment"
              desc="Distribute workload evenly by factoring in real-time staff availability, shifts, and current task burdens."
            />
            <FeatureCard
              icon={<Clock />}
              title="SLA Monitoring"
              desc="Track every request against strict Service Level Agreements. Trigger automated alerts before a breach occurs."
            />
            <FeatureCard
              icon={<CheckCircle2 />}
              title="Real-Time Status"
              desc="Complete operational transparency. Management and guests see exactly where a request is in the fulfillment pipeline."
            />
            <FeatureCard
              icon={<BarChart3 />}
              title="Operational Analytics"
              desc="Spot trends, analyze department efficiency, and use AI-driven insights to reposition resources proactively."
            />
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="py-24 bg-white border-y border-brand-champagne/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-playfair text-[#2C2C2C]">One Platform, Three Perspectives</h2>
            <p className="text-gray-600">Tailored experiences strictly organized by authorization.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <div className="p-8 rounded-3xl bg-brand-ivory/50 border border-brand-champagne/50 hover:shadow-xl transition-all">
              <h3 className="text-2xl font-playfair font-bold text-brand-burgundy mb-4">Guests</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Submit requests naturally from a mobile device and track service status in real-time without calling the front desk.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-brand-ivory border border-brand-champagne/50 hover:shadow-xl transition-all relative transform md:-translate-y-4">
              <h3 className="text-2xl font-playfair font-bold text-brand-burgundy mb-4">Staff</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Manage assigned tasks via a streamlined mobile dashboard, updating service progress from acceptance to completion.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-white border border-brand-champagne shadow-xl hover:shadow-2xl transition-all relative transform md:-translate-y-8">
              <h3 className="text-2xl font-playfair font-bold text-brand-burgundy mb-4">Supervisors</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Monitor hotel-wide operations, balance team workloads, monitor SLAs, and ensure pristine service performance globally.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-brand-ivory text-center">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold mb-8 font-playfair text-[#2C2C2C]">Make every service request easier to manage.</h2>
          <Link href="/signup" className="inline-block px-10 py-5 bg-brand-burgundy text-white rounded-full font-medium hover:bg-brand-burgundy/90 transition-all shadow-xl hover:shadow-2xl text-lg">
            Get Started Today
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <span className="text-2xl font-bold font-playfair text-[#5C1A1A]">HOSPIQ</span>
            <p className="text-sm text-gray-500 mt-2">© {new Date().getFullYear()} HOSPIQ Systems. All rights reserved.</p>
          </div>
          <div className="flex gap-6 text-sm font-medium text-gray-600">
            <Link href="/login" className="hover:text-brand-burgundy">Sign In</Link>
            <Link href="/signup" className="hover:text-brand-burgundy">Get Started</Link>
            <a href="#" className="hover:text-brand-burgundy">Privacy Policy</a>
            <a href="#" className="hover:text-brand-burgundy">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-8 rounded-2xl bg-white border border-brand-champagne/40 hover:shadow-lg transition-all group">
      <div className="w-12 h-12 bg-brand-burgundy/5 text-brand-burgundy rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-burgundy group-hover:text-white transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 font-playfair mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed text-sm">{desc}</p>
    </div>
  );
}
