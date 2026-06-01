'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Network, HelpCircle, CheckCircle, Lock, BookOpen, AlertTriangle, Play, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function KnowledgePage() {
  const router = useRouter();
  const { token, knowledgeTrace, fetchKnowledgeTrace, studentAnalytics, fetchStudentAnalytics } = useStore();

  useEffect(() => {
    if (!token) {
      router.push('/');
    } else {
      fetchKnowledgeTrace();
      fetchStudentAnalytics();
    }
  }, [token, fetchKnowledgeTrace, fetchStudentAnalytics, router]);

  if (!knowledgeTrace || !studentAnalytics) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Mapping Concept Graph Schema...</span>
      </div>
    );
  }

  const { nodes, edges, strong_concepts, weak_concepts } = knowledgeTrace;
  const { growth_chart } = studentAnalytics;

  // Find node coordinates helper
  const getNodeById = (id: string) => nodes.find((n: any) => n.id === id);

  return (
    <div className="space-y-10 pb-20 text-left animate-in fade-in duration-300">
      <div className="space-y-1.5">
        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Cognitive Blueprint</span>
        <h2 className="text-3xl font-black text-white">Dynamic Knowledge Tracing</h2>
        <p className="text-gray-400 text-sm max-w-xl leading-relaxed">
          Bayesian estimates of concept mastery and forgetting-decay curves plotted in real-time.
        </p>
      </div>

      {/* 1. CONCEPT STRENGTH SUMMARY OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-5 rounded-2xl border border-emerald-500/10 bg-emerald-500/5 text-left space-y-3 glow-emerald">
          <h4 className="font-bold text-white text-xs uppercase font-mono tracking-wider text-emerald-400 flex items-center space-x-1">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Strong Concepts (&ge;75% Mastery)</span>
          </h4>
          <div className="flex flex-wrap gap-2 pt-1.5">
            {strong_concepts.map((concept: string) => (
              <span key={concept} className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20 text-xs">
                {concept}
              </span>
            ))}
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border border-yellow-500/10 bg-yellow-500/5 text-left space-y-3 glow-indigo">
          <h4 className="font-bold text-white text-xs uppercase font-mono tracking-wider text-yellow-500 flex items-center space-x-1">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            <span>Spaced Review Targets (&lt;75% Mastery)</span>
          </h4>
          <div className="flex flex-wrap gap-2 pt-1.5">
            {weak_concepts.map((concept: string) => (
              <span key={concept} className="px-2.5 py-1 rounded bg-yellow-500/10 text-yellow-400 font-semibold border border-yellow-500/20 text-xs">
                {concept}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC SVG NODE DEPENDENCY GRAPH */}
      <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
        <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
          <Network className="w-4 h-4 text-purple-400" />
          <span>Interactive Concept Trajectory Graph</span>
        </h3>
        
        <div className="relative w-full h-[320px] bg-black/40 rounded-2xl overflow-hidden border border-white/5">
          {/* SVG Canvas for drawing connecting dependency lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {edges.map((edge: any, idx: number) => {
              const src = getNodeById(edge.source);
              const dest = getNodeById(edge.target);
              if (!src || !dest) return null;
              return (
                <g key={idx}>
                  <line 
                    x1={src.x} 
                    y1={src.y} 
                    x2={dest.x} 
                    y2={dest.y} 
                    stroke="rgba(139, 92, 246, 0.25)" 
                    strokeWidth={2}
                    strokeDasharray={dest.status === 'locked' ? '4 4' : '0'}
                  />
                  {/* Arrow marker */}
                  <circle cx={dest.x - (dest.x - src.x) * 0.15} cy={dest.y - (dest.y - src.y) * 0.15} r={3} fill="#8b5cf6" />
                </g>
              );
            })}
          </svg>

          {/* Render Nodes as absolutely positioned divs */}
          {nodes.map((node: any) => {
            const isLocked = node.status === 'locked';
            const isMastered = node.status === 'mastered';
            return (
              <div 
                key={node.id} 
                className={`absolute p-3 rounded-xl w-40 text-left transition-all ${
                  isLocked 
                    ? 'bg-gray-900/60 border border-white/5 opacity-40 select-none' 
                    : isMastered
                      ? 'glass border-emerald-500/30 glow-emerald hover:-translate-y-1'
                      : 'glass border-purple-500/30 shadow-lg shadow-purple-500/5 hover:-translate-y-1 hover:border-purple-500'
                }`}
                style={{ left: node.x - 80, top: node.y - 45 }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-mono text-gray-500 uppercase truncate max-w-[90px]">{node.category}</span>
                  {isLocked ? (
                    <Lock className="w-2.5 h-2.5 text-gray-600" />
                  ) : isMastered ? (
                    <CheckCircle className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-ping" />
                  )}
                </div>
                <h4 className="font-bold text-white text-[11px] leading-tight mt-1.5 truncate">{node.label}</h4>
                
                {!isLocked && (
                  <div className="mt-3.5 space-y-1">
                    <div className="flex justify-between text-[8px] font-mono">
                      <span>Mastery:</span>
                      <span className="font-bold text-white">{Math.round(node.mastery * 100)}%</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${isMastered ? 'bg-emerald-500' : 'bg-purple-500'}`}
                        style={{ width: `${node.mastery * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. BKT MASTER EVOLUTION CURVE */}
      <div className="glass p-6 rounded-3xl border border-white/5 flex flex-col space-y-4">
        <h3 className="font-bold text-white text-sm">Mastery Convergence Trend</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={growth_chart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBKT" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="session" stroke="#6b7280" fontSize={10} />
              <YAxis stroke="#6b7280" fontSize={10} domain={[0, 1.0]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
              <Area type="monotone" name="BKT Mastery Estimate" dataKey="mastery" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorBKT)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
