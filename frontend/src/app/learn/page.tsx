'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Play, RotateCcw, AlertOctagon, HelpCircle, FileText, BarChart2, Check, RefreshCw, Layers, ArrowRight, Eye, Sparkles } from 'lucide-react';
import Link from 'next/link';

function LearnPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { 
    token, 
    currentTopicName, 
    currentTitle, 
    currentDescription, 
    representations, 
    activeRepresentation, 
    fetchTopic, 
    setActiveRepresentationType,
    incrementInteractionCount,
    addReflectionTime,
    submitTelemetryEvent,
    uploadTopicDocument
  } = useStore();

  const [topicInput, setTopicInput] = useState('TCP Congestion Control');
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [feedbackVal, setFeedbackVal] = useState<number | null>(null);

  // File Upload & Progress States
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');

  // Active Recall States
  const [revealCardIdx, setRevealCardIdx] = useState<number | null>(null);

  // Exercise States
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<number, string>>({});
  const [exerciseSubmitted, setExerciseSubmitted] = useState<Record<number, boolean>>({});

  // Dynamic Simulation Compiler & Runner States
  const [simState, setSimState] = useState<any>(null);
  const [simChartHistory, setSimChartHistory] = useState<any[]>([]);
  const simContextRef = useRef<{ step: (action: any) => any } | null>(null);

  // Telemetry Time Tracker Refs
  const lastActivityTime = useRef<number>(Date.now());
  const telemetryInterval = useRef<any>(null);

  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }

    const queryTopic = searchParams.get('topic') || 'TCP Congestion Control';
    handleLoadTopic(queryTopic);

    const updateActivity = () => {
      lastActivityTime.current = Date.now();
    };
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);

    telemetryInterval.current = setInterval(() => {
      const timeSinceLastActive = Date.now() - lastActivityTime.current;
      if (timeSinceLastActive > 5000) {
        addReflectionTime(1);
      }
    }, 1000);

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      if (telemetryInterval.current) clearInterval(telemetryInterval.current);
    };
  }, [token, searchParams]);

  // Compile and initialize simulation runtime on activeRepresentation switch
  useEffect(() => {
    if (activeRepresentation && activeRepresentation.representation_type === 'Simulation') {
      const script = activeRepresentation.content_data?.simulation_javascript;
      if (script) {
        try {
          const initFn = new Function(`
            ${script}
            return {
              step: typeof step !== 'undefined' ? step : null
            };
          `);
          const context = initFn();
          simContextRef.current = context;
          
          if (context.step) {
            const initialState = context.step('reset');
            setSimState(initialState);
            
            const initialPlot: any = { step: 1 };
            let hasNumbers = false;
            for (const [k, v] of Object.entries(initialState || {})) {
              if (typeof v === 'number') {
                initialPlot[k] = v;
                hasNumbers = true;
              }
            }
            setSimChartHistory(hasNumbers ? [initialPlot] : []);
          }
        } catch (err) {
          console.error("Failed to compile or run simulation javascript:", err);
          setSimState(null);
          setSimChartHistory([]);
        }
      } else {
        simContextRef.current = null;
        setSimState(null);
        setSimChartHistory([]);
      }
    }
  }, [activeRepresentation]);

  const handleLoadTopic = async (topic: string) => {
    setLoadingTopic(true);
    await fetchTopic(topic);
    setLoadingTopic(false);
    
    // Reset local state elements
    setSimState(null);
    setSimChartHistory([]);
    setRevealCardIdx(null);
    setExerciseAnswers({});
    setExerciseSubmitted({});
    setFeedbackVal(null);
    setFeedbackSuccess(false);
  };

  const handleUploadTopic = async () => {
    if (!topicInput.trim()) return;
    if (!uploadFile) {
      handleLoadTopic(topicInput);
      return;
    }
    
    setIsUploading(true);
    setUploadProgressText("Reading document streams...");
    
    const tokens = [
      "Executing semantic tokenization...",
      "Parsing conceptual dependencies...",
      "Synthesizing simulator instructions...",
      "Deploying active learning representations..."
    ];
    let tokenIdx = 0;
    const interval = setInterval(() => {
      if (tokenIdx < tokens.length) {
        setUploadProgressText(tokens[tokenIdx]);
        tokenIdx++;
      }
    }, 1500);
    
    const success = await uploadTopicDocument(topicInput, uploadFile);
    clearInterval(interval);
    setIsUploading(false);
    setUploadFile(null);
    
    if (success) {
      setSimState(null);
      setSimChartHistory([]);
      setRevealCardIdx(null);
      setExerciseAnswers({});
      setExerciseSubmitted({});
      setFeedbackVal(null);
      setFeedbackSuccess(false);
    } else {
      alert("Error parsing document. Verify that the file contains readable ASCII/PDF content.");
    }
  };

  const handleTabChange = async (type: string) => {
    await submitTelemetryEvent();
    setActiveRepresentationType(type);
    setFeedbackVal(null);
    setFeedbackSuccess(false);
  };

  const handleSimAction = (actionVal: any) => {
    incrementInteractionCount();
    if (simContextRef.current && simContextRef.current.step) {
      try {
        const newState = simContextRef.current.step(actionVal);
        setSimState({ ...newState });
        
        setSimChartHistory(prev => {
          const stepNum = prev.length + 1;
          const plotPoints: any = { step: stepNum };
          let hasNumbers = false;
          for (const [k, v] of Object.entries(newState || {})) {
            if (typeof v === 'number') {
              plotPoints[k] = v;
              hasNumbers = true;
            }
          }
          return hasNumbers ? [...prev, plotPoints] : [];
        });
      } catch (err) {
        console.error("Error executing simulation step:", err);
      }
    }
  };

  const handleFeedback = async (score: number) => {
    setFeedbackVal(score);
    await submitTelemetryEvent(undefined, score);
    setFeedbackSuccess(true);
  };

  if (loadingTopic || !activeRepresentation) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Instantiating Pedagogical Representations...</span>
      </div>
    );
  }

  const representationTypes = ["Simulation", "Visual", "Article", "Exercise", "Recall", "MindMap"];

  return (
    <div className="space-y-6 pb-20 text-left">
      {/* UPLOADING & SEMANTIC SYNTHESIS OVERLAY */}
      <AnimatePresence>
        {isUploading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#030712]/90 backdrop-blur-md flex flex-col items-center justify-center space-y-6 text-center px-4"
          >
            <div className="relative flex items-center justify-center w-24 h-24">
              <div className="absolute inset-0 rounded-full bg-purple-500/15 blur-xl animate-pulse" />
              <div className="absolute inset-2 border-t-2 border-r-2 border-purple-500 rounded-full animate-spin" />
              <div className="absolute inset-4 border-b-2 border-l-2 border-emerald-500 rounded-full animate-spin" style={{ animationDirection: 'reverse' }} />
              <Sparkles className="w-8 h-8 text-purple-400 animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-black text-white tracking-wide">SimulationGeneratorAgent Active</h3>
              <p className="text-xs text-gray-400 font-mono tracking-wider max-w-sm">
                {uploadProgressText}
              </p>
            </div>

            <div className="w-48 bg-white/5 h-1 rounded-full overflow-hidden border border-white/10">
              <motion.div
                initial={{ width: "5%" }}
                animate={{ width: "95%" }}
                transition={{ duration: 7, ease: "easeInOut" }}
                className="h-full bg-gradient-to-r from-purple-500 to-emerald-500"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. TOPIC HEADER SEARCH */}
      <div className="glass p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1.5 text-left">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-[10px] uppercase font-mono text-purple-400 font-semibold tracking-wider">Dynamic Sandbox</span>
          </div>
          <h2 className="text-2xl font-black text-white">{currentTitle}</h2>
          <p className="text-gray-400 text-xs max-w-xl leading-relaxed">{currentDescription}</p>
        </div>

        <div className="flex flex-col md:flex-row w-full md:w-auto items-start md:items-center gap-2 shrink-0">
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Topic Name (e.g. CPU Scheduling)"
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 w-full md:w-48"
            />
            
            <input
              type="file"
              id="doc-upload"
              accept=".pdf,.txt"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setUploadFile(e.target.files[0]);
                }
              }}
            />
            
            <label
              htmlFor="doc-upload"
              className={`p-2 rounded-lg border transition-all cursor-pointer shrink-0 flex items-center justify-center ${
                uploadFile
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-md'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
              title="Attach Chapter Document (PDF/TXT)"
            >
              <FileText className="w-4 h-4" />
            </label>
          </div>

          {uploadFile && (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-mono w-full md:w-auto justify-between">
              <span className="truncate max-w-[120px]">{uploadFile.name}</span>
              <button
                onClick={() => setUploadFile(null)}
                className="text-gray-400 hover:text-white font-bold ml-1"
              >
                ×
              </button>
            </div>
          )}

          <button
            onClick={handleUploadTopic}
            className="w-full md:w-auto px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs border border-purple-500/30 transition-all shrink-0 flex items-center justify-center space-x-1"
          >
            {uploadFile ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
                <span>Synthesize</span>
              </>
            ) : (
              <span>Load</span>
            )}
          </button>
        </div>
      </div>

      {/* 2. REPRESENTATION TABS */}
      <div className="flex flex-wrap gap-1.5 border-b border-white/5 pb-3">
        {representationTypes.map((type) => {
          const isActive = activeRepresentation.representation_type === type;
          const hasType = representations.some(r => r.representation_type === type);
          if (!hasType) return null;
          
          return (
            <button
              key={type}
              onClick={() => handleTabChange(type)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
                isActive
                  ? 'bg-purple-500/15 border-purple-500/30 text-purple-400 shadow-md shadow-purple-500/5'
                  : 'bg-white/5 border-transparent text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>

      {/* 3. REPRESENTATION RENDERING WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Main interactive panel */}
        <div className="lg:col-span-3 min-h-[450px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRepresentation.id}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="glass p-6 rounded-2xl min-h-[450px] border border-white/5 flex flex-col justify-between"
            >
              {/* REPRESENTATION: SIMULATION */}
              {activeRepresentation.representation_type === 'Simulation' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Active Simulator</span>
                    <h3 className="font-bold text-white text-lg">Interactive Parameter Lab</h3>
                    <p className="text-xs text-gray-400">{activeRepresentation.content_data.instructions}</p>
                  </div>

                  {simState ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start flex-1 my-4">
                      {/* Left: Simulator Parameters List */}
                      <div className="glass p-4 rounded-xl border border-white/5 text-left space-y-4 md:col-span-1 max-h-[300px] overflow-y-auto">
                        <h4 className="text-[10px] font-mono text-gray-500 uppercase border-b border-white/5 pb-1">Telemetry Variables</h4>
                        {Object.entries(simState).map(([key, val]: any) => {
                          if (key === 'history' || key === 'steps' || typeof val === 'function') return null;
                          
                          if (Array.isArray(val)) {
                            return (
                              <div key={key} className="space-y-1">
                                <span className="text-[9px] font-mono text-gray-400 uppercase block">{key}</span>
                                <div className="flex flex-wrap gap-1">
                                  {val.map((item: any, idx: number) => {
                                    const label = typeof item === 'object' ? (item.id || item.label || JSON.stringify(item)) : String(item);
                                    return (
                                      <span key={idx} className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-300 font-mono border border-purple-500/25">
                                        {label}
                                      </span>
                                    );
                                  })}
                                  {val.length === 0 && <span className="text-gray-600 italic text-[10px]">empty</span>}
                                </div>
                              </div>
                            );
                          }
                          
                          if (typeof val === 'object' && val !== null) {
                            return (
                              <div key={key} className="space-y-1">
                                <span className="text-[9px] font-mono text-gray-400 uppercase block">{key}</span>
                                <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
                                  {Object.entries(val).map(([k, v]: any) => (
                                    <div key={k} className="flex justify-between border-b border-white/5 pb-0.5">
                                      <span className="text-gray-500">{k}:</span>
                                      <span className="text-white font-bold">{String(v)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                          
                          return (
                            <div key={key} className="border-b border-white/5 pb-2">
                              <span className="text-[9px] font-mono text-gray-400 uppercase">{key}</span>
                              <h4 className={`text-sm font-black mt-0.5 ${
                                typeof val === 'number' ? 'text-white' : 'text-purple-300 font-semibold'
                              }`}>
                                {String(val)}
                              </h4>
                            </div>
                          );
                        })}
                      </div>

                      {/* Right: History chart output */}
                      <div className="md:col-span-2 space-y-4">
                        {simChartHistory.length > 0 ? (
                          <div className="h-56 flex flex-col justify-center">
                            <span className="text-[9px] font-mono text-gray-500 uppercase mb-2 block text-left">Real-time Parameters Curve</span>
                            <ResponsiveContainer width="100%" height="90%">
                              <LineChart data={simChartHistory} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                                <XAxis dataKey="step" stroke="#4b5563" fontSize={9} />
                                <YAxis stroke="#4b5563" fontSize={9} />
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', fontSize: 10 }} />
                                {Object.keys(simChartHistory[0] || {})
                                  .filter(k => k !== 'step')
                                  .map((key, idx) => {
                                    const colorPalette = ["#8b5cf6", "#10b981", "#3b82f6", "#ec4899", "#f59e0b"];
                                    return (
                                      <Line
                                        key={key}
                                        type="monotone"
                                        dataKey={key}
                                        stroke={colorPalette[idx % colorPalette.length]}
                                        strokeWidth={2}
                                        dot={{ r: 2 }}
                                      />
                                    );
                                  })}
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        ) : (
                          <div className="h-56 flex flex-col items-center justify-center border border-white/5 rounded-xl bg-black/20 text-xs text-gray-500">
                            <Layers className="w-8 h-8 text-gray-600 mb-2 animate-pulse" />
                            <span>Interactive simulator running... Click controls below to begin.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-gray-500 italic">
                      Failed to compile simulation environment.
                    </div>
                  )}

                  {/* Simulator Controls */}
                  <div className="flex flex-wrap gap-2.5 border-t border-white/5 pt-4">
                    {activeRepresentation.content_data.interactive_elements?.map((el: any) => {
                      if (el.type === 'button') {
                        return (
                          <button
                            key={el.id}
                            onClick={() => handleSimAction(el.action)}
                            className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all border border-purple-500/30"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            <span>{el.label}</span>
                          </button>
                        );
                      }
                      if (el.type === 'slider') {
                        return (
                          <div key={el.id} className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                            <span className="text-[10px] text-gray-400 font-semibold">{el.label}:</span>
                            <input
                              type="range"
                              min={el.min}
                              max={el.max}
                              defaultValue={el.default}
                              onChange={(e) => handleSimAction(parseInt(e.target.value))}
                              className="w-20 accent-purple-500 cursor-pointer h-1 rounded"
                            />
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              )}

              {/* REPRESENTATION: VISUAL */}
              {activeRepresentation.representation_type === 'Visual' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Visual Representation</span>
                    <h3 className="font-bold text-white text-lg">Interactive Multimedia & Diagram</h3>
                    <p className="text-xs text-gray-400">Analyze structural models alongside curated pedagogical video lectures.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 items-start">
                    {/* YouTube Video Player Embed */}
                    {activeRepresentation.content_data.youtube_embed_url && (
                      <div className="glass rounded-xl overflow-hidden border border-white/10 aspect-video bg-black/40 shadow-lg">
                        <iframe
                          src={activeRepresentation.content_data.youtube_embed_url}
                          title="Pedagogical Video Tutorial"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-none"
                        />
                      </div>
                    )}

                    {/* Structural Diagram block */}
                    <div className="flex flex-col justify-center items-center glass p-5 rounded-xl bg-black/30 border border-white/5 overflow-y-auto max-h-[220px]">
                      <span className="text-[9px] font-mono text-gray-500 uppercase self-start mb-2">Model Blueprint</span>
                      <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-lg p-3.5 font-mono text-[10px] text-purple-300 text-left whitespace-pre-wrap leading-normal">
                        {activeRepresentation.content_data.diagram_markdown || "No diagram available."}
                      </div>
                    </div>
                  </div>

                  {activeRepresentation.content_data.chart_data && (
                    <div className="h-44 flex items-center justify-center mt-2 border-t border-white/5 pt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={activeRepresentation.content_data.chart_data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey="step" stroke="#4b5563" fontSize={9} />
                          <YAxis stroke="#4b5563" fontSize={9} />
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', fontSize: 10 }} />
                          <Line type="monotone" name="CWND Curve" dataKey="cwnd" stroke="#8b5cf6" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}

              {/* REPRESENTATION: ARTICLE */}
              {activeRepresentation.representation_type === 'Article' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Theoretical Deep Dive</span>
                    <h3 className="font-bold text-white text-lg">Documentation Article</h3>
                  </div>

                  <div className="flex-1 text-left prose prose-invert max-w-none text-xs text-gray-300 space-y-4 my-4 leading-relaxed overflow-y-auto max-h-[350px] pr-2">
                    {activeRepresentation.content_data.markdown_content.split('\n').map((line: string, index: number) => {
                      if (line.startsWith('# ')) {
                        return <h2 key={index} className="text-lg font-bold text-white mt-4 border-b border-white/5 pb-1">{line.replace('# ', '')}</h2>;
                      } else if (line.startsWith('## ')) {
                        return <h3 key={index} className="text-sm font-bold text-purple-400 mt-3">{line.replace('## ', '')}</h3>;
                      } else if (line.startsWith('### ')) {
                        return <h4 key={index} className="text-xs font-bold text-white mt-2">{line.replace('### ', '')}</h4>;
                      } else if (line.startsWith('- ')) {
                        return <li key={index} className="ml-4 list-disc">{line.replace('- ', '')}</li>;
                      } else if (line.trim() !== '') {
                        return <p key={index} className="my-1.5">{line}</p>;
                      }
                      return null;
                    })}
                  </div>
                </div>
              )}

              {/* REPRESENTATION: EXERCISE */}
              {activeRepresentation.representation_type === 'Exercise' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Self-Assessment</span>
                    <h3 className="font-bold text-white text-lg">Guided Practice Exercises</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{activeRepresentation.content_data.scenario}</p>
                  </div>

                  <div className="flex-1 space-y-6 my-4 overflow-y-auto max-h-[300px] pr-2">
                    {activeRepresentation.content_data.steps.map((step: any, index: number) => {
                      const isCorrectAnswer = exerciseAnswers[index] === step.correct_answer;
                      const hasSubmitted = exerciseSubmitted[index];
                      return (
                        <div key={index} className="glass p-4 rounded-xl border border-white/5 text-left space-y-3.5">
                          <h4 className="font-semibold text-white text-xs leading-normal">
                            <span className="text-purple-400 font-bold mr-1">Q{index + 1}.</span>
                            {step.question}
                          </h4>
                          
                          <div className="space-y-2.5">
                            {step.options.map((opt: string) => {
                              const isSelected = exerciseAnswers[index] === opt;
                              return (
                                <button
                                  key={opt}
                                  disabled={hasSubmitted}
                                  onClick={() => setExerciseAnswers(prev => ({ ...prev, [index]: opt }))}
                                  className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-all ${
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

                          {!hasSubmitted ? (
                            <button
                              onClick={() => setExerciseSubmitted(prev => ({ ...prev, [index]: true }))}
                              disabled={!exerciseAnswers[index]}
                              className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[10px] transition-all disabled:opacity-30"
                            >
                              Submit Checkpoint
                            </button>
                          ) : (
                            <div className={`p-3 rounded-lg text-[11px] leading-relaxed border ${
                              isCorrectAnswer 
                                ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-400' 
                                : 'bg-red-500/15 border-red-500/20 text-red-400'
                            }`}>
                              <span className="font-bold block mb-1">
                                {isCorrectAnswer ? '✓ Correct Solution' : '✗ Incorrect Answer'}
                              </span>
                              {step.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* REPRESENTATION: RECALL */}
              {activeRepresentation.representation_type === 'Recall' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Memory Calibration</span>
                    <h3 className="font-bold text-white text-lg">Active Recall Cards</h3>
                    <p className="text-xs text-gray-400">Trigger memory retrieval. Click a card to reveal its solution.</p>
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                    {activeRepresentation.content_data.cards.map((card: any, index: number) => {
                      const isRevealed = revealCardIdx === index;
                      return (
                        <div
                          key={index}
                          onClick={() => {
                            incrementInteractionCount();
                            setRevealCardIdx(isRevealed ? null : index);
                          }}
                          className={`glass p-5 rounded-xl border cursor-pointer hover:border-purple-500/30 transition-all flex flex-col justify-between min-h-[160px] select-none text-left ${
                            isRevealed ? 'border-purple-500 bg-purple-500/5' : 'border-white/5'
                          }`}
                        >
                          <div>
                            <span className="text-[9px] font-mono text-gray-500 uppercase">Card 0{index + 1}</span>
                            <h4 className="font-bold text-white text-xs leading-normal mt-1">{card.question}</h4>
                          </div>
                          
                          <div className="mt-4 pt-2 border-t border-white/5">
                            {isRevealed ? (
                              <p className="text-[11px] text-gray-300 leading-relaxed font-medium animate-in fade-in duration-200">{card.answer}</p>
                            ) : (
                              <span className="text-[10px] text-purple-400 font-semibold flex items-center space-x-1">
                                <Eye className="w-3.5 h-3.5" />
                                <span>Reveal solution card</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* REPRESENTATION: MINDMAP */}
              {activeRepresentation.representation_type === 'MindMap' && (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Concept Hierarchy</span>
                    <h3 className="font-bold text-white text-lg">Topic Mind Map</h3>
                    <p className="text-xs text-gray-400">Trace subconcept dependencies from root variables.</p>
                  </div>

                  <div className="flex-1 overflow-x-auto py-6 my-4 border border-white/5 rounded-xl bg-black/20">
                    <div className="min-w-[600px] flex flex-col items-center space-y-8">
                      <div className="px-5 py-2.5 rounded-xl bg-purple-600 border border-purple-400 text-white font-bold text-xs shadow-lg shadow-purple-600/10">
                        {activeRepresentation.content_data.root}
                      </div>
                      
                      <div className="flex justify-center gap-6 flex-wrap">
                        {activeRepresentation.content_data.nodes.map((node: any) => {
                          if (node.parent !== 'root') return null;
                          return (
                            <div key={node.id} className="glass p-4 rounded-xl border border-white/10 w-44 space-y-1 text-left">
                              <h4 className="font-bold text-white text-xs">{node.label}</h4>
                              <p className="text-[10px] text-gray-500 leading-normal">{node.details}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* In-tab Satisfaction feedback */}
              <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <span className="text-gray-400 text-[11px]">Rate the effectiveness of this representation type:</span>
                <div className="flex items-center space-x-1.5">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => handleFeedback(val / 5)}
                      className={`w-6 h-6 rounded flex items-center justify-center font-bold text-[10px] border transition-all ${
                        feedbackVal === val / 5
                          ? 'bg-purple-600 border-purple-500 text-white shadow-md'
                          : 'bg-white/5 border-white/5 text-gray-400 hover:text-white'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                  {feedbackSuccess && (
                    <span className="text-emerald-400 font-semibold text-[10px] ml-2 flex items-center space-x-0.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>Ingested</span>
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* SIDE BAR METRICS PANEL */}
        <div className="space-y-6 lg:col-span-1">
          {/* Link to Quiz */}
          <div className="glass p-5 rounded-2xl border border-purple-500/20 bg-purple-500/5 text-left space-y-4 glow-indigo">
            <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-purple-400 animate-pulse" />
              <span>Assessment Sandbox</span>
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Ready to verify knowledge mastery? Open the dynamic checkpoint quiz module to test conceptual retention.
            </p>
            <Link
              href={`/quiz?topic=${encodeURIComponent(currentTopicName)}`}
              className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md shadow-purple-600/10"
            >
              <span>Launch Quiz Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Telemetry diagnostics */}
          <div className="glass p-5 rounded-2xl border border-white/5 text-left space-y-4">
            <h3 className="font-bold text-white text-sm">Adaptive Status</h3>
            <div className="space-y-3.5 text-xs text-gray-400">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span>Cognitive Load:</span>
                <span className="font-mono text-gray-200">{Math.round(activeRepresentation.cognitive_load * 100)}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span>Interactivity Rating:</span>
                <span className="font-mono text-gray-200">{Math.round(activeRepresentation.interactivity * 100)}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span>Visual Density:</span>
                <span className="font-mono text-gray-200">{Math.round(activeRepresentation.visual_density * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Representation Difficulty:</span>
                <span className="font-mono text-gray-200">{Math.round(activeRepresentation.difficulty * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LearnPage() {
  return (
    <React.Suspense fallback={
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm">Instantiating Pedagogical Sandbox...</span>
      </div>
    }>
      <LearnPageContent />
    </React.Suspense>
  );
}
