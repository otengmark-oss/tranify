import React, { useState, useEffect, useRef } from 'react';
import { supabase, type Profile, type Organization } from '../lib/supabase';
import { getChatResponse, gradeSession, generateScenario } from '../lib/gemini';
import { 
  Send, 
  Loader2, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Award,
  ArrowRight,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

interface SimulatorProps {
  profile: Profile;
  org: Organization;
  onComplete: () => void;
}

export function Simulator({ profile, org, onComplete }: SimulatorProps) {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [scenario, setScenario] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [context, setContext] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initSimulator();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function initSimulator() {
    setLoading(true);
    try {
      // 1. Fetch company context (docs)
      const { data: docs } = await supabase
        .from('documents')
        .select('content')
        .eq('org_id', org.id);
      
      const contextText = docs?.map(d => d.content).join('\n') || 'Standard corporate policies.';
      setContext(contextText);

      // 2. Generate initial scenario
      const generatedScenario = await generateScenario('Sales Representative', contextText);
      setScenario(generatedScenario);
      
      setMessages([{ 
        role: 'ai', 
        content: `Hi! I'm your AI trainer. Today we'll be roleplaying a specific scenario. \n\n**SCENARIO:**\n${generatedScenario}\n\nWhenever you're ready, start the conversation as the employee.` 
      }]);
    } catch (error) {
      console.error('Init error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await getChatResponse(userMsg, messages, context);
      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleFinish() {
    setIsGrading(true);
    try {
      const transcript = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
      const grade = await gradeSession(transcript, context);
      setEvaluation(grade);

      // Save session
      await supabase.from('training_sessions').insert({
        employee_id: profile.id,
        org_id: org.id,
        score: grade.score,
        ai_transcript: { messages, evaluation: grade },
        scenario_type: 'Sales Roleplay', // Should be dynamic
        completed_at: new Date().toISOString()
      });
    } catch (error) {
      console.error('Grading error:', error);
    } finally {
      setIsGrading(false);
    }
  }

  if (evaluation) {
    return (
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 mb-4">
            <Award className="h-10 w-10" />
          </div>
          <h2 className="text-4xl font-bold text-white">Simulation Complete</h2>
          <p className="text-zinc-400 mt-2">Your performance has been analyzed by Trainify AI.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
            <p className="text-sm font-medium text-zinc-500 uppercase tracking-widest mb-1">Final Score</p>
            <p className={cn(
              "text-5xl font-black",
              evaluation.score >= 80 ? "text-emerald-500" : evaluation.score >= 60 ? "text-amber-500" : "text-red-500"
            )}>{evaluation.score}</p>
            <p className="text-xs text-zinc-600 mt-2">Out of 100</p>
          </div>
          <div className="md:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h4 className="font-bold text-white flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Key Strengths
            </h4>
            <ul className="space-y-2">
              {evaluation.strengths.map((s: string, i: number) => (
                <li key={i} className="text-sm text-zinc-400 flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h4 className="font-bold text-white flex items-center gap-2 mb-3">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Areas for Improvement
            </h4>
            <ul className="space-y-2">
              {evaluation.weaknesses.map((w: string, i: number) => (
                <li key={i} className="text-sm text-zinc-400 flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h4 className="font-bold text-white flex items-center gap-2 mb-3">
              <ShieldCheck className="h-4 w-4 text-blue-500" />
              Policy Compliance
            </h4>
            {evaluation.policy_violations.length === 0 ? (
              <p className="text-sm text-emerald-500 font-medium">Perfect compliance. No violations detected.</p>
            ) : (
              <ul className="space-y-2">
                {evaluation.policy_violations.map((v: string, i: number) => (
                  <li key={i} className="text-sm text-red-400 flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0"></div>
                    {v}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-8">
          <h4 className="font-bold text-white mb-2">AI Coaching Advice</h4>
          <p className="text-zinc-300 italic leading-relaxed">"{evaluation.improvement_advice}"</p>
        </div>

        <div className="flex justify-center pt-4">
          <button 
            onClick={onComplete}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-8 py-4 text-lg font-bold text-white hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20"
          >
            Return to Dashboard
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] max-w-5xl mx-auto border border-zinc-800 rounded-2xl bg-[#0d0d0d] overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 flex items-center justify-center">
            <MessageSquare className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">AI Training Simulator</h3>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Session Active • RAG-Enabled</p>
          </div>
        </div>
        <button 
          onClick={handleFinish}
          className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-bold hover:bg-red-500 hover:text-white transition-all"
        >
          End & Grade Session
        </button>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        {messages.map((m, i) => (
          <div 
            key={i} 
            className={cn(
              "flex w-full animate-in fade-in duration-300",
              m.role === 'user' ? "justify-end" : "justify-start"
            )}
          >
            <div className={cn(
              "max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed",
              m.role === 'user' 
                ? "bg-emerald-600 text-white rounded-tr-none shadow-lg shadow-emerald-900/10" 
                : "bg-zinc-800 text-zinc-200 rounded-tl-none border border-zinc-700"
            )}>
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-zinc-800 rounded-2xl rounded-tl-none px-5 py-3 border border-zinc-700">
              <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-zinc-900/50 border-t border-zinc-800">
        <div className="relative flex items-center gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your response..."
            className="flex-1 bg-zinc-800 border-zinc-700 rounded-xl px-5 py-3 text-sm text-white focus:ring-1 focus:ring-emerald-500 transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="h-11 w-11 rounded-xl bg-emerald-600 flex items-center justify-center text-white hover:bg-emerald-700 disabled:opacity-50 transition-all shrink-0"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
        <p className="text-[10px] text-zinc-600 mt-2 text-center">
          AI is generating responses based on your company's Knowledge Vault.
        </p>
      </div>

      {isGrading && (
        <div className="absolute inset-0 bg-[#0a0a0a]/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-500 mb-4" />
          <h3 className="text-xl font-bold text-white">Analyzing Performance</h3>
          <p className="text-zinc-400 mt-2">Trainify AI is grading your session against company policies...</p>
        </div>
      )}
    </div>
  );
}
