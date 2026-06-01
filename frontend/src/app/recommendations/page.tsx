'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { motion } from 'framer-motion';
import { Compass, HelpCircle, Sparkles, Award, Cpu, ShieldCheck, HelpCircle as HelpIcon, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function RecommendationsPage() {
  const router = useRouter();
  const { token, recommendations, fetchRecommendations } = useStore();
  const [topic, setTopic] = useState('TCP Congestion Control');

  useEffect(() => {
    if (!token) {
      router.push('/');
    } else {
      fetchRecommendations(topic);
    }
  }, [token, fetchRecommendations, router]);

  const handleUpdate = () => {
    fetchRecommendations(topic);
  };

  return (
    <div className="space-y-10 pb-20 text-left animate-in fade-in duration-300">
      {/* HEADER SECTION */}
      <div className="glass p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1.5 text-left">
          <div className="flex items-center space-x-2">
            <Compass className="w-4 h-4 text-purple-400 animate-spin" />
            <span className="text-[10px] uppercase font-mono text-purple-400 font-semibold tracking-wider">Reinforcement Engine</span>
          </div>
          <h2 className="text-2xl font-black text-white">Contextual Bandit Recommendations</h2>
          <p className="text-gray-400 text-xs max-w-xl leading-relaxed">
            The multi-armed bandit evaluates your style scores and knowledge state to explore new methods and exploit optimal paths.
          </p>
        </div>

        <div className="flex w-full md:w-auto items-center space-x-2 shrink-0">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
          />
          <button
            onClick={handleUpdate}
            className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs border border-purple-500/30 transition-all shrink-0"
          >
            Update
          </button>
        </div>
      </div>

      {/* 2. PRIORITIZED RECOMMENDATIONS LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-white text-sm">Prioritized Learning Layout</h3>
          
          <div className="space-y-4">
            {recommendations && recommendations.length > 0 ? (
              recommendations.map((rec, idx) => (
                <div 
                  key={rec.representation_type} 
                  className={`glass p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 relative overflow-hidden ${
                    rec.is_top_recommendation 
                      ? 'border-purple-500 bg-purple-500/5 shadow-lg shadow-purple-500/5 glow-indigo' 
                      : 'border-white/5'
                  }`}
                >
                  {/* Rank tag */}
                  <div className="flex items-start space-x-4 text-left">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                      rec.is_top_recommendation 
                        ? 'bg-purple-600 border border-purple-400 text-white' 
                        : 'bg-white/5 border border-white/5 text-gray-400'
                    }`}>
                      0{idx + 1}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-white text-sm">{rec.representation_type}</h4>
                        {rec.is_top_recommendation && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono border border-purple-500 bg-purple-600/10 text-purple-400 font-bold uppercase">
                            Exploit Target
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-[11px] leading-relaxed max-w-md">{rec.description}</p>
                    </div>
                  </div>

                  {/* Score circle bar */}
                  <div className="flex flex-col items-end space-y-1 shrink-0">
                    <span className="text-xs font-mono font-black text-white">{rec.effectiveness_percentage}%</span>
                    <span className="text-[9px] text-gray-500 uppercase tracking-wider font-mono">Effectiveness</span>
                    <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden mt-1.5">
                      <div 
                        className={`h-full rounded-full ${rec.is_top_recommendation ? 'bg-purple-500' : 'bg-gray-600'}`}
                        style={{ width: `${rec.effectiveness_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-gray-600 text-sm">
                Awaiting recommendations parameters...
              </div>
            )}
          </div>
        </div>

        {/* 3. UNDER THE HOOD BANDIT AUDIT */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-bold text-white text-sm">Inside the Bandit&apos;s Brain</h3>

          <div className="glass p-5 rounded-2xl border border-white/5 space-y-5 text-left text-xs text-gray-400 leading-relaxed">
            <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              <strong className="text-white">LinUCB Decision Formula</strong>
            </div>
            
            <div className="bg-black/35 border border-white/5 p-3 rounded-lg font-mono text-[10px] text-purple-300">
              p_t,a = &theta;_a^T x_t + &alpha; &middot; &radic;(x_t^T A_a^-1 x_t)
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="font-bold text-gray-300 text-xs">A_a Matrix (Payoff Covariance)</span>
                <p className="text-[11px]">
                  An 11x11 symmetric matrix initialized to Identity. Tracks the feature covariance for each representation. The inverse <span className="font-mono bg-white/5 px-1 py-0.5 rounded text-purple-300">A^-1</span> measures parameters uncertainty.
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-gray-300 text-xs">b_a Vector (Aggregated Payoffs)</span>
                <p className="text-[11px]">
                  An 11-dimensional vector mapping features directly to received rewards. Accumulates the student&apos;s telemetry gains after quiz checkouts.
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-gray-300 text-xs">Context Vector x_t</span>
                <p className="text-[11px]">
                  Presents the state: `[active, reflective, visual, verbal, sensing, intuitive, sequential, global, mastery, retention, bias=1.0]`.
                </p>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3.5 flex justify-between items-center text-[10px]">
              <span>Explore Weight (&alpha;):</span>
              <span className="font-mono font-bold text-purple-400">1.50 (Calibrated)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
