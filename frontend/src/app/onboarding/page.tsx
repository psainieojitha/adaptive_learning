'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { BookOpen, CheckCircle, ArrowRight, HelpCircle, UserCheck } from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const { token, questions, fetchQuestions, submitOnboarding, onboardingProfile } = useStore();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!token) {
      router.push('/');
    } else {
      fetchQuestions();
    }
  }, [token, fetchQuestions, router]);

  const handleSelectOption = (qId: number, val: string) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
    
    // Auto-advance after brief delay for smooth interaction
    setTimeout(() => {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(currentIdx + 1);
      }
    }, 300);
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmit = async () => {
    const formatted = Object.entries(answers).map(([qId, option]) => ({
      question_id: parseInt(qId),
      selected_option: option
    }));
    
    const success = await submitOnboarding(formatted);
    if (success) {
      setIsSubmitted(true);
    }
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Synthesizing Pedagogical Schema...</span>
      </div>
    );
  }

  // Questionnaire Completion State
  if (isSubmitted && onboardingProfile) {
    const radarData = [
      { subject: 'Active', value: onboardingProfile.active },
      { subject: 'Visual', value: onboardingProfile.visual },
      { subject: 'Sensing', value: onboardingProfile.sensing },
      { subject: 'Sequential', value: onboardingProfile.sequential },
      { subject: 'Reflective', value: onboardingProfile.reflective },
      { subject: 'Verbal', value: onboardingProfile.verbal },
      { subject: 'Intuitive', value: onboardingProfile.intuitive },
      { subject: 'Global', value: onboardingProfile.global },
    ];

    return (
      <div className="max-w-2xl mx-auto py-10 space-y-8 animate-in fade-in duration-300">
        <div className="glass p-8 rounded-3xl border border-emerald-500/20 text-center space-y-4 glow-emerald">
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto">
            <UserCheck className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-white text-gradient-emerald">Learner Profile Initialized</h2>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Based on your FSLSM questionnaire, we have established your baseline learning priors.
          </p>
        </div>

        {/* Radar Chart Visual */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="glass p-6 rounded-2xl flex items-center justify-center min-h-[300px]">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" stroke="#9ca3af" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 1.0]} stroke="rgba(255,255,255,0.1)" tick={false} />
                <Radar name="User Prior" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col justify-center space-y-4 text-left">
            <h3 className="font-bold text-white text-lg">Priors Breakdown</h3>
            <div className="space-y-3.5 text-xs text-gray-400">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span>Active / Reflective:</span>
                <span className="font-semibold text-gray-200">{Math.round(onboardingProfile.active * 100)}% / {Math.round(onboardingProfile.reflective * 100)}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span>Visual / Verbal:</span>
                <span className="font-semibold text-gray-200">{Math.round(onboardingProfile.visual * 100)}% / {Math.round(onboardingProfile.verbal * 100)}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span>Sensing / Intuitive:</span>
                <span className="font-semibold text-gray-200">{Math.round(onboardingProfile.sensing * 100)}% / {Math.round(onboardingProfile.intuitive * 100)}%</span>
              </div>
              <div className="flex justify-between items-center pb-2">
                <span>Sequential / Global:</span>
                <span className="font-semibold text-gray-200">{Math.round(onboardingProfile.sequential * 100)}% / {Math.round(onboardingProfile.global * 100)}%</span>
              </div>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all border border-emerald-500/30 flex items-center justify-center space-x-1.5"
            >
              <span>Go to Study Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const allAnswered = Object.keys(answers).length === questions.length;
  const progressPercent = Math.round(((currentIdx + 1) / questions.length) * 100);

  return (
    <div className="max-w-xl mx-auto py-10 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-white">Baseline Questionnaire</h2>
        <p className="text-gray-400 text-xs max-w-sm mx-auto">
          Answer {questions.length} questions to calibrate the adaptive multi-armed bandit recommendation engine.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-mono text-gray-500 uppercase">
          <span>Question {currentIdx + 1} of {questions.length}</span>
          <span>{progressPercent}% Complete</span>
        </div>
        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card Slider */}
      <div className="relative min-h-[220px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="glass p-6 rounded-2xl border border-white/5 space-y-6 text-left glow-indigo"
          >
            <div className="flex items-start space-x-3">
              <HelpCircle className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
              <h4 className="text-white font-semibold text-base leading-snug">{currentQuestion.text}</h4>
            </div>
            
            <div className="space-y-3">
              {currentQuestion.options.map((opt: any) => {
                const isSelected = answers[currentQuestion.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleSelectOption(currentQuestion.id, opt.value)}
                    className={`w-full text-left p-4 rounded-xl text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-purple-500/10 border-purple-500 text-purple-300'
                        : 'bg-white/5 border-white/5 text-gray-300 hover:bg-white/10 hover:border-white/10'
                    }`}
                  >
                    <span className="font-mono font-bold mr-2 uppercase">{opt.value}.</span>
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <button
          onClick={handleBack}
          disabled={currentIdx === 0}
          className="px-4 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-white disabled:opacity-20 transition-all"
        >
          Previous
        </button>

        {currentIdx === questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="px-6 py-2.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 disabled:opacity-30 transition-all border border-purple-500/30"
          >
            Submit Calibration
          </button>
        ) : (
          <button
            onClick={() => setCurrentIdx(currentIdx + 1)}
            disabled={!answers[currentQuestion.id]}
            className="px-5 py-2.5 rounded-lg text-xs font-medium bg-white/5 border border-white/5 text-gray-300 hover:bg-white/10 disabled:opacity-30 transition-all flex items-center space-x-1"
          >
            <span>Next Question</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
