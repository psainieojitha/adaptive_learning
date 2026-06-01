'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { Brain, User as UserIcon, LogOut, LayoutDashboard, Compass, LineChart, Network, Settings, LogIn, UserPlus } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, init, logout, login, register, authError } = useStore();
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  
  // Auth Form Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    init();
  }, [init]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let success = false;
    if (isRegister) {
      success = await register(name, email, password);
    } else {
      success = await login(email, password);
    }
    
    if (success) {
      setShowAuthModal(false);
      setName('');
      setEmail('');
      setPassword('');
      router.push('/dashboard');
    }
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Topic Learning', path: '/learn', icon: Compass },
    { label: 'Telemetry', path: '/telemetry', icon: LineChart },
    { label: 'Bandit Recommendations', path: '/recommendations', icon: Compass },
    { label: 'Knowledge Graph', path: '/knowledge', icon: Network },
    { label: 'Admin Analytics', path: '/admin', icon: Settings },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-white/5 bg-[#030712]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
      {/* Brand Logo */}
      <Link href="/" className="flex items-center space-x-2 text-white font-bold text-lg hover:opacity-90 transition-opacity">
        <Brain className="w-6 h-6 text-purple-500 animate-pulse" />
        <span className="bg-gradient-to-r from-violet-400 to-indigo-300 bg-clip-text text-transparent">AdaptivePedagogy</span>
        <span className="text-[10px] text-purple-400 border border-purple-500/30 px-1.5 py-0.5 rounded font-mono uppercase bg-purple-500/10">MVP</span>
      </Link>

      {/* Nav Options */}
      {token && (
        <div className="hidden md:flex items-center space-x-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-lg shadow-purple-500/5'
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Authentication controls */}
      <div className="flex items-center space-x-3">
        {token && user ? (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 border border-white/5 bg-white/5 rounded-lg px-3 py-1.5">
              <UserIcon className="w-3.5 h-3.5 text-purple-400" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold text-gray-200 leading-none">{user.name}</span>
                <span className="text-[9px] text-gray-500 leading-none mt-1 capitalize">{user.role}</span>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setIsRegister(false);
                setShowAuthModal(true);
              }}
              className="flex items-center space-x-1 px-4 py-2 rounded-lg text-xs font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log In</span>
            </button>
            <button
              onClick={() => {
                setIsRegister(true);
                setShowAuthModal(true);
              }}
              className="flex items-center space-x-1 px-4 py-2 rounded-lg text-xs font-medium bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 hover:shadow-purple-600/30 transition-all border border-purple-500/30"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          </div>
        )}
      </div>

      {/* Modal Dialog */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm glass rounded-2xl border border-white/10 p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-white mb-2 text-gradient">
              {isRegister ? 'Create Researcher Account' : 'Welcome Back'}
            </h3>
            <p className="text-xs text-gray-400 mb-6">
              {isRegister 
                ? 'Join the platform to discover optimal educational representations.' 
                : 'Sign in to access your customized adaptive learning trajectory.'}
            </p>
            
            {authError && (
              <div className="mb-4 text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-2.5 rounded-lg">
                {authError}
              </div>
            )}
            
            <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
              {isRegister && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                />
              </div>
              
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1.5">Security Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                />
              </div>
              
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20 transition-all border border-purple-500/30 mt-2"
              >
                {isRegister ? 'Complete Onboarding Signup' : 'Authenticate Credentials'}
              </button>
            </form>
            
            <div className="mt-6 text-center text-xs text-gray-500">
              {isRegister ? 'Already registered?' : 'First time here?'}
              <button
                onClick={() => {
                  setIsRegister(!isRegister);
                }}
                className="text-purple-400 hover:underline font-semibold ml-1.5"
              >
                {isRegister ? 'Log In' : 'Sign Up'}
              </button>
            </div>
            
            <button
              onClick={() => {
                setShowAuthModal(false);
                setName('');
                setEmail('');
                setPassword('');
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-lg font-mono leading-none"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
