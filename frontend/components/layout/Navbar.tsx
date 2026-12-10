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
  Menu,
  X,
  LogOut,
  ChevronDown,
  Building2,
  PlusCircle,
  Briefcase,
  Calculator,
  BookOpen,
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
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    if (
      pathname.startsWith('/seller/') ||
      pathname.startsWith('/franchisor/') ||
      pathname.startsWith('/consultant/') ||
      pathname.startsWith('/listings/') ||
      pathname.startsWith('/dashboard/')
    ) {
      router.push('/');
    }
  };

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
    <header className="sticky top-0 z-50 w-full bg-folio-vault border-b border-folio-goldBorder/35 shadow-md">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-14 sm:h-16">
          {/* Brand Logo */}
          <Link href="/" className="inline-flex items-center gap-2.5 group shrink-0">
            <img
              src="/assets/images/logo.png"
              alt="ResaleHub Logo"
              width={26}
              height={26}
              className="w-6 h-6 sm:w-[26px] sm:h-[26px] object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
                    <span className="font-display font-extrabold text-[19px] sm:text-[21px] tracking-[-0.02em] text-white leading-none whitespace-nowrap">
              Resale<span className="text-folio-goldInk">Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation & Auth */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-7">
            <nav aria-label="Primary Navigation" className="flex items-center gap-5 xl:gap-7">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative py-5 text-xs font-bold uppercase tracking-[0.09em] whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'text-folio-goldInk'
                        : 'text-folio-vaultMuted hover:text-white'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-folio-goldInk" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 pl-4 xl:pl-5 border-l border-folio-vaultRule">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2.5">
                  <Link
                    href={getWorkspaceHomeForRole(user.role)}
                    className="inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.07em] whitespace-nowrap transition-colors shadow-sm"
                  >
                    {getWorkspaceLabelForRole(user.role)}
                  </Link>

                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      aria-expanded={userDropdownOpen}
                      className="flex items-center gap-2.5 pl-2.5 pr-3.5 py-1.5 rounded-sm border border-folio-vaultRule hover:border-folio-clearanceInk bg-folio-vaultSurface/80 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-sm bg-folio-vault border border-folio-goldBorder/50 text-folio-goldInk flex items-center justify-center font-bold text-xs uppercase">
                        {user.name.charAt(0)}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-white leading-tight truncate max-w-[110px]">
                          {user.name.split(' ')[0]}
                        </p>
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-folio-clearanceInk leading-none">
                          {user.role}
                        </span>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-folio-vaultMuted" />
                    </button>

                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-folio-vault rounded-md shadow-xl border border-folio-vaultRule py-2 z-50">
                        <div className="px-4 py-3 border-b border-folio-vaultRule">
                          <p className="text-xs font-bold uppercase text-white tracking-wider">
                            {user.name}
                          </p>
                          <p className="text-xs text-folio-vaultMuted truncate">{user.email}</p>
                          <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-bold bg-folio-clearance/25 text-folio-clearanceInk uppercase tracking-wider border border-folio-clearanceInk/35">
                            {user.role} Account
                          </span>
                        </div>

                        <div className="py-1">
                          {user.role === 'buyer' && (
                            <Link
                              href="/buyers#acquisition-calculator"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                            >
                              <Calculator className="w-4 h-4 text-folio-clearanceInk" />
                              Acquisition ROI Calculator
                            </Link>
                          )}
                          {user.role === 'seller' && (
                            <>
                              <Link
                                href="/seller/offers"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                              >
                                <Briefcase className="w-4 h-4 text-folio-clearanceInk" />
                                Review Purchase Offers (LOIs)
                              </Link>
                              <Link
                                href="/seller/create"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                              >
                                <PlusCircle className="w-4 h-4 text-folio-clearanceInk" />
                                Seller Listing Studio
                              </Link>
                            </>
                          )}
                          {user.role === 'franchisor' && (
                            <Link
                              href="/franchisor/dashboard"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                            >
                              <ShieldCheck className="w-4 h-4 text-folio-clearanceInk" />
                              Franchisor Transfer Queue
                            </Link>
                          )}
                          {(user.role === 'consultant' || user.role === 'admin') && (
                            <>
                              <Link
                                href="/consultant/dashboard"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                              >
                                <Briefcase className="w-4 h-4 text-folio-clearanceInk" />
                                Advisor Co-Op Portal
                              </Link>
                              <Link
                                href="/seller/create"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                              >
                                <PlusCircle className="w-4 h-4 text-folio-clearanceInk" />
                                Refer Blind Listing
                              </Link>
                            </>
                          )}
                          <Link
                            href="/#listings-grid"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                          >
                            <Building2 className="w-4 h-4 text-folio-vaultMuted" />
                            Browse Franchise Resales
                          </Link>
                          <Link
                            href="/resources"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white"
                          >
                            <BookOpen className="w-4 h-4 text-folio-vaultMuted" />
                            M&amp;A Guides &amp; NDA Terms
                          </Link>
                        </div>

                        <div className="border-t border-folio-vaultRule pt-1">
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-950/60 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center min-h-[38px] px-4 rounded-sm border border-white/25 text-white hover:bg-white/10 font-bold text-xs uppercase tracking-[0.08em] transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center min-h-[38px] px-4 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-[0.08em] shadow-sm transition-all"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            {!isAuthenticated && (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center min-h-[36px] px-3 rounded-sm border border-white/25 text-white hover:bg-white/10 font-bold text-xs uppercase tracking-wider"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="hidden min-[480px]:inline-flex items-center justify-center min-h-[36px] px-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-sm text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-folio-clearanceInk focus-visible:outline-offset-2"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-folio-vaultRule bg-folio-vault px-4 pt-4 pb-6 space-y-3 shadow-2xl mobile-nav-drawer overflow-y-auto overscroll-contain">
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                  aria-label="Mobile Navigation"
                  className={`px-3 py-2.5 rounded-sm text-xs font-bold uppercase tracking-widest transition-colors ${
                  isActive(item.href)
                    ? 'bg-folio-vaultSurface text-folio-goldInk border border-folio-goldBorder/45'
                    : 'text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white border border-transparent'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-folio-vaultRule">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="px-3 py-2.5 bg-folio-vaultSurface border border-folio-vaultRule rounded-sm">
                  <p className="text-xs font-bold text-white uppercase">{user.name}</p>
                  <p className="text-xs text-folio-vaultMuted">{user.email}</p>
                  <span className="text-xs font-bold uppercase tracking-wider text-folio-clearanceInk">
                    Role: {user.role}
                  </span>
                </div>
                {user.role === 'buyer' && (
                  <div className="space-y-2">
                    <Link
                      href="/#listings-grid"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Browse Unlocked Resales
                    </Link>
                    <Link
                      href="/buyers#acquisition-calculator"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-sm bg-folio-vaultSurface border border-folio-vaultRule text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Acquisition ROI Calculator
                    </Link>
                  </div>
                )}
                {user.role === 'seller' && (
                  <div className="space-y-2">
                    <Link
                      href="/seller/offers"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Review Purchase Offers (LOIs)
                    </Link>
                    <Link
                      href="/seller/create"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-sm bg-folio-vaultSurface border border-folio-vaultRule text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Seller Listing Studio
                    </Link>
                  </div>
                )}
                {user.role === 'franchisor' && (
                  <Link
                    href="/franchisor/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center w-full py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                  >
                    Franchisor Transfer Queue
                  </Link>
                )}
                {(user.role === 'consultant' || user.role === 'admin') && (
                  <div className="space-y-2">
                    <Link
                      href="/consultant/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Advisor Co-Op Portal
                    </Link>
                    <Link
                      href="/seller/create"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center w-full py-2.5 rounded-sm bg-folio-vaultSurface border border-folio-vaultRule text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Refer Blind Listing
                    </Link>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-center py-2 text-xs font-bold text-rose-300 uppercase tracking-wider"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center min-h-[42px] rounded-sm border border-white/25 text-white font-bold text-xs uppercase tracking-wider"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center min-h-[42px] rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
