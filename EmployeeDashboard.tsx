import React, { useState, useEffect } from 'react';
import { supabase, type Profile, type Organization, type TrainingSession } from '../lib/supabase';
import { 
  Play, 
  Award, 
  History, 
  TrendingUp, 
  ChevronRight,
  Star,
  ShieldCheck,
  MessageSquare
} from 'lucide-react';
import { Simulator } from './Simulator';
import { formatDate, cn } from '../lib/utils';

interface EmployeeDashboardProps {
  profile: Profile;
  org: Organization;
}

export function EmployeeDashboard({ profile, org }: EmployeeDashboardProps) {
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  async function fetchSessions() {
    try {
      const { data, error } = await supabase
        .from('training_sessions')
        .select('*')
        .eq('employee_id', profile.id)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  }

  if (isSimulating) {
    return <Simulator profile={profile} org={org} onComplete={() => {
      setIsSimulating(false);
      fetchSessions();
    }} />;
  }

  const avgScore = sessions.length > 0 
    ? Math.round(sessions.reduce((acc, s) => acc + s.score, 0) / sessions.length)
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, {profile.email.split('@')[0]}</h1>
          <p className="text-zinc-400 mt-1">Ready to sharpen your skills with AI-driven roleplay?</p>
        </div>
        <button 
          onClick={() => setIsSimulating(true)}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 shadow-lg shadow-emerald-900/20 transition-all"
        >
          <Play className="h-4 w-4 fill-current" />
          Start New Simulation
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <Star className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{avgScore}%</p>
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Average Score</p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{sessions.length}</p>
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Certificates Earned</p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">Level 4</p>
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Skill Proficiency</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recommended Modules */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            Priority Compliance Training
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: 'GDPR Data Handling', duration: '15 min', difficulty: 'Intermediate', color: 'bg-blue-500' },
              { title: 'Anti-Bribery Policy', duration: '10 min', difficulty: 'Beginner', color: 'bg-emerald-500' },
              { title: 'Cybersecurity Basics', duration: '20 min', difficulty: 'Advanced', color: 'bg-purple-500' },
              { title: 'Workplace Ethics', duration: '12 min', difficulty: 'Beginner', color: 'bg-amber-500' },
            ].map((module, i) => (
              <div key={i} className="group rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 hover:border-emerald-500/50 transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("h-2 w-12 rounded-full", module.color)}></div>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{module.duration}</span>
                </div>
                <h4 className="font-bold text-white group-hover:text-emerald-400 transition-colors">{module.title}</h4>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-zinc-500">{module.difficulty}</span>
                  <ChevronRight className="h-4 w-4 text-zinc-600 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <History className="h-5 w-5 text-zinc-500" />
            Recent History
          </h3>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
            {sessions.length === 0 ? (
              <div className="py-8 text-center">
                <MessageSquare className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
                <p className="text-xs text-zinc-500">No sessions yet.</p>
              </div>
            ) : (
              sessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-white">{session.scenario_type}</p>
                    <p className="text-[10px] text-zinc-500">{formatDate(session.completed_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      "text-xs font-bold",
                      session.score >= 90 ? "text-emerald-500" : "text-amber-500"
                    )}>{session.score}%</p>
                  </div>
                </div>
              ))
            )}
            <button className="w-full py-2 text-xs font-medium text-zinc-400 hover:text-white border-t border-zinc-800 mt-2 transition-colors">
              View Full Transcript History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
