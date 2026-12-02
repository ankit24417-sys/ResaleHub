'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { RainbowButton } from '@/registry/magicui/rainbow-button';
import {
  ShieldCheck,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Building2,
  PlusCircle,
  Briefcase,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'BUYERS', href: '/buyers' },
  { label: 'SELLERS', href: '/sellers' },
  { label: 'FRANCHISORS', href: '/franchisors' },
  { label: 'CONSULTANTS', href: '/consultants' },
  { label: 'RESOURCES', href: '/resources' },
];

export const Navbar = () => {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#070a13]/95 backdrop-blur-md border-b border-blue-950/60 shadow-lg shadow-black/25 transition-all">
      <div className="w-full max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-14 sm:h-16">
          
          {/* Brand Logo */}
          <Link href="/" className="inline-flex items-center gap-2.5 group focus:outline-none shrink-0 lg:ml-4 xl:ml-6">
            <img
              src="/assets/images/logo.png"
              alt="ResaleHub Logo"
              width={26}
              height={26}
              className="w-6 h-6 sm:w-[26px] sm:h-[26px] object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-semibold text-[19px] sm:text-[21px] tracking-[-0.02em] text-white leading-none whitespace-nowrap antialiased translate-y-[0.5px] group-hover:text-white/90 transition-colors">
              ResaleHub
            </span>
          </Link>

          {/* Desktop Navigation & Auth Actions grouped cleanly on the right */}
          <div className="hidden lg:flex items-center lg:gap-7 xl:gap-9">
            <nav className="flex items-center lg:gap-5 xl:gap-7">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-[11px] xl:text-xs font-extrabold uppercase tracking-wider xl:tracking-widest whitespace-nowrap transition-all duration-200 relative py-2 ${
                      active
                        ? 'text-emerald-400'
                        : 'text-slate-200 hover:text-emerald-400'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* User Auth Pill / Action CTA */}
            <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-3 pl-3 pr-4 py-2 rounded-full border border-blue-800/60 hover:border-emerald-400/70 bg-[#0c142d] hover:bg-[#101b3d] transition-all shadow-sm"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white leading-tight truncate max-w-[120px]">
                      {user.name.split(' ')[0]}
                    </p>
                    <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest text-emerald-400">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-blue-200/70" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-[#0b132b] rounded-2xl shadow-2xl border border-blue-900/70 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b border-blue-900/60">
                      <p className="text-xs font-black uppercase text-white tracking-wider">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-300 truncate">{user.email}</p>
                      <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 uppercase tracking-widest border border-emerald-400/30">
                        {user.role} Account
                      </span>
                    </div>

                    <div className="py-1">
                      {user.role === 'seller' && (
                        <>
                          <Link
                            href="/seller/offers"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/5 hover:text-emerald-400"
                          >
                            <Briefcase className="w-4 h-4 text-emerald-400" />
                            Review Purchase Offers (LOIs)
                          </Link>
                          <Link
                            href="/seller/create"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/5 hover:text-emerald-400"
                          >
                            <PlusCircle className="w-4 h-4 text-emerald-400" />
                            Seller Listing Studio
                          </Link>
                        </>
                      )}
                      {user.role === 'franchisor' && (
                        <Link
                          href="/franchisor/dashboard"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/5 hover:text-emerald-400"
                        >
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          Franchisor Transfer Queue
                        </Link>
                      )}
                      {(user.role === 'consultant' || user.role === 'admin') && (
                        <Link
                          href="/consultant/dashboard"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/5 hover:text-emerald-400"
                        >
                          <Briefcase className="w-4 h-4 text-emerald-400" />
                          Advisor Co-Op Portal
                        </Link>
                      )}
                      <Link
                        href="/"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/5 hover:text-emerald-400"
                      >
                        <Building2 className="w-4 h-4 text-blue-200/70" />
                        Browse Franchise Resales
                      </Link>
                    </div>

                    <div className="border-t border-blue-900/60 pt-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <RainbowButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="px-4 xl:px-5 text-[11px] xl:text-xs"
                >
                  <Link href="/login">
                    Login
                  </Link>
                </RainbowButton>
                <RainbowButton
                  asChild
                  variant="black"
                  size="sm"
                  className="px-4 xl:px-5 text-[11px] xl:text-xs"
                >
                  <Link href="/login?tab=register">
                    Sign Up
                  </Link>
                </RainbowButton>
              </div>
            )}
            </div>
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex lg:hidden items-center gap-2 sm:gap-2.5 shrink-0">
            {!isAuthenticated && (
              <div className="flex items-center gap-2">
                <RainbowButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="px-3 sm:px-3.5 text-[11px]"
                >
                  <Link href="/login">
                    Login
                  </Link>
                </RainbowButton>
                <RainbowButton
                  asChild
                  variant="black"
                  size="sm"
                  className="hidden min-[480px]:inline-flex px-3 sm:px-3.5 text-[11px]"
                >
                  <Link href="/login?tab=register">
                    Sign Up
                  </Link>
                </RainbowButton>
              </div>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-blue-950/60 bg-[#070a13] px-4 pt-4 pb-6 space-y-3 shadow-2xl mobile-nav-drawer overflow-y-auto overscroll-contain">
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-widest ${
                  isActive(item.href)
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'text-slate-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-blue-950/60">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="px-3 py-2 bg-[#0d1633] border border-blue-900/50 rounded-xl">
                  <p className="text-xs font-black text-white uppercase">{user.name}</p>
                  <p className="text-[11px] text-slate-300">{user.email}</p>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                    Role: {user.role}
                  </span>
                </div>
                {user.role === 'seller' && (
                  <div className="space-y-2">
                    <Link
                      href="/seller/offers"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider"
                    >
                      Review Purchase Offers (LOIs)
                    </Link>
                    <Link
                      href="/seller/create"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-xl bg-[#0d1633] border border-blue-800/60 text-white font-extrabold text-xs uppercase tracking-wider"
                    >
                      + Create Blind Resale Listing
                    </Link>
                  </div>
                )}
                {user.role === 'franchisor' && (
                  <Link
                    href="/franchisor/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center w-full py-2.5 rounded-xl bg-[#0d1633] border border-blue-800/60 text-white font-extrabold text-xs uppercase tracking-wider"
                  >
                    Franchisor Transfer Queue
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-center py-2 text-xs font-extrabold text-rose-400 uppercase tracking-wider"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <RainbowButton asChild variant="outline" size="sm" className="w-full">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Login
                  </Link>
                </RainbowButton>
                <RainbowButton asChild variant="black" size="sm" className="w-full">
                  <Link href="/login?tab=register" onClick={() => setMobileMenuOpen(false)}>
                    Sign Up
                  </Link>
                </RainbowButton>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

