'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, Sparkles, Smile, ArrowRight, Brain, Clock, ShieldCheck, Gauge } from 'lucide-react';
import Link from 'next/link';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: string;
}

const TOPIC_QUIZZES: Record<string, QuizQuestion[]> = {
  "tcp congestion control": [
    {
      id: 1,
      question: "Which event triggers a fallback of the Congestion Window (CWND) back to 1 segment?",
      options: [
        "Receiving a single duplicate ACK",
        "A Retransmission Timeout (RTO) event",
        "Receiving 3 duplicate ACKs",
        "A standard window update request"
      ],
      correct: "A Retransmission Timeout (RTO) event"
    },
    {
      id: 2,
      question: "During which TCP Congestion Control phase does the Congestion Window (CWND) grow exponentially?",
      options: [
        "Congestion Avoidance",
        "Fast Recovery",
        "Slow Start",
        "Connection Termination"
      ],
      correct: "Slow Start"
    },
    {
      id: 3,
      question: "What does the reception of 3 duplicate ACKs typically indicate to the sender?",
      options: [
        "Severe congestion collapse on the path, all packets are lost",
        "The connection was closed by the receiver",
        "A single packet was lost, but subsequent packets arrived successfully",
        "The receiver buffer is full"
      ],
      correct: "A single packet was lost, but subsequent packets arrived successfully"
    }
  ],
  "dijkstra's algorithm": [
    {
      id: 1,
      question: "Why is Dijkstra's algorithm categorized as a greedy algorithm?",
      options: [
        "It evaluates all possible paths from source to sink before picking one",
        "It always selects the vertex with the minimum tentative distance at each step",
        "It picks the edge with the maximum weight first",
        "It attempts to consume as much memory as possible"
      ],
      correct: "It always selects the vertex with the minimum tentative distance at each step"
    },
    {
      id: 2,
      question: "Which data structure is typically used to optimize the extraction of the minimum distance vertex?",
      options: [
        "Hash Map",
        "LIFO Stack",
        "Min-Priority Queue",
        "FIFO Queue"
      ],
      correct: "Min-Priority Queue"
    }
  ]
};

function QuizPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token, activeRepresentation, submitTelemetryEvent } = useStore();
  
  const topicParam = searchParams.get('topic') || 'tcp congestion control';
  const normalizedTopic = topicParam.trim().toLowerCase();
  
  const [step, setStep] = useState(1); // 1: pre-confidence, 2: questions, 3: post-confidence, 4: results
  const [confidenceBefore, setConfidenceBefore] = useState<number>(50);
  const [confidenceAfter, setConfidenceAfter] = useState<number>(50);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  
  const quizQuestions = TOPIC_QUIZZES[normalizedTopic] || [
    {
      id: 1,
      question: `General check: Which statement is true about ${topicParam}?`,
      options: [
        "It operates strictly as a static formula.",
        "It incorporates dynamic parameters to adjust dynamically.",
        "It is only applicable to hardware-level operations.",
        "It removes the need for active feedback loops."
      ],
      correct: "It incorporates dynamic parameters to adjust dynamically."
    }
  ];

  const startTime = useRef<number>(0);
  const [quizDuration, setQuizDuration] = useState(0);
  const [scorePercent, setScorePercent] = useState(0);

  useEffect(() => {
    if (!token) {
      router.push('/');
    }
  }, [token, router]);

  const handleStartQuiz = () => {
    startTime.current = Date.now();
    setStep(2);
  };

  const handleFinishQuestions = () => {
    setQuizDuration(Math.round((Date.now() - startTime.current) / 1000));
    setStep(3);
  };

  const handleSubmitQuiz = async () => {
    // 1. Calculate Score
    let correctCount = 0;
    quizQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correct) {
        correctCount++;
      }
    });
    const finalScore = correctCount / quizQuestions.length;
    setScorePercent(Math.round(finalScore * 100));

    // 2. Submit Telemetry
    if (activeRepresentation) {
      await submitTelemetryEvent(
        finalScore,
        undefined, // feedback score is submitted on learning page
        confidenceBefore / 100,
        confidenceAfter / 100
      );
    }
    
    setStep(4);
  };

  return (
    <div className="max-w-xl mx-auto py-8 space-y-6">
      <AnimatePresence mode="wait">
        
        {/* STEP 1: PRE-CONFIDENCE CHECK */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass p-6 rounded-3xl border border-white/5 space-y-6 text-left"
          >
            <div className="flex items-center space-x-2.5">
              <Gauge className="w-5 h-5 text-purple-400" />
              <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Calibration Prior</span>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-black text-white">Pre-Evaluation Confidence</h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                Prior to starting the checkpoint assessment, rate your current subjective familiarity with <strong className="text-purple-400">{topicParam}</strong>.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-gray-500">Subjective Confidence:</span>
                <span className="text-purple-400 font-bold text-base">{confidenceBefore}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={confidenceBefore}
                onChange={(e) => setConfidenceBefore(parseInt(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                <span>0% (Completely Lost)</span>
                <span>100% (Mastered)</span>
              </div>
            </div>

            <button
              onClick={handleStartQuiz}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 transition-all border border-purple-500/30 flex items-center justify-center space-x-1.5"
            >
              <span>Begin Concept Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* STEP 2: QUESTIONS */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6 text-left"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider text-xs">Concept Checkpoint: {topicParam}</h3>
              <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20">
                {quizQuestions.length} Questions
              </span>
            </div>

            <div className="space-y-5">
              {quizQuestions.map((q, idx) => (
                <div key={q.id} className="glass p-5 rounded-2xl border border-white/5 space-y-4">
                  <h4 className="text-white text-xs font-semibold leading-normal">
                    <span className="text-purple-400 font-bold mr-1">Q{idx + 1}.</span>
                    {q.question}
                  </h4>
                  <div className="space-y-2">
                    {q.options.map(opt => {
                      const isSelected = userAnswers[q.id] === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => setUserAnswers(prev => ({ ...prev, [q.id]: opt }))}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs border font-medium transition-all ${
                            isSelected
                              ? 'bg-purple-500/10 border-purple-500 text-purple-300'
                              : 'bg-white/5 border-white/5 text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleFinishQuestions}
              disabled={Object.keys(userAnswers).length < quizQuestions.length}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 transition-all border border-purple-500/30 disabled:opacity-30 flex items-center justify-center space-x-1.5"
            >
              <span>Submit Concept Answers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* STEP 3: POST-CONFIDENCE CHECK */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass p-6 rounded-3xl border border-white/5 space-y-6 text-left"
          >
            <div className="flex items-center space-x-2.5">
              <Smile className="w-5 h-5 text-emerald-400" />
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">Calibration Posterior</span>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-black text-white text-gradient-emerald">Post-Evaluation Confidence</h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                Now that you have completed the concept checkpoint, how confident do you feel about your knowledge stability?
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-gray-500">Posterior Confidence:</span>
                <span className="text-emerald-400 font-bold text-base">{confidenceAfter}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={confidenceAfter}
                onChange={(e) => setConfidenceAfter(parseInt(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                <span>0% (Fumbled)</span>
                <span>100% (Nailed it)</span>
              </div>
            </div>

            <button
              onClick={handleSubmitQuiz}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all border border-emerald-500/30 flex items-center justify-center space-x-1.5"
            >
              <span>Transmit Outcomes</span>
              <CheckCircle className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* STEP 4: RESULTS */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-6 rounded-3xl border border-white/5 space-y-6 text-left glow-indigo animate-pulse-glow"
          >
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">Telemetry Updated</span>
            </div>

            <div className="text-center space-y-3 py-4">
              <h3 className="text-3xl font-black text-white">Assessment Outcome</h3>
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-purple-500/10 border-2 border-purple-500/30 text-3xl font-black text-purple-400">
                {scorePercent}%
              </div>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                BKT mastery and retention scores have been recalculated. Bandit recommendation parameters updated.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono border-t border-b border-white/5 py-4">
              <div className="space-y-1">
                <span className="text-gray-500">Duration:</span>
                <p className="text-white font-bold">{quizDuration} seconds</p>
              </div>
              <div className="space-y-1">
                <span className="text-gray-500">Confidence Shift:</span>
                <p className="text-white font-bold flex items-center space-x-1">
                  <span>{confidenceBefore}%</span>
                  <span>&rarr;</span>
                  <span className={confidenceAfter >= confidenceBefore ? 'text-emerald-400' : 'text-red-400'}>{confidenceAfter}%</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                href="/dashboard"
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center space-x-1.5 transition-all shadow-md shadow-purple-600/10"
              >
                <span>Return to Study Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/telemetry"
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center space-x-1.5 transition-all"
              >
                <span>Explore Telemetry Dashboards</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

export default function QuizPage() {
  return (
    <React.Suspense fallback={
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Instantiating Assessment Checkpoint...</span>
      </div>
    }>
      <QuizPageContent />
    </React.Suspense>
  );
}
