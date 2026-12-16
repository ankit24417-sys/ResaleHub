'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  useAuth,
  getWorkspaceHomeForRole,
  getWorkspaceLabelForRole,
} from '@/context/AuthContext';
import {
  ShieldCheck,
  LogIn,
  LogOut,
  ChevronDown,
  Building2,
  PlusCircle,
  Briefcase,
  Calculator,
  BookOpen,
} from 'lucide-react';
import { InstallAppModal } from './InstallAppModal';

interface NavMenuEntry {
  id: string;
  label: string;
  href: string;
}

const NAV_MENU: NavMenuEntry[] = [
  { id: 'buyers', label: 'Buyers', href: '/buyers' },
  { id: 'sellers', label: 'Sellers', href: '/sellers' },
  { id: 'franchisors', label: 'Franchisors', href: '/franchisors' },
  { id: 'consultants', label: 'Consultants', href: '/consultants' },
  { id: 'resources', label: 'Resources', href: '/resources' },
];

export const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const userDropdownRef = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    if (
      pathname.startsWith('/seller/') ||
      pathname.startsWith('/franchisor/') ||
      pathname.startsWith('/consultant/') ||
      pathname.startsWith('/listings/') ||
      pathname === '/admin' ||
      pathname.startsWith('/admin/') ||
      pathname.startsWith('/dashboard/')
    ) {
      router.push('/');
    }
  };

  useEffect(() => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    setInstallModalOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (userDropdownRef.current && !userDropdownRef.current.contains(target)) {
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

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <>
      <nav className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-white/10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="ResaleHub home">
            <img
              src="/assets/images/logo.png?v=2"
              alt="ResaleHub"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
            <span className="font-heading text-lg font-semibold tracking-tight text-white">
              Resale<span className="text-amber-400">Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation — shifted right near action controls */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-7 lg:ml-auto lg:mr-3 xl:mr-5 text-sm text-slate-300">
            {NAV_MENU.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'text-amber-300 transition-colors'
                      : 'hover:text-white transition-colors'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                {user.role === 'admin' ? (
                  <Link
                    href="/admin"
                    className="hidden lg:inline-flex items-center gap-1.5 h-[36px] rounded-full border border-amber-400/50 bg-amber-400/15 px-4 text-sm font-semibold text-amber-300 hover:bg-amber-400/25 hover:text-amber-200 transition-colors whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Admin Panel</span>
                  </Link>
                ) : (
                  user.role !== 'buyer' && (
                    <Link
                      href={getWorkspaceHomeForRole(user.role)}
                      className="hidden lg:inline-flex items-center h-[36px] rounded-full border border-white/20 px-4 text-sm font-medium text-slate-200 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap"
                    >
                      {getWorkspaceLabelForRole(user.role)}
                    </Link>
                  )
                )}

                {user.role !== 'admin' && !pathname.startsWith('/admin') && (
                  <button
                    type="button"
                    onClick={() => setInstallModalOpen(true)}
                    className="rh-press inline-flex items-center gap-2 h-[36px] rounded-full bg-amber-500 px-4 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                  >
                    <svg
                      className="h-4 w-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
                    </svg>
                    <span>Install App</span>
                  </button>
                )}

                <div className="relative hidden lg:block" ref={userDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    aria-expanded={userDropdownOpen}
                    aria-label={`${user.name} account menu`}
                    className="inline-flex items-center gap-2 h-[36px] rounded-full border border-white/20 bg-white/5 px-3.5 text-sm font-medium text-white hover:border-amber-400/60 transition-colors whitespace-nowrap"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase shrink-0">
                      {user.name.charAt(0)}
                    </span>
                    <span className="truncate max-w-[84px] leading-none">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2.5 w-64 rounded-2xl border border-white/15 bg-slate-950 py-2 shadow-2xl z-50 panel-reveal">
                      <div className="px-4 py-3 border-b border-white/10">
                        <p className="text-xs font-semibold uppercase tracking-wider text-white">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{user.email}</p>
                        <span className="mt-2 inline-flex items-center rounded-full bg-amber-400/10 border border-amber-400/30 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-amber-300">
                          {user.role} Account
                        </span>
                      </div>

                      <div className="py-1">
                        {user.role === 'buyer' && (
                          <Link
                            href="/buyers#buyer-tools"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                          >
                            <Calculator className="w-4 h-4 text-amber-300" />
                            SBA &amp; DSCR Calculator
                          </Link>
                        )}
                        {user.role === 'seller' && (
                          <>
                            <Link
                              href="/seller/offers"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <Briefcase className="w-4 h-4 text-amber-300" />
                              Review Purchase Offers (LOIs)
                            </Link>
                            <Link
                              href="/seller/create"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <PlusCircle className="w-4 h-4 text-amber-300" />
                              Seller Listing Studio
                            </Link>
                          </>
                        )}
                        {user.role === 'franchisor' && (
                          <Link
                            href="/franchisor/dashboard"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-amber-300" />
                            Franchisor Transfer Queue
                          </Link>
                        )}
                        {user.role === 'admin' && (
                          <>
                            <Link
                              href="/admin"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-amber-300 hover:bg-white/5 hover:text-amber-200 transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4 text-amber-300" />
                              Admin Panel
                            </Link>
                            <Link
                              href="/franchisor/dashboard"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4 text-slate-400" />
                              Franchisor Transfer Queue
                            </Link>
                            <Link
                              href="/consultant/dashboard"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <Briefcase className="w-4 h-4 text-slate-400" />
                              Advisor Co-Op Portal
                            </Link>
                            <Link
                              href="/seller/create"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <PlusCircle className="w-4 h-4 text-slate-400" />
                              Create Blind Listing
                            </Link>
                          </>
                        )}
                        {user.role === 'consultant' && (
                          <>
                            <Link
                              href="/consultant/dashboard"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <Briefcase className="w-4 h-4 text-amber-300" />
                              Advisor Co-Op Portal
                            </Link>
                            <Link
                              href="/seller/create"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              <PlusCircle className="w-4 h-4 text-amber-300" />
                              Refer Blind Listing
                            </Link>
                          </>
                        )}
                        <Link
                          href="/#listings"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                        >
                          <Building2 className="w-4 h-4 text-slate-400" />
                          Browse Blind Resales
                        </Link>
                        <Link
                          href="/resources"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                        >
                          <BookOpen className="w-4 h-4 text-slate-400" />
                          M&amp;A Guides &amp; NDA Terms
                        </Link>
                      </div>

                      <div className="border-t border-white/10 pt-1">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/60 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`rh-press hidden lg:inline-flex items-center gap-2 h-[36px] rounded-full border px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                    pathname === '/login'
                      ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                      : 'border-white/25 bg-white/[0.06] text-white hover:border-amber-400/70 hover:bg-white/10'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Login</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setInstallModalOpen(true)}
                  className="rh-press inline-flex items-center gap-2 h-[36px] rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
                  </svg>
                  <span>Install App</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rh-nav-toggle lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10 transition-colors"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="rh-nav-panel lg:hidden border-t border-white/10 bg-slate-950 mobile-nav-drawer overflow-y-auto panel-reveal">
            <div className="flex flex-col px-5 sm:px-8 py-4 text-slate-200">
              {NAV_MENU.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`block w-full py-3 border-b border-white/5 transition-colors ${
                      active ? 'text-amber-300 font-medium' : 'hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href="/#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-3 border-b border-white/5 hover:text-white transition-colors"
              >
                Contact
              </Link>

              {isAuthenticated && user ? (
                <div className="pt-4 space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <p className="text-sm font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                    <span className="mt-1 inline-block font-mono text-[11px] uppercase tracking-wider text-amber-300">
                      {user.role} Account
                    </span>
                  </div>

                  {user.role === 'admin' ? (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 w-full rounded-full border border-amber-400/50 bg-amber-400/15 px-4 py-2.5 text-sm font-semibold text-amber-300"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </Link>
                  ) : (
                    user.role !== 'buyer' && (
                      <Link
                        href={getWorkspaceHomeForRole(user.role)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-center w-full rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        {getWorkspaceLabelForRole(user.role)}
                      </Link>
                    )
                  )}

                  {user.role === 'buyer' && (
                    <Link
                      href="/buyers#buyer-tools"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center w-full rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      SBA &amp; DSCR Calculator
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full py-2.5 text-center text-sm font-medium text-rose-300"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="pt-4">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full rounded-full border border-white/25 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white hover:border-amber-400/60 transition-colors"
                  >
                    <LogIn className="w-4 h-4 text-amber-300" />
                    <span>Login</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </>
  );
};
