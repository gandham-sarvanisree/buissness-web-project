import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, ShieldCheck, Layers } from 'lucide-react';
import { api } from '../lib/api';
import { formatINR, formatINRCompact } from '../lib/format';
import StatusBadge from '../components/StatusBadge';

export default function ProjectsPage({ onOpenEnquiry }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getProperties()
      .then((res) => setProperties(res.properties || []))
      .catch(() => setProperties([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Master-Planned Ventures
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
            Prudhvi Infra Projects
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Browse our signature residential townships and plotted communities across emerging
            growth corridors.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <h3 className="font-display text-2xl font-bold text-navy-900">
              No Projects Published Yet
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Sign in to the Builder Portal to publish your residential plot projects.
            </p>
            <Link
              to="/admin"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-xs font-bold text-navy-950 transition hover:bg-gold-400"
            >
              Open Builder Portal
            </Link>
          </div>
        ) : (
          properties.map((p) => {
            const cover =
              p.gallery_images?.[0]?.image_url ||
              p.images?.[0]?.image_url ||
              '/images/property-emerald.jpg';
            return (
              <div
                key={p.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
              >
                <div className="grid lg:grid-cols-12">
                  <div className="relative h-64 lg:col-span-5 lg:h-auto">
                    <img
                      src={cover}
                      alt={p.project_name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 flex gap-2">
                      <StatusBadge status={p.status} size="md" />
                    </div>
                  </div>
                  <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-8">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-3xl font-bold text-navy-900">
                          {p.project_name}
                        </h2>
                        <span className="rounded-xl bg-navy-900 px-3.5 py-1.5 text-sm font-bold text-gold-400">
                          {formatINRCompact(p.total_price)}
                        </span>
                      </div>

                      <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                        <MapPin className="h-4 w-4 text-gold-600" />
                        {p.location} — <span className="text-slate-500">{p.address}</span>
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {p.description}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
                        <div>
                          <span className="block text-slate-500">Total Land Area</span>
                          <span className="font-bold text-navy-900">{p.total_land_area}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500">Plot Sizes</span>
                          <span className="font-bold text-navy-900">{p.plot_sizes}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500">Price / Sq. Yard</span>
                          <span className="font-bold text-navy-900">
                            {formatINR(p.price_per_sq_yd)}
                          </span>
                        </div>
                      </div>

                      {p.approval_details && (
                        <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-navy-800">
                          <ShieldCheck className="h-4 w-4 text-gold-600" />
                          {p.approval_details}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                        <Layers className="h-4 w-4" />
                        {p.plot_counts?.available || 0} Plots Available
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenEnquiry?.(p)}
                          className="cursor-pointer rounded-xl border border-navy-900/20 px-4 py-2 text-xs font-bold text-navy-900 transition hover:bg-slate-100"
                        >
                          Enquire Now
                        </button>
                        <Link
                          to={`/properties/${p.slug || p.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-gold-500 hover:text-navy-950"
                        >
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
