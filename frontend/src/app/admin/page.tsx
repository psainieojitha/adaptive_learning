'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, Award, ShieldAlert, Cpu, BarChart2, Star } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const { token, user, adminAnalytics, fetchAdminAnalytics, modelPerformance, fetchModelPerformance } = useStore();

  useEffect(() => {
    if (!token) {
      router.push('/');
    } else {
      fetchAdminAnalytics();
      fetchModelPerformance();
    }
  }, [token, fetchAdminAnalytics, fetchModelPerformance, router]);

  if (!adminAnalytics || !modelPerformance) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Aggregating Cohort Metrics & ML Diagnostics...</span>
      </div>
    );
  }

  const { metrics, representation_success_rate, style_distribution, subject_performance } = adminAnalytics;

  // Map 'style' to 'style_name' and clear 'style' to avoid colliding with React/Recharts style prop
  const mappedStyleDistribution = style_distribution ? style_distribution.map((item: any) => ({
    ...item,
    style_name: item.style,
    style: undefined
  })) : [];

  const cardStats = [
    { title: 'Total Active Learners', value: metrics.total_learners, desc: 'Registered cohort learners', icon: Users, color: 'text-purple-400' },
    { title: 'Cohort Avg Mastery', value: `${metrics.average_mastery}%`, desc: 'BKT average probability', icon: Award, color: 'text-emerald-400' },
    { title: 'Cohort Avg Retention', value: `${metrics.average_retention}%`, desc: 'Spaced repetition forecast', icon: ShieldAlert, color: 'text-yellow-400' },
    { title: 'Optimal Representation', value: metrics.most_effective_content, desc: 'Highest reward multiplier', icon: Star, color: 'text-blue-400' }
  ];

  return (
    <div className="space-y-10 pb-20 text-left animate-in fade-in duration-300">
      <div className="space-y-1.5">
        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Cohort Diagnostics</span>
        <h2 className="text-3xl font-black text-white">Educator Analytics Dashboard</h2>
        <p className="text-gray-400 text-sm max-w-xl leading-relaxed">
          Monitor overall student mastery levels, representation effectiveness, and learning style distributions across the cohort.
        </p>
      </div>

      {/* 1. KEY KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cardStats.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass p-5 rounded-2xl border border-white/5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium">{card.title}</span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white">{card.value}</h3>
                <p className="text-[10px] text-gray-500 mt-1 leading-none">{card.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Representation Success Rates (scores and feedback) */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <BarChart2 className="w-4 h-4 text-purple-400" />
            <span>Success Rate vs Satisfaction Feedback (%)</span>
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={representation_success_rate} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="representation" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={10} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Bar name="Average Quiz Success" dataKey="success_rate" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar name="Average Satisfaction" dataKey="feedback_rate" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* FSLSM Learning style distribution */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>Cohort Learning Style Distributions (%)</span>
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mappedStyleDistribution} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis type="number" stroke="#6b7280" fontSize={10} domain={[0, 100]} />
                <YAxis type="category" dataKey="style_name" stroke="#6b7280" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Bar name="Learner Style Proportion" dataKey="percentage" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. SUBJECT-WISE PERFORMANCE */}
      <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col space-y-4">
        <h3 className="font-bold text-white text-sm">Subject Performance Metrics</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subject_performance} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="subject" stroke="#6b7280" fontSize={9} />
              <YAxis stroke="#6b7280" fontSize={10} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
              <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10 }} />
              <Bar name="Average Mastery" dataKey="mastery" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar name="Average Retention" dataKey="retention" fill="#ec4899" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. MACHINE LEARNING MODEL DIAGNOSTICS */}
      <div className="space-y-6">
        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-purple-400" />
            <span>FSLSM Model Performance & ROC Curves</span>
          </h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Evaluation metrics computed from <strong>student_learning_dataset_improved.csv</strong> across the 4 classification dimensions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(modelPerformance.dimensions || {}).map(([key, dim]: [string, any]) => {
            const report = modelPerformance.classification_reports?.[key] || '';
            const randomGuessData = Array.from({ length: 21 }, (_, i) => ({ fpr: i / 20, tpr: i / 20 }));
            return (
              <div key={key} className="glass p-5 rounded-2xl border border-white/5 flex flex-col space-y-4">
                <div className="flex justify-between items-start border-b border-white/5 pb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">{dim.name}</h4>
                    <span className="text-[10px] text-gray-500 font-mono">Classifier Model</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-white font-extrabold font-mono">{(dim.accuracy * 100).toFixed(1)}% Acc</div>
                    <div className="text-[10px] text-emerald-400 font-mono">AUC: {dim.auc.toFixed(4)}</div>
                  </div>
                </div>

                <div className="h-44 relative">
                  <div className="absolute top-2 right-2 flex space-x-3 text-[9px] font-mono">
                    <span className="flex items-center space-x-1">
                      <span className="w-2 h-0.5" style={{ backgroundColor: dim.color }} />
                      <span className="text-gray-400">Classifier (AUC={dim.auc.toFixed(2)})</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span className="w-2 h-0.5 border-t border-dashed border-gray-600" />
                      <span className="text-gray-400">Random Guess</span>
                    </span>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart margin={{ top: 15, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="fpr" type="number" domain={[0, 1]} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} stroke="#6b7280" fontSize={9} />
                      <YAxis dataKey="tpr" type="number" domain={[0, 1]} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} stroke="#6b7280" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                      <Line data={randomGuessData} type="monotone" dataKey="tpr" stroke="#4b5563" strokeDasharray="3 3" dot={false} activeDot={false} legendType="none" />
                      <Line data={dim.points} type="monotone" dataKey="tpr" stroke={dim.color} strokeWidth={2.5} dot={false} name="True Positive Rate" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5 space-y-1.5">
                  <span className="text-[9px] font-mono text-purple-400 uppercase tracking-wider block font-bold">Classification Report Summary</span>
                  <pre className="text-[10px] text-gray-400 font-mono leading-relaxed whitespace-pre-wrap">
                    {report}
                  </pre>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
