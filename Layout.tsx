import React, { ReactNode } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ShieldCheck, 
  Settings, 
  LogOut, 
  Briefcase,
  BarChart3,
  FileText
} from 'lucide-react';
import { supabase, type Profile, type Organization } from '../lib/supabase';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: ReactNode;
  profile: Profile;
  org: Organization | null;
}

export function Layout({ children, profile, org }: LayoutProps) {
  const navItems = [
    { 
      label: 'Dashboard', 
      icon: LayoutDashboard, 
      href: '#', 
      roles: ['admin', 'owner', 'employee'] 
    },
    { 
      label: 'Knowledge Vault', 
      icon: BookOpen, 
      href: '#', 
      roles: ['owner'] 
    },
    { 
      label: 'Training Center', 
      icon: Briefcase, 
      href: '#', 
      roles: ['employee'] 
    },
    { 
      label: 'Team Performance', 
      icon: Users, 
      href: '#', 
      roles: ['owner'] 
    },
    { 
      label: 'Compliance', 
      icon: ShieldCheck, 
      href: '#', 
      roles: ['admin', 'owner'] 
    },
    { 
      label: 'Organizations', 
      icon: BarChart3, 
      href: '#', 
      roles: ['admin'] 
    },
    { 
      label: 'Invoices', 
      icon: FileText, 
      href: '#', 
      roles: ['admin'] 
    },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(profile.role));

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-zinc-100">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-[#0d0d0d] p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-10">
          <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white">T</div>
          <span className="text-xl font-bold tracking-tight text-white">TRAINIFY AI</span>
        </div>

        <nav className="flex-1 space-y-1">
          {filteredNav.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-zinc-800">
          <div className="flex items-center gap-3 px-3 py-2 mb-4">
            <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
              {profile.email[0].toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden text-ellipsis">
              <p className="text-sm font-medium text-white truncate">{profile.email}</p>
              <p className="text-xs text-zinc-500 capitalize">{profile.role}</p>
            </div>
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-zinc-800 bg-[#0d0d0d]/50 backdrop-blur-sm px-8 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-sm font-medium text-zinc-400">
            {profile.role === 'admin' ? 'SuperAdmin Command Center' : org?.name || 'Trainify AI'}
          </h2>
          <div className="flex items-center gap-4">
            {profile.role === 'owner' && (
              <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-500 border border-emerald-500/20">
                <ShieldCheck className="h-3 w-3" />
                Enterprise Active
              </div>
            )}
            <button className="rounded-full bg-zinc-800 p-2 text-zinc-400 hover:text-white transition-colors">
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
