import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import PropertyCard from '../components/PropertyCard';
import PropertyFilters from '../components/PropertyFilters';

const INITIAL_FILTERS = {
  search: '',
  location: 'All',
  minPrice: '',
  maxPrice: '',
  minSize: '',
  maxSize: '',
  status: 'All',
};

export default function PlotsPage() {
  const [properties, setProperties] = useState([]);
  const [locations, setLocations] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getLocations()
      .then((res) => setLocations(res.locations || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProperties(filters)
      .then((res) => {
        if (active) setProperties(res.properties || []);
      })
      .catch(() => {
        if (active) setProperties([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Prudhvi Infra Catalog
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
            Available Residential Plots
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Explore all live residential plot layouts published by Prudhvi Infra. Filter by
            location, budget, plot dimensions, and real-time availability.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PropertyFilters
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
          locations={locations}
          totalCount={properties.length}
        />

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
              <h3 className="font-display text-2xl font-bold text-navy-900">
                {filters.search ||
                filters.location !== 'All' ||
                filters.status !== 'All' ||
                filters.minPrice ||
                filters.maxPrice ||
                filters.minSize ||
                filters.maxSize
                  ? 'No Properties Match These Filters'
                  : 'No Residential Plots Published Yet'}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {filters.search ||
                filters.location !== 'All' ||
                filters.status !== 'All' ||
                filters.minPrice ||
                filters.maxPrice ||
                filters.minSize ||
                filters.maxSize
                  ? 'Adjust your price range, plot size, or availability filter to view more plots.'
                  : 'Add your first property in the Prudhvi Infra Builder Portal to publish it here.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {(filters.search ||
                  filters.location !== 'All' ||
                  filters.status !== 'All' ||
                  filters.minPrice ||
                  filters.maxPrice ||
                  filters.minSize ||
                  filters.maxSize) && (
                  <button
                    type="button"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="cursor-pointer rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Reset All Filters
                  </button>
                )}
                <Link
                  to="/admin"
                  className="inline-flex items-center rounded-xl bg-gold-500 px-5 py-2.5 text-xs font-bold text-navy-950 transition hover:bg-gold-400"
                >
                  Open Builder Portal
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
