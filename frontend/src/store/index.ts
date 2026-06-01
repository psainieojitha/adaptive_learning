import { create } from 'zustand';

// API Base URL
const API_BASE_URL = 'http://localhost:8000/api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  token?: string;
}

export interface LearnerProfile {
  active: number;
  reflective: number;
  visual: number;
  verbal: number;
  sensing: number;
  intuitive: number;
  sequential: number;
  global: number;
}

export interface KnowledgeState {
  mastery_score: number;
  retention_score: number;
  confidence_score: number;
}

export interface Representation {
  id: number;
  topic: string;
  representation_type: string;
  visual_density: number;
  interactivity: number;
  cognitive_load: number;
  difficulty: number;
  content_data: any;
}

interface TelemetryState {
  startTime: number;
  lastActiveTime: number;
  idleTimeAccumulated: number;
  navigationJumps: number;
  interactionCount: number;
  revisits: number;
}

interface AppState {
  // Auth state
  user: User | null;
  token: string | null;
  authError: string | null;
  loading: boolean;
  
  // Onboarding state
  questions: any[];
  onboardingProfile: LearnerProfile | null;
  
  // Learning state
  currentTopicName: string;
  currentTitle: string;
  currentDescription: string;
  representations: Representation[];
  activeRepresentation: Representation | null;
  knowledgeState: KnowledgeState | null;
  
  // Telemetry trackers
  telemetry: TelemetryState;
  
  // Recommendations
  recommendations: any[];
  
  // Analytics
  studentAnalytics: any | null;
  knowledgeTrace: any | null;
  adminAnalytics: any | null;
  modelPerformance: any | null;
  
  // Actions
  init: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  fetchQuestions: () => Promise<void>;
  submitOnboarding: (answers: { question_id: number; selected_option: string }[]) => Promise<boolean>;
  fetchTopic: (topicName: string) => Promise<void>;
  setActiveRepresentationType: (type: string) => void;
  incrementNavigationJumps: () => void;
  incrementInteractionCount: () => void;
  addReflectionTime: (secs: number) => void;
  submitTelemetryEvent: (
    quizScore?: number | null,
    feedbackScore?: number | null,
    confidenceBefore?: number | null,
    confidenceAfter?: number | null
  ) => Promise<void>;
  fetchRecommendations: (topicName: string) => Promise<void>;
  fetchStudentAnalytics: () => Promise<void>;
  fetchKnowledgeTrace: () => Promise<void>;
  fetchAdminAnalytics: () => Promise<void>;
  fetchModelPerformance: () => Promise<void>;
  uploadTopicDocument: (topicName: string, file: File) => Promise<boolean>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  authError: null,
  loading: false,
  questions: [],
  onboardingProfile: null,
  currentTopicName: '',
  currentTitle: '',
  currentDescription: '',
  representations: [],
  activeRepresentation: null,
  knowledgeState: null,
  recommendations: [],
  studentAnalytics: null,
  knowledgeTrace: null,
  adminAnalytics: null,
  modelPerformance: null,
  
  telemetry: {
    startTime: 0,
    lastActiveTime: 0,
    idleTimeAccumulated: 0,
    navigationJumps: 0,
    interactionCount: 0,
    revisits: 0
  },
  
  init: () => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('api_token');
      const storedUser = localStorage.getItem('api_user');
      if (storedToken && storedUser) {
        set({ token: storedToken, user: JSON.parse(storedUser) });
      }
    }
  },
  
  register: async (name, email, password) => {
    set({ loading: true, authError: null });
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Registration failed');
      
      localStorage.setItem('api_token', data.access_token);
      const userObj = { id: data.user_id, name: data.name, email: data.email, role: data.role };
      localStorage.setItem('api_user', JSON.stringify(userObj));
      
      set({ token: data.access_token, user: userObj, loading: false });
      return true;
    } catch (err: any) {
      set({ authError: err.message, loading: false });
      return false;
    }
  },
  
  login: async (email, password) => {
    set({ loading: true, authError: null });
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Login failed');
      
      localStorage.setItem('api_token', data.access_token);
      const userObj = { id: data.user_id, name: data.name, email: data.email, role: data.role };
      localStorage.setItem('api_user', JSON.stringify(userObj));
      
      set({ token: data.access_token, user: userObj, loading: false });
      return true;
    } catch (err: any) {
      set({ authError: err.message, loading: false });
      return false;
    }
  },
  
  logout: () => {
    localStorage.removeItem('api_token');
    localStorage.removeItem('api_user');
    set({ user: null, token: null, onboardingProfile: null, studentAnalytics: null, adminAnalytics: null });
  },
  
  fetchQuestions: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/onboarding/questions`);
      const data = await res.json();
      set({ questions: data });
    } catch (err) {
      console.error('Error fetching onboarding questions:', err);
    }
  },
  
  submitOnboarding: async (answers) => {
    const { token } = get();
    if (!token) return false;
    try {
      const res = await fetch(`${API_BASE_URL}/onboarding/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers })
      });
      const data = await res.json();
      if (res.ok) {
        set({ onboardingProfile: data.profile });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error submitting onboarding:', err);
      return false;
    }
  },
  
  fetchTopic: async (topicName) => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/learning/topics/${encodeURIComponent(topicName)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({
          currentTopicName: data.topic,
          currentTitle: data.title,
          currentDescription: data.description,
          representations: data.representations,
          activeRepresentation: data.representations[0] || null,
          knowledgeState: data.knowledge_state,
          telemetry: {
            startTime: Date.now(),
            lastActiveTime: Date.now(),
            idleTimeAccumulated: 0,
            navigationJumps: 0,
            interactionCount: 0,
            revisits: 0
          }
        });
      }
    } catch (err) {
      console.error('Error fetching topic:', err);
    }
  },
  
  setActiveRepresentationType: (type) => {
    const { representations, activeRepresentation } = get();
    const next = representations.find(r => r.representation_type === type);
    if (next && next.id !== activeRepresentation?.id) {
      // Toggle jump and switch
      set(state => ({
        activeRepresentation: next,
        telemetry: {
          ...state.telemetry,
          navigationJumps: state.telemetry.navigationJumps + 1,
          interactionCount: state.telemetry.interactionCount + 1
        }
      }));
    }
  },
  
  incrementNavigationJumps: () => {
    set(state => ({
      telemetry: {
        ...state.telemetry,
        navigationJumps: state.telemetry.navigationJumps + 1
      }
    }));
  },
  
  incrementInteractionCount: () => {
    set(state => ({
      telemetry: {
        ...state.telemetry,
        interactionCount: state.telemetry.interactionCount + 1
      }
    }));
  },
  
  addReflectionTime: (secs) => {
    set(state => ({
      telemetry: {
        ...state.telemetry,
        idleTimeAccumulated: state.telemetry.idleTimeAccumulated + secs
      }
    }));
  },
  
  submitTelemetryEvent: async (quizScore, feedbackScore, confidenceBefore, confidenceAfter) => {
    const { token, activeRepresentation, telemetry } = get();
    if (!token || !activeRepresentation) return;
    
    const elapsedSeconds = (Date.now() - telemetry.startTime) / 1000;
    
    // Ingest payload
    const payload = {
      representation_id: activeRepresentation.id,
      time_spent: elapsedSeconds,
      quiz_score: quizScore !== undefined ? quizScore : null,
      feedback_score: feedbackScore !== undefined ? feedbackScore : null,
      confidence_before: confidenceBefore !== undefined ? confidenceBefore : null,
      confidence_after: confidenceAfter !== undefined ? confidenceAfter : null,
      navigation_jump_count: telemetry.navigationJumps,
      interaction_count: telemetry.interactionCount,
      reflection_time: telemetry.idleTimeAccumulated,
      content_revisit_rate: 0.0 // Managed in DB layer
    };
    
    try {
      const res = await fetch(`${API_BASE_URL}/learning/telemetry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        set({
          knowledgeState: data.knowledge_state
        });
        
        // Reset local telemetry start timer for the next segment
        set(state => ({
          telemetry: {
            ...state.telemetry,
            startTime: Date.now(),
            idleTimeAccumulated: 0,
            navigationJumps: 0,
            interactionCount: 0
          }
        }));
      }
    } catch (err) {
      console.error('Error submitting telemetry:', err);
    }
  },
  
  fetchRecommendations: async (topicName) => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/recommendations?topic=${encodeURIComponent(topicName)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ recommendations: data.recommendations });
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
    }
  },
  
  fetchStudentAnalytics: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/student/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ studentAnalytics: data });
      }
    } catch (err) {
      console.error('Error fetching student analytics:', err);
    }
  },
  
  fetchKnowledgeTrace: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/knowledge-trace`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ knowledgeTrace: data });
      }
    } catch (err) {
      console.error('Error fetching knowledge trace:', err);
    }
  },
  
  fetchAdminAnalytics: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/admin/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ adminAnalytics: data });
      }
    } catch (err) {
      console.error('Error fetching admin analytics:', err);
    }
  },
  
  fetchModelPerformance: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/analytics/model-performance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        set({ modelPerformance: data });
      }
    } catch (err) {
      console.error('Error fetching model performance:', err);
    }
  },
  
  uploadTopicDocument: async (topicName, file) => {
    const { token } = get();
    if (!token) return false;
    set({ loading: true });
    try {
      const formData = new FormData();
      formData.append('topic_name', topicName);
      formData.append('file', file);
      
      const res = await fetch(`${API_BASE_URL}/learning/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        set({
          currentTopicName: data.topic,
          currentTitle: data.title,
          currentDescription: data.description,
          representations: data.representations,
          activeRepresentation: data.representations[0] || null,
          knowledgeState: data.knowledge_state,
          telemetry: {
            startTime: Date.now(),
            lastActiveTime: Date.now(),
            idleTimeAccumulated: 0,
            navigationJumps: 0,
            interactionCount: 0,
            revisits: 0
          },
          loading: false
        });
        return true;
      }
      set({ loading: false });
      return false;
    } catch (err) {
      console.error('Error uploading topic document:', err);
      set({ loading: false });
      return false;
    }
  }
}));
