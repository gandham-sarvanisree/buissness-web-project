import { Link } from 'react-router-dom';
import { MapPin, Maximize2, ShieldCheck, ArrowRight, IndianRupee, Layers } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatINR, formatINRCompact } from '../lib/format';

export default function PropertyCard({ property }) {
  const coverImage =
    property.gallery_images?.[0]?.image_url ||
    property.images?.[0]?.image_url ||
    '/images/property-emerald.jpg';

  const availablePlots = property.available_plot_numbers || [];
  const displayedPlots = availablePlots.slice(0, 4);
  const extraPlots = availablePlots.length - displayedPlots.length;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-xl">
      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-navy-900">
        <img
          src={coverImage}
          alt={property.project_name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-navy-950/20" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-2">
          <StatusBadge status={property.status} />
          {property.is_featured && (
            <span className="rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-950 shadow">
              Featured
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between text-white">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-gold-300">
              Starting Total Price
            </p>
            <p className="text-xl font-bold tracking-tight">
              {formatINRCompact(property.total_price)}
            </p>
          </div>
          <div className="rounded-lg bg-navy-950/85 px-2.5 py-1 text-right backdrop-blur-sm">
            <span className="block text-[10px] text-slate-300">Per Sq. Yard</span>
            <span className="text-xs font-bold text-gold-400">
              {formatINR(property.price_per_sq_yd)}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="font-display text-2xl font-bold leading-tight text-navy-900 group-hover:text-navy-700">
            {property.project_name}
          </h3>
        </div>

        <div className="mb-3 flex items-start gap-1.5 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
          <div>
            <span className="font-semibold text-slate-800">{property.location}</span>
            <p className="line-clamp-1 text-slate-500">{property.address}</p>
          </div>
        </div>

        {/* Metrics grid */}
        <div className="mb-3.5 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs">
          <div className="flex items-center gap-2">
            <Maximize2 className="h-4 w-4 shrink-0 text-navy-700" />
            <div>
              <span className="block text-[10px] uppercase tracking-wide text-slate-500">
                Total Area
              </span>
              <span className="font-semibold text-navy-900 line-clamp-1">
                {property.total_land_area}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 shrink-0 text-navy-700" />
            <div>
              <span className="block text-[10px] uppercase tracking-wide text-slate-500">
                Plot Sizes
              </span>
              <span className="font-semibold text-navy-900">{property.plot_sizes}</span>
            </div>
          </div>
        </div>

        <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {property.description}
        </p>

        {/* Available plot numbers */}
        <div className="mb-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-wide text-slate-500">
              Available Plot Numbers
            </span>
            {property.plot_counts?.total > 0 && (
              <span className="font-semibold text-emerald-700">
                {property.plot_counts.available} of {property.plot_counts.total} open
              </span>
            )}
          </div>
          {displayedPlots.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {displayedPlots.map((num) => (
                <span
                  key={num}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                >
                  #{num}
                </span>
              ))}
              {extraPlots > 0 && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  +{extraPlots} more
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs italic text-slate-400">
              {property.status === 'Sold'
                ? 'All plots sold out'
                : property.status === 'Reserved'
                  ? 'Final plots currently reserved'
                  : 'Contact builder for open plot numbers'}
            </span>
          )}
        </div>

        {/* Amenities & Approval */}
        {property.amenities?.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {property.amenities.slice(0, 2).map((a) => (
              <span
                key={a}
                className="rounded-full bg-navy-900/5 px-2.5 py-0.5 text-[11px] font-medium text-navy-800"
              >
                {a}
              </span>
            ))}
          </div>
        )}

        {property.approval_details && (
          <div className="mb-4 flex items-center gap-1.5 rounded-lg border border-gold-400/30 bg-gold-100/50 px-2.5 py-1.5 text-[11px] font-medium text-navy-900">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold-600" />
            <span className="line-clamp-1">{property.approval_details}</span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="text-xs text-slate-500">
            <span className="inline-flex items-center gap-0.5 font-semibold text-navy-900">
              <IndianRupee className="h-3 w-3" />
              {Number(property.price_per_sq_yd).toLocaleString('en-IN')}
            </span>{' '}
            / sq. yd.
          </div>
          <Link
            to={`/properties/${property.slug || property.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-gold-500 hover:text-navy-950"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
