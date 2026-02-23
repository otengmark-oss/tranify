import React, { useState, useEffect } from 'react';
import { supabase, type Organization } from '../lib/supabase';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Filter,
  MoreVertical,
  ExternalLink,
  TrendingUp,
  Users,
  Building2,
  CreditCard
} from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';

export function AdminDashboard() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    active: 0,
    pending: 0,
    revenue: 0,
    totalEmployees: 0
  });

  useEffect(() => {
    fetchOrgs();
  }, []);

  async function fetchOrgs() {
    try {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrgs(data || []);
      
      // Calculate stats
      const active = data?.filter(o => o.status === 'active').length || 0;
      const pending = data?.filter(o => o.status === 'pending').length || 0;
      const revenue = active * 83000; // Simplified calculation
      
      setStats({
        active,
        pending,
        revenue,
        totalEmployees: 0 // Would fetch from profiles
      });
    } catch (error) {
      console.error('Error fetching orgs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateOrgStatus(id: string, status: 'active' | 'inactive' | 'pending') {
    try {
      const { error } = await supabase
        .from('organizations')
        .update({ 
          status,
          last_payment_date: status === 'active' ? new Date().toISOString() : undefined
        })
        .eq('id', id);

      if (error) throw error;
      fetchOrgs();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Command Center</h1>
        <p className="text-zinc-400 mt-1">Global enterprise oversight and treasury management.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Annual Revenue', value: formatCurrency(stats.revenue), icon: TrendingUp, color: 'text-emerald-500' },
          { label: 'Active Orgs', value: stats.active, icon: Building2, color: 'text-blue-500' },
          { label: 'Pending Approval', value: stats.pending, icon: Clock, color: 'text-amber-500' },
          { label: 'Total Learners', value: '1,240', icon: Users, color: 'text-purple-500' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={stat.color}>
                <stat.icon className="h-6 w-6" />
              </div>
              <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Live</span>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-zinc-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Org Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/80">
          <h3 className="font-semibold text-white">Client Organizations</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search clients..." 
                className="bg-zinc-800 border-none rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:ring-1 focus:ring-emerald-500 w-64"
              />
            </div>
            <button className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white">
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="text-xs font-medium text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
              <th className="px-6 py-4">Organization</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Invoice Ref</th>
              <th className="px-6 py-4">Last Payment</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {orgs.map((org) => (
              <tr key={org.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-zinc-800 flex items-center justify-center font-bold text-zinc-400">
                      {org.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{org.name}</p>
                      <p className="text-xs text-zinc-500">{org.domain}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium",
                    org.status === 'active' ? "bg-emerald-500/10 text-emerald-500" :
                    org.status === 'pending' ? "bg-amber-500/10 text-amber-500" :
                    "bg-red-500/10 text-red-500"
                  )}>
                    {org.status === 'active' ? <CheckCircle2 className="h-3 w-3" /> : 
                     org.status === 'pending' ? <Clock className="h-3 w-3" /> : 
                     <XCircle className="h-3 w-3" />}
                    {org.status.charAt(0).toUpperCase() + org.status.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-400 font-mono">
                  {org.invoice_number}
                </td>
                <td className="px-6 py-4 text-sm text-zinc-400">
                  {org.last_payment_date ? formatDate(org.last_payment_date) : 'Never'}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {org.status !== 'active' && (
                      <button 
                        onClick={() => updateOrgStatus(org.id, 'active')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors"
                      >
                        Approve & Activate
                      </button>
                    )}
                    {org.status === 'active' && (
                      <button 
                        onClick={() => updateOrgStatus(org.id, 'inactive')}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-medium hover:bg-red-500 hover:text-white transition-colors"
                      >
                        Deactivate
                      </button>
                    )}
                    <button className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
