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
  ChevronRight,
  ChevronLeft,
  Building2,
  PlusCircle,
  Briefcase,
  Calculator,
  BookOpen,
  Download,
} from 'lucide-react';
import { InstallAppModal } from './InstallAppModal';

interface NavSubItem {
  label: string;
  desc: string;
  href: string;
}

interface NavMenuEntry {
  id: string;
  label: string;
  href: string;
  subItems?: NavSubItem[];
}

const NAV_MENU: NavMenuEntry[] = [
  {
    id: 'buyers',
    label: 'BUYERS',
    href: '/buyers',
    subItems: [
      {
        label: 'Active Blind Resales',
        desc: 'Browse anonymized, cash-flowing operational units',
        href: '/#listings-grid',
      },
      {
        label: 'Buyer Resale Services',
        desc: 'How turnkey acquisitions work from NDA to closing',
        href: '/buyers',
      },
      {
        label: 'Acquisition ROI Calculator',
        desc: 'Model 10-year SBA 7(a) debt service & DSCR ratios',
        href: '/buyers#acquisition-calculator',
      },
      {
        label: 'Franchisor Pre-Qualification',
        desc: 'Liquid capital, net worth, & FICO readiness floors',
        href: '/buyers#qualification',
      },
    ],
  },
  {
    id: 'sellers',
    label: 'SELLERS',
    href: '/sellers',
    subItems: [
      {
        label: 'Selling a Franchise',
        desc: 'Confidential exit roadmap & 4 privacy shields',
        href: '/sellers',
      },
      {
        label: 'SDE Valuation Calculator',
        desc: 'Estimate asking multiples from gross revenue & SDE',
        href: '/sellers#calculator',
      },
      {
        label: 'Seller Listing Studio',
        desc: 'Create a 5-step blind teaser & GeoJSON territory',
        href: '/seller/create',
      },
      {
        label: 'Purchase Offers (LOIs)',
        desc: 'Compare NDA-cleared buyer LOIs & cash down terms',
        href: '/seller/offers',
      },
    ],
  },
  {
    id: 'franchisors',
    label: 'FRANCHISORS',
    href: '/franchisors',
  },
  {
    id: 'consultants',
    label: 'CONSULTANTS',
    href: '/consultants',
    subItems: [
      {
        label: 'M&A Broker Co-Op Network',
        desc: '12-month non-circumvention & escrow commission split',
        href: '/consultants',
      },
      {
        label: 'Commission Split Structure',
        desc: 'Guaranteed 50/50 split schedule across deal sizes',
        href: '/consultants#splits',
      },
      {
        label: 'Advisor Co-Op Portal',
        desc: 'Manage inbound advisory leads & co-broker mandates',
        href: '/consultant/dashboard',
      },
    ],
  },
  {
    id: 'resources',
    label: 'RESOURCES',
    href: '/resources',
    subItems: [
      {
        label: 'Downloadable Guides & Reports',
        desc: 'Valuation multiples, due diligence & SBA playbooks',
        href: '/resources#resources-guides',
      },
      {
        label: 'Digital NDA v2.4 Spec',
        desc: 'Review FORM NDA-2026-FRANCHISE binding covenants',
        href: '/resources#nda-terms',
      },
      {
        label: 'Legal Transfer Documentation FAQ',
        desc: 'Asset vs. stock sale, commercial lease & FDD Item 19',
        href: '/resources#faq',
      },
    ],
  },
  {
    id: 'contact',
    label: 'CONTACT',
    href: '/#footer-contact',
  },
];

export const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDrillId, setMobileDrillId] = useState<string | null>(null);
  const [openNavId, setOpenNavId] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const navContainerRef = useRef<HTMLElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileDrillId(null);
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
    setOpenNavId(null);
    setMobileMenuOpen(false);
    setMobileDrillId(null);
    setInstallModalOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (navContainerRef.current && !navContainerRef.current.contains(target)) {
        setOpenNavId(null);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenNavId(null);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
        setMobileDrillId(null);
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
    if (href === '/' || href.startsWith('/#')) return false;
    return pathname.startsWith(href);
  };

  const activeMobileGroup = NAV_MENU.find((item) => item.id === mobileDrillId);

  return (
    <>
    <header className="sticky top-0 z-50 w-full bg-folio-vault border-b border-folio-goldBorder/35 shadow-md">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-5 xl:px-8">
        <div className="flex items-center justify-between gap-2 xl:gap-3 h-14 sm:h-16">
          {/* Brand Logo */}
          <Link href="/" className="inline-flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <img
              src="/assets/images/logo.png?v=2"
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
          <div className="hidden lg:flex items-center gap-2.5 xl:gap-6 min-w-0">
            <nav
              ref={navContainerRef}
              aria-label="Primary Navigation"
              className="flex items-center gap-2.5 xl:gap-5"
            >
              {NAV_MENU.map((item) => {
                const active = isActive(item.href);
                const isOpen = openNavId === item.id;

                if (!item.subItems) {
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setOpenNavId(null)}
                      className={`relative py-5 text-[11px] xl:text-xs font-bold uppercase tracking-[0.04em] xl:tracking-[0.08em] whitespace-nowrap transition-colors duration-150 ${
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
                }

                return (
                  <div key={item.id} className="relative">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      aria-label={`${item.label} menu`}
                      onClick={() => setOpenNavId(isOpen ? null : item.id)}
                      className={`relative py-5 inline-flex items-center gap-0.5 xl:gap-1 text-[11px] xl:text-xs font-bold uppercase tracking-[0.04em] xl:tracking-[0.08em] whitespace-nowrap transition-colors duration-150 ${
                        active || isOpen
                          ? 'text-folio-goldInk'
                          : 'text-folio-vaultMuted hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 motion-reduce:transition-none ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                      {active && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-folio-goldInk" />
                      )}
                    </button>

                    {isOpen && (
                      <div
                        role="menu"
                        aria-label={`${item.label} submenu`}
                        className="absolute left-0 top-full mt-1 w-72 bg-folio-vault rounded-md shadow-2xl border border-folio-goldBorder/40 py-2 z-50 panel-reveal"
                      >
                        {item.subItems.map((sub) => (
                          <Link
                            key={sub.href + sub.label}
                            role="menuitem"
                            href={sub.href}
                            onClick={() => setOpenNavId(null)}
                            className="block px-4 py-2.5 hover:bg-folio-vaultSurface transition-colors group"
                          >
                            <span className="block text-xs font-bold uppercase tracking-wider text-white group-hover:text-folio-goldInk transition-colors">
                              {sub.label}
                            </span>
                            <span className="block text-[11px] text-folio-vaultMuted mt-0.5 leading-snug">
                              {sub.desc}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 xl:gap-2.5 pl-2.5 xl:pl-5 border-l border-folio-vaultRule shrink-0">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  {user.role !== 'buyer' && (
                    <Link
                      href={getWorkspaceHomeForRole(user.role)}
                      className="inline-flex items-center justify-center h-[36px] px-2.5 xl:px-3.5 rounded-sm border border-white/25 text-white hover:bg-white/10 font-bold text-[11px] xl:text-xs uppercase tracking-[0.06em] xl:tracking-[0.08em] whitespace-nowrap transition-colors"
                    >
                      {getWorkspaceLabelForRole(user.role)}
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => setInstallModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 h-[36px] px-2.5 xl:px-3.5 rounded-sm bg-atrium-cta text-white font-bold text-[11px] xl:text-xs uppercase tracking-[0.06em] xl:tracking-[0.08em] whitespace-nowrap shadow-sm transition-all"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Install App</span>
                  </button>

                  <div className="relative" ref={userDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      aria-expanded={userDropdownOpen}
                      aria-label={`${user.name} account menu`}
                      className="inline-flex items-center justify-center gap-1.5 h-[36px] px-2.5 xl:px-3.5 rounded-sm border border-white/25 hover:border-folio-clearanceInk bg-folio-vaultSurface/80 text-white font-bold text-[11px] xl:text-xs uppercase tracking-[0.06em] xl:tracking-[0.08em] whitespace-nowrap transition-colors"
                    >
                      <span className="w-5 h-5 rounded-sm bg-folio-vault border border-folio-goldBorder/50 text-folio-goldInk flex items-center justify-center font-bold text-[11px] uppercase shrink-0">
                        {user.name.charAt(0)}
                      </span>
                      <span className="truncate max-w-[80px] leading-none">
                        {user.name.split(' ')[0]}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-folio-vaultMuted shrink-0" />
                    </button>

                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-folio-vault rounded-md shadow-xl border border-folio-vaultRule py-2 z-50 panel-reveal">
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
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center h-[36px] px-3 xl:px-3.5 rounded-sm border border-white/25 text-white hover:bg-white/10 font-bold text-[11px] xl:text-xs uppercase tracking-[0.06em] xl:tracking-[0.08em] whitespace-nowrap transition-colors"
                  >
                    Login
                  </Link>
                  <button
                    type="button"
                    onClick={() => setInstallModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 h-[36px] px-3 xl:px-3.5 rounded-sm bg-atrium-cta text-white font-bold text-[11px] xl:text-xs uppercase tracking-[0.06em] xl:tracking-[0.08em] whitespace-nowrap shadow-sm transition-all"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Install App</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            {!isAuthenticated && (
              <Link
                href="/login"
                className="inline-flex items-center justify-center h-[36px] px-3 rounded-sm border border-white/25 text-white hover:bg-white/10 font-bold text-xs uppercase tracking-wider"
              >
                Login
              </Link>
            )}
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="hidden min-[440px]:inline-flex items-center justify-center gap-1.5 h-[36px] px-3 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider shadow-sm whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Install App</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setMobileDrillId(null);
              }}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-sm text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-folio-clearanceInk focus-visible:outline-offset-2"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer with Horizontal Drill-Down */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute left-0 right-0 top-full z-50 border-t border-b border-folio-goldBorder/35 bg-folio-vault px-4 pt-4 pb-6 space-y-4 shadow-2xl mobile-nav-drawer overflow-y-auto overscroll-contain panel-reveal">
          {!activeMobileGroup ? (
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {NAV_MENU.map((item) => {
                if (item.subItems) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMobileDrillId(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-3 rounded-sm text-xs font-bold uppercase tracking-widest transition-colors ${
                        isActive(item.href)
                          ? 'bg-folio-vaultSurface text-folio-goldInk border border-folio-goldBorder/45'
                          : 'text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white border border-transparent'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-4 h-4 text-folio-goldInk shrink-0" />
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-3 rounded-sm text-xs font-bold uppercase tracking-widest transition-colors ${
                      isActive(item.href)
                        ? 'bg-folio-vaultSurface text-folio-goldInk border border-folio-goldBorder/45'
                        : 'text-folio-vaultMuted hover:bg-folio-vaultSurface hover:text-white border border-transparent'
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          ) : (
            <div key={activeMobileGroup.id} className="space-y-3 panel-reveal">
              <button
                type="button"
                onClick={() => setMobileDrillId(null)}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-sm bg-folio-vaultSurface border border-folio-vaultRule text-folio-goldInk text-xs font-bold uppercase tracking-wider"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Back to Main Menu</span>
              </button>

              <p className="px-3 pt-1 font-display text-xs font-extrabold uppercase tracking-wider text-folio-clearanceInk">
                {activeMobileGroup.label}
              </p>

              <div className="flex flex-col divide-y divide-folio-vaultRule border border-folio-vaultRule rounded-sm bg-folio-vaultSurface/70">
                {activeMobileGroup.subItems?.map((sub) => (
                  <Link
                    key={sub.href + sub.label}
                    href={sub.href}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setMobileDrillId(null);
                    }}
                    className="px-4 py-3 hover:bg-folio-vaultSurface transition-colors"
                  >
                    <span className="block text-xs font-bold uppercase tracking-wider text-white">
                      {sub.label}
                    </span>
                    <span className="block text-[11px] text-folio-vaultMuted mt-0.5">
                      {sub.desc}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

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
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setMobileDrillId(null);
                    setInstallModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 min-h-[42px] rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Install App</span>
                </button>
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
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setMobileDrillId(null);
                    setInstallModalOpen(true);
                  }}
                  className="flex items-center justify-center gap-1.5 min-h-[42px] rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Install App</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
    <InstallAppModal
      isOpen={installModalOpen}
      onClose={() => setInstallModalOpen(false)}
    />
    </>
  );
};
