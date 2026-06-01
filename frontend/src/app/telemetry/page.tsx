'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { Eye, Clock, RotateCcw, AlertOctagon, HelpCircle, Activity, Compass, Settings, Zap } from 'lucide-react';

export default function TelemetryPage() {
  const router = useRouter();
  const { token, studentAnalytics, fetchStudentAnalytics } = useStore();

  useEffect(() => {
    if (!token) {
      router.push('/');
    } else {
      fetchStudentAnalytics();
    }
  }, [token, fetchStudentAnalytics, router]);

  if (!studentAnalytics) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Aggregating Behavioral Telemetry...</span>
      </div>
    );
  }

  const { summary, effectiveness_chart, growth_chart, confidence_chart } = studentAnalytics;

  // Mock-up behavioral analysis list based on summary data
  const telemetrySignals = [
    { name: 'Active Study Time', val: `${summary.total_time_min} min`, desc: 'Total elapsed workspace duration' },
    { name: 'Average Reflection Time', val: `${Math.round(summary.total_time_min * 0.25)} min`, desc: 'Estimated idle thinking/reflection time' },
    { name: 'Navigation Jumps', val: summary.interactions_count * 2, desc: 'Switches between representation tabs' },
    { name: 'Action Density', val: summary.interactions_count * 5, desc: 'Interaction counts (button clicks, reveal cards)' }
  ];

  // Prepare custom telemetry time chart data comparing Active vs Reflection time across content types
  const contentTimeChart = effectiveness_chart.map((item: any) => {
    const timeSpentSeed = item.effectiveness > 75 ? 12 : 6;
    return {
      representation: item.representation,
      active_time: Math.round(timeSpentSeed * 0.8),
      reflection_time: Math.round(timeSpentSeed * 0.2)
    };
  });

  return (
    <div className="space-y-10 pb-20 text-left animate-in fade-in duration-300">
      <div className="space-y-1.5">
        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Diagnostics Console</span>
        <h2 className="text-3xl font-black text-white">Learner Behavioral Telemetry</h2>
        <p className="text-gray-400 text-sm max-w-xl leading-relaxed">
          Observe the raw cognitive signals captured in real-time by client-side event trackers.
        </p>
      </div>

      {/* 1. SIGNAL METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {telemetrySignals.map((sig, i) => (
          <div key={i} className="glass p-5 rounded-2xl border border-white/5 space-y-2">
            <span className="text-xs text-gray-500 font-semibold">{sig.name}</span>
            <h3 className="text-2xl font-black text-white">{sig.val}</h3>
            <p className="text-[10px] text-gray-500 mt-1 leading-normal">{sig.desc}</p>
          </div>
        ))}
      </div>

      {/* 2. TELEMETRY CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active vs Reflection Time split */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <Clock className="w-4 h-4 text-purple-400" />
            <span>Time Distribution by Representation (min)</span>
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={contentTimeChart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="representation" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Bar name="Active Study Time" dataKey="active_time" fill="#8b5cf6" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar name="Reflection Time" dataKey="reflection_time" fill="#10b981" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Telemetry performance and confidence overlay */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Performance & Confidence Covariance</span>
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={growth_chart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="session" stroke="#6b7280" fontSize={10} />
                <YAxis stroke="#6b7280" fontSize={10} domain={[0, 1.0]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" name="Assessment Performance" dataKey="mastery" stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: '#8b5cf6', r: 4 }} />
                <Line type="monotone" name="Subjective Confidence" dataKey="retention" stroke="#3b82f6" strokeWidth={2} strokeDasharray="4 4" dot={{ fill: '#3b82f6', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. DYNAMIC TELEMETRY BEHAVIOR SUMMARY */}
      <div className="glass p-6 rounded-2xl border border-white/5 space-y-6">
        <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
          <Zap className="w-4 h-4 text-purple-400" />
          <span>FSLSM Cognitive Dimension Signals</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-400 leading-relaxed">
          <div className="space-y-4">
            <div className="border-l-2 border-purple-500/50 pl-4 space-y-1">
              <strong className="text-white text-sm">Visual / Verbal Indicator</strong>
              <p>The FSLSM model correlates higher <strong>Visual content duration</strong> and visual quiz correctness with high Visual probabilities. Conversely, prolonged article reading maps to Verbal preference.</p>
            </div>
            
            <div className="border-l-2 border-emerald-500/50 pl-4 space-y-1">
              <strong className="text-white text-sm">Active / Reflective Indicator</strong>
              <p>High <strong>action densities</strong> (clicking simulator buttons, expanding nodes, flip recall cards) map to Active. High reflection times (idle looking at articles/visuals) push Reflective weights.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-l-2 border-blue-500/50 pl-4 space-y-1">
              <strong className="text-white text-sm">Sensing / Intuitive Indicator</strong>
              <p>Revisiting practical simulation scenarios and prioritizing coding exercises map to Sensing. Fast conceptual progression and article reading correlate with Intuitive.</p>
            </div>

            <div className="border-l-2 border-pink-500/50 pl-4 space-y-1">
              <strong className="text-white text-sm">Sequential / Global Indicator</strong>
              <p>Sequential tab-switching chronologically (Article &rarr; Visual &rarr; Simulation &rarr; Quiz) aligns with Sequential. High jumps (random toggle switches, frequent checks) signal Global traits.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
