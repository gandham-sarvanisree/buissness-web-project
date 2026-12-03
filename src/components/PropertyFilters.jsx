import { Search, RotateCcw, SlidersHorizontal } from 'lucide-react';

const BUDGET_PRESETS = [
  { label: 'Any Budget', minPrice: '', maxPrice: '' },
  { label: 'Under ₹30 Lakhs', minPrice: '', maxPrice: '3000000' },
  { label: '₹30 Lakhs – ₹60 Lakhs', minPrice: '3000000', maxPrice: '6000000' },
  { label: '₹60 Lakhs – ₹1 Cr', minPrice: '6000000', maxPrice: '10000000' },
  { label: 'Above ₹1 Cr', minPrice: '10000000', maxPrice: '' },
];

const SIZE_PRESETS = [
  { label: 'Any Plot Size', minSize: '', maxSize: '' },
  { label: '150 – 200 Sq. Yards', minSize: '150', maxSize: '200' },
  { label: '200 – 300 Sq. Yards', minSize: '200', maxSize: '300' },
  { label: '300+ Sq. Yards', minSize: '300', maxSize: '' },
];

export default function PropertyFilters({
  filters,
  onChange,
  onReset,
  locations = [],
  totalCount = 0,
}) {
  const currentBudgetKey = `${filters.minPrice || ''}-${filters.maxPrice || ''}`;
  const currentSizeKey = `${filters.minSize || ''}-${filters.maxSize || ''}`;

  const handleBudgetPreset = (e) => {
    const [minPrice, maxPrice] = e.target.value.split('-');
    onChange({ ...filters, minPrice, maxPrice });
  };

  const handleSizePreset = (e) => {
    const [minSize, maxSize] = e.target.value.split('-');
    onChange({ ...filters, minSize, maxSize });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-navy-900">
          <SlidersHorizontal className="h-4 w-4 text-gold-600" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Filter Residential Plots</h3>
          <span className="rounded-full bg-navy-900/5 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
            {totalCount} {totalCount === 1 ? 'Property' : 'Properties'}
          </span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-navy-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search project or keyword..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
          />
        </div>

        {/* Location */}
        <select
          aria-label="Filter by location"
          value={filters.location}
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
        >
          <option value="All">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        {/* Budget / Price Range */}
        <select
          aria-label="Filter by budget"
          value={
            BUDGET_PRESETS.some((b) => `${b.minPrice}-${b.maxPrice}` === currentBudgetKey)
              ? currentBudgetKey
              : 'custom'
          }
          onChange={handleBudgetPreset}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
        >
          {BUDGET_PRESETS.map((b) => (
            <option key={b.label} value={`${b.minPrice}-${b.maxPrice}`}>
              {b.label}
            </option>
          ))}
        </select>

        {/* Plot Size */}
        <select
          aria-label="Filter by plot size"
          value={
            SIZE_PRESETS.some((s) => `${s.minSize}-${s.maxSize}` === currentSizeKey)
              ? currentSizeKey
              : 'custom'
          }
          onChange={handleSizePreset}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
        >
          {SIZE_PRESETS.map((s) => (
            <option key={s.label} value={`${s.minSize}-${s.maxSize}`}>
              {s.label}
            </option>
          ))}
        </select>

        {/* Availability */}
        <select
          aria-label="Filter by availability"
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
        >
          <option value="All">All Availability</option>
          <option value="Available">Available Only</option>
          <option value="Reserved">Reserved</option>
          <option value="Sold">Sold Out</option>
        </select>
      </div>

      {/* Custom Price Range inputs for granular control */}
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <span className="font-semibold text-slate-500">Custom Price Range (₹):</span>
        <input
          type="number"
          min="0"
          step="100000"
          value={filters.minPrice}
          onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
          placeholder="Min ₹ (e.g. 2000000)"
          className="w-40 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-navy-700"
        />
        <span>to</span>
        <input
          type="number"
          min="0"
          step="100000"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
          placeholder="Max ₹ (e.g. 8000000)"
          className="w-40 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-navy-700"
        />
      </div>
    </div>
  );
}
