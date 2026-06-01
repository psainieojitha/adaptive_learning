'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, LineChart, Cpu, Network, ShieldCheck, Database, Award } from 'lucide-react';

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring' as const, stiffness: 100, damping: 15 }
    }
  };

  return (
    <div className="flex flex-col space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative flex flex-col items-center text-center pt-16 pb-8 overflow-hidden">
        {/* Decorative background glows */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-40 left-1/3 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[90px] pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative max-w-4xl mx-auto space-y-6"
        >
          <div className="inline-flex items-center space-x-2 border border-purple-500/30 px-3.5 py-1 rounded-full text-xs font-mono uppercase bg-purple-500/5 text-purple-400">
            <Award className="w-3.5 h-3.5" />
            <span>Felder-Silverman Model Evolved</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.1] text-white">
            AI-Powered <span className="text-gradient">Adaptive Pedagogical</span> Intelligence
          </h1>
          
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Moving beyond rigid learner classifications. Our system continuously discovers which educational representations maximize outcomes using behavioral learning telemetry.
          </p>
          
          <div className="pt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-lg shadow-purple-600/30 transition-all transform hover:-translate-y-0.5 border border-purple-500/30"
            >
              <span>Start Learning Trajectory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#research"
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-semibold transition-all border border-white/5 hover:border-white/10"
            >
              <span>Research Foundation</span>
              <BookOpen className="w-4 h-4 text-purple-400" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* 2. CORE FEATURES GRID */}
      <section className="space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">Platform Modules</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">
            Dynamic optimization loop fueled by machine learning classifiers and reinforcement learning models.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.div variants={itemVariants} className="glass glass-hover p-6 rounded-2xl flex flex-col text-left space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">FSLSM Predictor Engine</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Trained on student learning telemetry, this Random Forest classifier maps interaction behavior ratios to active, reflective, visual, verbal, sequential, global, sensing, and intuitive categories.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="glass glass-hover p-6 rounded-2xl flex flex-col text-left space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Network className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Knowledge Tracing Module</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Uses Bayesian Knowledge Tracing (BKT) to update concept mastery probability, combined with Ebbinghaus forgetting curves to forecast retention decay.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="glass glass-hover p-6 rounded-2xl flex flex-col text-left space-y-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Contextual Bandit Engine</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Implements LinUCB reinforcement learning. Evaluates student profile & knowledge context to select the most rewarding pedagogical representation (Simulation, Visual, Article, Exercise, Recall, MindMap).
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* 3. RESEARCH FOUNDATIONS */}
      <section id="research" className="space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">Research Foundations</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">
            Our system shifts the focus from questionnaire preferences to objective behavioral evidence.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
          <div className="glass p-8 rounded-3xl border-purple-500/10 flex flex-col justify-center space-y-6">
            <h3 className="text-2xl font-bold text-white">Why Self-Reporting Fails</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Academic research demonstrates that learners are poor judges of which representations best improve their understanding. A student may subjectively prefer standard text articles, yet quiz telemetry might reveal that interactive simulation dashboards result in 3x higher retention scores in 40% less study time.
            </p>
            <div className="border-l-2 border-purple-500/50 pl-4 py-2">
              <p className="italic text-xs text-purple-300">
                &ldquo;Perceived content usefulness does not correlate with actual cognitive learning gains.&rdquo;
              </p>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Our platform uses the Felder-Silverman categories simply as an initial hypothesis (prior state). As telemetry streams in, reinforcement learning models dynamically update representation payoffs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass p-6 rounded-2xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 text-xs font-bold font-mono">01</div>
              <h4 className="font-bold text-white text-sm">Felder-Silverman Model</h4>
              <p className="text-gray-400 text-[11px] leading-relaxed">
                Establishes visual, verbal, active, reflective, sequential, global, sensing, and intuitive dimensions as early priors for user classifications.
              </p>
            </div>

            <div className="glass p-6 rounded-2xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xs font-bold font-mono">02</div>
              <h4 className="font-bold text-white text-sm">Knowledge Tracing</h4>
              <p className="text-gray-400 text-[11px] leading-relaxed">
                Tracks correctness matrices to estimate concept mastery. Predicts slip and guess probabilities dynamically.
              </p>
            </div>

            <div className="glass p-6 rounded-2xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 text-xs font-bold font-mono">03</div>
              <h4 className="font-bold text-white text-sm">Contextual Bandits</h4>
              <p className="text-gray-400 text-[11px] leading-relaxed">
                LinUCB reinforcement loop explores and exploits arm actions, maintaining matrices to optimize student payoff.
              </p>
            </div>

            <div className="glass p-6 rounded-2xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400 text-xs font-bold font-mono">04</div>
              <h4 className="font-bold text-white text-sm">Ebbinghaus Curves</h4>
              <p className="text-gray-400 text-[11px] leading-relaxed">
                Implements time-decay equations. Evaluates student retention levels and triggers reviews at critical memory thresholds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SYSTEM ARCHITECTURE VISUALIZATION */}
      <section className="space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">Architecture Flow</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">
            How data flows from user action to ML evaluation, updating bandit weights in real-time.
          </p>
        </div>

        <div className="glass p-8 rounded-3xl overflow-x-auto">
          <div className="min-w-[700px] flex items-center justify-between relative py-6">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500 -translate-y-1/2 opacity-30 pointer-events-none" />
            
            <div className="flex flex-col items-center space-y-3 z-10 w-40">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500 flex items-center justify-center text-white font-bold text-sm">1</div>
              <span className="font-bold text-xs text-white text-center">Telemetry Ingest</span>
              <span className="text-[10px] text-gray-500 text-center">Tracks click timings, switches, scroll metrics</span>
            </div>

            <div className="flex flex-col items-center space-y-3 z-10 w-40">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500 flex items-center justify-center text-white font-bold text-sm">2</div>
              <span className="font-bold text-xs text-white text-center">Knowledge Tracing</span>
              <span className="text-[10px] text-gray-500 text-center">Runs BKT to update mastery probability</span>
            </div>

            <div className="flex flex-col items-center space-y-3 z-10 w-40">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500 flex items-center justify-center text-white font-bold text-sm">3</div>
              <span className="font-bold text-xs text-white text-center">FSLSM Predictor</span>
              <span className="text-[10px] text-gray-500 text-center">Random Forest refines style probabilities</span>
            </div>

            <div className="flex flex-col items-center space-y-3 z-10 w-40">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500 flex items-center justify-center text-white font-bold text-sm">4</div>
              <span className="font-bold text-xs text-white text-center">Bandit Update</span>
              <span className="text-[10px] text-gray-500 text-center">LinUCB adjusts reward expectation weights</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DEMO WORKFLOW */}
      <section className="space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">Interactive Demo Trajectory</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">
            Try the core workflow steps to experience adaptive content delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col justify-between h-56">
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase text-purple-400 font-semibold">Step 01</span>
              <h4 className="font-bold text-white text-base">Register & Onboard</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Create a learner account and take the FSLSM questionnaire to set your initial learning style priors.
              </p>
            </div>
            <Link href="/dashboard" className="text-purple-400 hover:text-purple-300 text-xs font-semibold flex items-center space-x-1.5 self-start">
              <span>Go to Onboarding</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col justify-between h-56">
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase text-emerald-400 font-semibold">Step 02</span>
              <h4 className="font-bold text-white text-base">Study Topics</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Access a topic like TCP Congestion Control, explore different representations, and take checkpoints to verify your knowledge.
              </p>
            </div>
            <Link href="/learn" className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold flex items-center space-x-1.5 self-start">
              <span>Go to Learning Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col justify-between h-56">
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase text-blue-400 font-semibold">Step 03</span>
              <h4 className="font-bold text-white text-base">Analyze Optimization</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Open your telemetry and bandit dashboard to observe how the reinforcement learning algorithms adjust based on your progress.
              </p>
            </div>
            <Link href="/telemetry" className="text-blue-400 hover:text-blue-300 text-xs font-semibold flex items-center space-x-1.5 self-start">
              <span>Go to Telemetry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
