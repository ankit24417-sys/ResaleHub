'use client';

import React, { useState } from 'react';
import { Search, Filter, RotateCcw, Building2, MapPin, DollarSign, Award, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { ScrollReveal } from '@/components/common/ScrollReveal';

export interface FilterState {
  search: string;
  category: string;
  brand: string;
  state: string;
  priceRange: string;
}

interface SearchFiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onReset: () => void;
  totalCount: number;
  isAuthenticated?: boolean;
}

const CATEGORIES = [
  'All Categories',
  'Food & Beverage',
  'Fitness & Wellness',
  'Automotive Services',
  'Commercial & Home Services',
  'Health & Medical',
];

const BRANDS = [
  'All Brands',
  "Jersey Mike's",
  'Anytime Fitness',
  'AAMCO',
  'JAN-PRO',
  'Visiting Angels',
];

const STATES = [
  'All States',
  'AZ',
  'CO',
  'FL',
  'NC',
  'TX',
  'CA',
  'NY',
  'GA',
  'IL',
];

export const SearchFilters = ({
  filters,
  onFilterChange,
  onReset,
  totalCount,
  isAuthenticated = true,
}: SearchFiltersProps) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const handleChange = (field: keyof FilterState, value: string) => {
    onFilterChange({
      ...filters,
      [field]: value,
    });
  };

  const activeDropdownCount = [
    filters.category !== 'All Categories',
    filters.brand !== 'All Brands',
    filters.state !== 'All States',
    filters.priceRange !== 'All Prices',
  ].filter(Boolean).length;

  const hasActiveFilters = filters.search || activeDropdownCount > 0;

  return (
    <div className="-mt-6 sm:-mt-8 md:-mt-14 relative z-20 mx-auto max-w-6xl px-4 sm:px-6">
      <ScrollReveal direction="up" delayMs={80}>
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-3.5 md:p-6 transition-all">
        
        {/* Top Control Bar */}
        <div className="flex items-center justify-between gap-2 pb-3 md:pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
              <Filter className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 truncate">
                FILTER CONFIDENTIAL RESALES
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Showing {totalCount} vetted blind opportunities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 text-[11px] md:text-xs font-extrabold uppercase tracking-wider text-slate-500 hover:text-rose-600 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset Filters</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              aria-expanded={mobileFiltersOpen}
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-black uppercase tracking-wider transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
              <span>Filters{activeDropdownCount > 0 ? ` (${activeDropdownCount})` : ''}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileFiltersOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filter Input Grid */}
        <div className="mt-3 md:mt-4 grid grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-2.5 md:gap-3">
          
          {/* Keyword Search */}
          <div className="relative col-span-2 md:col-span-3 lg:col-span-1">
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1">
              Keyword Search
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. QSR, Gym, Denver..."
                value={filters.search}
                onChange={(e) => handleChange('search', e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block md:col-span-3 lg:col-span-1`}>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1">
              Sector / Category
            </label>
            <div className="relative">
              <select
                value={filters.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer appearance-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                ▼
              </div>
            </div>
          </div>

          {/* Franchise Brand Dropdown (FR-BUY-03) */}
          <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block md:col-span-2 lg:col-span-1`}>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1">
              Franchise Brand
            </label>
            <div className="relative">
              <select
                value={filters.brand}
                onChange={(e) => handleChange('brand', e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer appearance-none"
              >
                {BRANDS.map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>
              <Award className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                ▼
              </div>
            </div>
          </div>

          {/* State / Region Dropdown */}
          <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block md:col-span-2 lg:col-span-1`}>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1">
              Target State
            </label>
            <div className="relative">
              <select
                value={filters.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer appearance-none"
              >
                {STATES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All States' ? 'All States (US)' : `State: ${st}`}
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                ▼
              </div>
            </div>
          </div>

          {/* Price Range Filter */}
          <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block md:col-span-2 lg:col-span-1`}>
            <label
              htmlFor="filter-price-tier"
              className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1"
            >
              Asking Price Tier
            </label>
            <div className="relative">
              <select
                id="filter-price-tier"
                name="priceRange"
                disabled={!isAuthenticated}
                value={isAuthenticated ? filters.priceRange : 'All Prices'}
                onChange={(e) => handleChange('priceRange', e.target.value)}
                title={!isAuthenticated ? 'Sign in to filter blind teasers by asking price tier' : undefined}
                className={`w-full pl-9 pr-8 py-2.5 rounded-xl border text-xs font-bold focus:outline-none transition-all appearance-none ${
                  isAuthenticated
                    ? 'border-slate-200 text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent cursor-pointer'
                    : 'border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed'
                }`}
              >
                <option value="All Prices">
                  {isAuthenticated ? 'All Price Tiers' : 'Sign in for Price Tiers'}
                </option>
                {isAuthenticated && (
                  <>
                    <option value="under-1m">Under $1,000,000</option>
                    <option value="1m-1.5m">$1,000,000 - $1,500,000</option>
                    <option value="over-1.5m">$1,500,000+</option>
                  </>
                )}
              </select>
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                ▼
              </div>
            </div>
          </div>

        </div>

        </div>
      </ScrollReveal>
    </div>
  );
};

