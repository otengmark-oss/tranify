import React, { useState, useEffect } from 'react';
import { supabase, type Organization, type Document } from '../lib/supabase';
import { 
  Upload, 
  FileText, 
  Users, 
  ShieldAlert, 
  CheckCircle, 
  Plus,
  Trash2,
  ExternalLink,
  BarChart3,
  Search
} from 'lucide-react';
import { formatDate, cn } from '../lib/utils';

interface OwnerDashboardProps {
  org: Organization;
}

export function OwnerDashboard({ org }: OwnerDashboardProps) {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDocs();
  }, []);

  async function fetchDocs() {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('org_id', org.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocs(data || []);
    } catch (error) {
      console.error('Error fetching docs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // In a real app, we'd upload to Supabase Storage and process with RAG
      // For this demo, we'll simulate adding a document record
      const { error } = await supabase
        .from('documents')
        .insert({
          org_id: org.id,
          name: file.name,
          content: "Simulated RAG content for " + file.name
        });

      if (error) throw error;
      fetchDocs();
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Business Overview</h1>
          <p className="text-zinc-400 mt-1">Manage your enterprise knowledge and track employee compliance.</p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer transition-all">
            <Upload className="h-4 w-4" />
            {uploading ? 'Processing...' : 'Upload Policy'}
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
          <button className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700 transition-all">
            <Plus className="h-4 w-4" />
            Invite Employee
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">42</p>
              <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Total Employees</p>
            </div>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 w-3/4"></div>
          </div>
          <p className="text-xs text-zinc-500 mt-2">75% active this month</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">89%</p>
              <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Compliance Score</p>
            </div>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 w-[89%]"></div>
          </div>
          <p className="text-xs text-zinc-500 mt-2">+12% from last quarter</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">3</p>
              <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Risk Alerts</p>
            </div>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 w-1/4"></div>
          </div>
          <p className="text-xs text-zinc-500 mt-2">Requires manager review</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Knowledge Vault */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-500" />
              Knowledge Vault
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-2 h-4 w-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search policies..." 
                className="bg-zinc-800 border-none rounded-lg pl-9 pr-4 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500 w-48"
              />
            </div>
          </div>
          
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 divide-y divide-zinc-800">
            {docs.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="h-12 w-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">No documents uploaded yet.</p>
                <p className="text-xs text-zinc-600 mt-1">Upload PDFs or DOCs to train your AI.</p>
              </div>
            ) : (
              docs.map((doc) => (
                <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-zinc-800/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-500">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{doc.name}</p>
                      <p className="text-xs text-zinc-500">Uploaded {formatDate(doc.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-white">
                      <ExternalLink className="h-4 w-4" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            Recent Training
          </h3>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
            {[
              { user: 'Sarah Jenkins', score: 94, scenario: 'GDPR Compliance', time: '2h ago' },
              { user: 'Michael Chen', score: 78, scenario: 'Customer Conflict', time: '5h ago' },
              { user: 'Emma Wilson', score: 88, scenario: 'Sales Objection', time: '1d ago' },
            ].map((activity, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-400">
                    {activity.user.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">{activity.user}</p>
                    <p className="text-[10px] text-zinc-500">{activity.scenario}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-xs font-bold",
                    activity.score >= 90 ? "text-emerald-500" : "text-amber-500"
                  )}>{activity.score}%</p>
                  <p className="text-[10px] text-zinc-600">{activity.time}</p>
                </div>
              </div>
            ))}
            <button className="w-full py-2 text-xs font-medium text-zinc-400 hover:text-white border-t border-zinc-800 mt-2 transition-colors">
              View All Performance
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
