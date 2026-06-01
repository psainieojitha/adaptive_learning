'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, LineChart, Line } from 'recharts';
import { Award, Zap, Clock, BrainCircuit, Activity, Compass, AlertTriangle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { token, user, studentAnalytics, fetchStudentAnalytics } = useStore();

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

  const { summary, radar_data, recent_activity, effectiveness_chart, growth_chart, confidence_chart } = studentAnalytics;

  // Detect if user has initialized their profile (e.g. if everything is exactly 0.5, they likely haven't taken the onboarding quiz)
  const isProfileUncalibrated = radar_data.every((d: any) => d.Active === 0.5 && d.Visual === 0.5);

  const cards = [
    { title: 'Average Mastery', value: `${Math.round(summary.mastery_score * 100)}%`, description: 'BKT mastery probability', icon: Award, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { title: 'Average Retention', value: `${Math.round(summary.retention_score * 100)}%`, description: 'Forgetting curve estimate', icon: BrainCircuit, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { title: 'Learning Efficiency', value: `${Math.round(summary.learning_efficiency)}%`, description: 'Mastery gain per hour', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
    { title: 'Study Session Time', value: `${summary.total_time_min}m`, description: 'Total active telemetry', icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' }
  ];

  return (
    <div className="space-y-10 pb-20 relative">
      {/* 1. UNCALIBRATED OVERLAY WARNING */}
      {isProfileUncalibrated && (
        <div className="glass p-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 flex flex-col md:flex-row items-center justify-between gap-4 text-left glow-indigo">
          <div className="flex items-start space-x-3.5">
            <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white text-sm">Calibration Required</h4>
              <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                You have not completed the FSLSM questionnaire. Calmly complete it to calibrate the multi-armed bandit recommendation engine.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="flex items-center space-x-1.5 px-4.5 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-white font-semibold text-xs transition-all border border-yellow-500/30 shrink-0"
          >
            <span>Calibrate Learning Styles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 2. STATS CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`glass p-5 rounded-2xl border flex flex-col text-left space-y-3 ${c.bg}`}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400 font-medium">{c.title}</span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white">{c.value}</h3>
                <p className="text-[10px] text-gray-500 mt-1 leading-none">{c.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 3. CHARTS SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar learning profile */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col text-left space-y-4 lg:col-span-1">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <BrainCircuit className="w-4 h-4 text-purple-400" />
            <span>Learner Profile (FSLSM)</span>
          </h3>
          <div className="flex-1 flex items-center justify-center min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                { subject: 'Active', val: radar_data[0].Active },
                { subject: 'Visual', val: radar_data[1].Visual },
                { subject: 'Sensing', val: radar_data[2].Sensing },
                { subject: 'Sequential', val: radar_data[3].Sequential },
                { subject: 'Reflective', val: radar_data[0].Reflective },
                { subject: 'Verbal', val: radar_data[1].Verbal },
                { subject: 'Intuitive', val: radar_data[2].Intuitive },
                { subject: 'Global', val: radar_data[3].Global },
              ]}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="subject" stroke="#9ca3af" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 1.0]} stroke="rgba(255,255,255,0.08)" tick={false} />
                <Radar name="Style weight" dataKey="val" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Knowledge growth line */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col text-left space-y-4 lg:col-span-2">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Knowledge Growth Curves</span>
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={growth_chart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMastery" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRetention" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="session" stroke="#6b7280" fontSize={10} label={{ value: 'Study Sessions', position: 'insideBottom', offset: -5, fill: '#6b7280', fontSize: 10 }} />
                <YAxis stroke="#6b7280" fontSize={10} domain={[0, 1.0]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} labelStyle={{ color: '#fff' }} />
                <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Area type="monotone" name="Mastery Score" dataKey="mastery" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorMastery)" />
                <Area type="monotone" name="Retention Probability" dataKey="retention" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRetention)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Representation effectiveness bar */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col text-left space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <Compass className="w-4 h-4 text-blue-400" />
            <span>Representation Effectiveness</span>
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={effectiveness_chart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="representation" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={10} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} labelStyle={{ color: '#fff' }} />
                <Bar name="Average Quiz Performance (%)" dataKey="effectiveness" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confidence Pre vs Post */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col text-left space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
            <Activity className="w-4 h-4 text-pink-400" />
            <span>Self-Reported Confidence Evolution</span>
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={confidence_chart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="session" stroke="#6b7280" fontSize={10} label={{ value: 'Sessions', position: 'insideBottom', offset: -5, fill: '#6b7280', fontSize: 10 }} />
                <YAxis stroke="#6b7280" fontSize={10} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                <Bar name="Pre-Session Confidence (%)" dataKey="pre_confidence" fill="#ec4899" radius={[4, 4, 0, 0]} opacity={0.6} />
                <Bar name="Post-Session Confidence (%)" dataKey="post_confidence" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. RECENT ACTIVITY LIST */}
      <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col text-left space-y-6">
        <h3 className="font-bold text-white text-sm">Recent Learning Telemetry Logs</h3>
        
        {recent_activity && recent_activity.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-gray-500 uppercase tracking-wider text-[10px] font-mono">
                  <th className="pb-3 font-semibold">Topic</th>
                  <th className="pb-3 font-semibold">Representation Chosen</th>
                  <th className="pb-3 font-semibold">Duration</th>
                  <th className="pb-3 font-semibold">Outcome</th>
                  <th className="pb-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {recent_activity.map((act: any) => (
                  <tr key={act.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 font-bold text-white">{act.topic}</td>
                    <td className="py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-purple-500/20 bg-purple-500/5 text-purple-400">
                        {act.representation_type}
                      </span>
                    </td>
                    <td className="py-3.5">{act.time_spent_min} min</td>
                    <td className="py-3.5">
                      {act.quiz_score !== null ? (
                        <span className={`font-mono font-bold ${act.quiz_score >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {act.quiz_score}% Correct
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">No Assessment</span>
                      )}
                    </td>
                    <td className="py-3.5 text-gray-500">{act.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 space-y-3">
            <span className="text-gray-600 text-sm block">No interactions logged yet.</span>
            <Link href="/learn" className="text-purple-400 hover:text-purple-300 text-xs font-semibold inline-flex items-center space-x-1 border-b border-purple-500/30 pb-0.5">
              <span>Start Learning a Topic</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
