import React, { useState, useEffect } from 'react';
import { supabase, type Profile, type Organization } from './lib/supabase';
import { Layout } from './components/Layout';
import { AdminDashboard } from './components/AdminDashboard';
import { OwnerDashboard } from './components/OwnerDashboard';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { Auth } from './components/Auth';
import { Loader2, AlertCircle } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        if (session) fetchProfile(session.user.id);
        else setLoading(false);
      }).catch(err => {
        console.error('Supabase session error:', err);
        setError(err.message);
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (session) fetchProfile(session.user.id);
        else {
          setProfile(null);
          setOrg(null);
          setLoading(false);
        }
      });

      return () => subscription.unsubscribe();
    } catch (err: any) {
      console.error('Supabase init error:', err);
      setError(err.message);
      setLoading(false);
    }
  }, []);

  async function fetchProfile(userId: string) {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      if (profileData.org_id) {
        const { data: orgData, error: orgError } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', profileData.org_id)
          .single();
        
        if (orgError) throw orgError;
        setOrg(orgData);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-white p-4">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center shadow-2xl">
          <div className="h-16 w-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Configuration Required</h1>
          <p className="text-zinc-400 mb-8 leading-relaxed">
            {error}
          </p>
          <div className="bg-black/30 rounded-lg p-4 text-left text-xs font-mono text-zinc-500 mb-8">
            <p>1. Open the Secrets panel</p>
            <p>2. Add VITE_SUPABASE_URL</p>
            <p>3. Add VITE_SUPABASE_ANON_KEY</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-all"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  if (!profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Profile Not Found</h1>
          <p className="text-zinc-400">Please contact support if this persists.</p>
          <button 
            onClick={() => supabase.auth.signOut()}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 hover:bg-emerald-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  // Check if organization is active for non-admins
  const isOrgActive = profile.role === 'admin' || (org && org.status === 'active');
  const isPending = org && org.status === 'pending';

  return (
    <Layout profile={profile} org={org}>
      {profile.role === 'admin' && <AdminDashboard />}
      
      {profile.role === 'owner' && (
        isOrgActive ? (
          <OwnerDashboard org={org!} />
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 rounded-full bg-amber-500/10 p-4 text-amber-500">
              <Loader2 className="h-12 w-12 animate-spin" />
            </div>
            <h1 className="text-3xl font-bold text-white">
              {isPending ? 'Account Pending Verification' : 'Account Inactive'}
            </h1>
            <p className="mt-4 max-w-md text-zinc-400">
              {isPending 
                ? "Your organization is currently being reviewed. Access will be granted once your manual payment (£83,000/year) is confirmed by our treasury team."
                : "Your account is currently inactive. Please contact your account manager to resolve billing issues."}
            </p>
            <div className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
              <h3 className="font-semibold text-white">Payment Details</h3>
              <p className="mt-2 text-sm text-zinc-400">Invoice Reference: {org?.invoice_number || 'TBD'}</p>
              <p className="text-sm text-zinc-400">Last Payment: {org?.last_payment_date ? new Date(org.last_payment_date).toLocaleDateString() : 'None'}</p>
            </div>
          </div>
        )
      )}

      {profile.role === 'employee' && (
        isOrgActive ? (
          <EmployeeDashboard profile={profile} org={org!} />
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <h1 className="text-3xl font-bold text-white">Access Restricted</h1>
            <p className="mt-4 max-w-md text-zinc-400">
              Your company's Trainify AI access is currently suspended. Please contact your HR department.
            </p>
          </div>
        )
      )}
    </Layout>
  );
}
