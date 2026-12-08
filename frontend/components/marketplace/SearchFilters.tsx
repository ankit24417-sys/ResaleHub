'use client';

import React, { useState } from 'react';
import {
  Search,
  Filter,
  RotateCcw,
  Building2,
  MapPin,
  DollarSign,
  Award,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';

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
    <div className="pt-8 sm:pt-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="bg-folio-sheet rounded-md border border-folio-rule shadow-sm p-4 sm:p-6">
        {/* Top Control Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-folio-ruleMuted">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-sm bg-folio-clearanceSoft text-folio-clearance border border-folio-clearance/25 flex items-center justify-center shrink-0">
              <Filter className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-folio-ink truncate">
                FILTER CONFIDENTIAL RESALES
              </p>
              <p className="text-xs text-folio-inkMuted tabular-nums">
                Showing {totalCount} vetted blind opportunities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-sm bg-white hover:bg-folio-stone border border-folio-rule text-folio-inkSoft text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset All</span>
                <span className="sm:hidden">Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className="lg:hidden inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-sm bg-atrium-twilight text-white text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-95"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-folio-clearanceInk" />
              <span>Filters{activeDropdownCount > 0 ? ` (${activeDropdownCount})` : ''}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  mobileFiltersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Inputs Row */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 ${
            isAuthenticated ? 'xl:grid-cols-5' : 'lg:grid-cols-4'
          } gap-3 sm:gap-4 pt-4`}
        >
          {/* Keyword Search */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="filter-keyword"
              className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
            >
              Keyword Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="filter-keyword"
                type="text"
                placeholder="e.g. QSR, Gym, Denver..."
                value={filters.search}
                onChange={(e) => handleChange('search', e.target.value)}
                className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink placeholder:text-folio-inkMuted focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2"
              />
            </div>
          </div>

          <div
            className={`${
              mobileFiltersOpen ? 'grid' : 'hidden'
            } lg:grid sm:col-span-2 lg:col-span-4 ${
              isAuthenticated
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-3 lg:grid-cols-3'
            } gap-3 sm:gap-4`}
          >
            <div>
              <label
                htmlFor="filter-category"
                className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
              >
                Franchise Sector
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="filter-category"
                  value={filters.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="filter-brand"
                className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
              >
                Brand Concept
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="filter-brand"
                  value={filters.brand}
                  onChange={(e) => handleChange('brand', e.target.value)}
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                >
                  {BRANDS.map((br) => (
                    <option key={br} value={br}>
                      {br}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="filter-state"
                className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
              >
                Location / State
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="filter-state"
                  value={filters.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                >
                  {STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isAuthenticated && (
              <div>
                <label
                  htmlFor="filter-price"
                  className="block text-xs font-bold uppercase tracking-wider text-folio-inkMuted mb-1.5"
                >
                  Asking Price Range
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-folio-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="filter-price"
                    value={filters.priceRange}
                    onChange={(e) => handleChange('priceRange', e.target.value)}
                    className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-sm border border-folio-rule bg-white text-sm font-medium text-folio-ink focus:border-folio-clearance focus-visible:outline-2 focus-visible:outline-folio-clearance focus-visible:outline-offset-2 cursor-pointer"
                  >
                    <option value="All Prices">All Asking Prices</option>
                    <option value="under-1m">Under $1,000,000</option>
                    <option value="1m-1.5m">$1,000,000 – $1,500,000</option>
                    <option value="over-1.5m">$1,500,000+</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
