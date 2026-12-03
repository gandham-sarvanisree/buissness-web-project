import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  buildEmbedMapUrl,
  buildExternalMapUrl,
  buildTelLink,
  buildWhatsAppLink,
  formatINR,
  formatINRCompact,
} from '../lib/format';
import StatusBadge from '../components/StatusBadge';
import EnquiryModal from '../components/EnquiryModal';

export default function PropertyDetailsPage() {
  const { idOrSlug } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [mediaTab, setMediaTab] = useState('gallery'); // 'gallery' | 'layout'
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [contactOpen, setContactOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryPrefillMsg, setEnquiryPrefillMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getProperty(idOrSlug)
      .then((res) => {
        if (!active) return;
        setProperty(res.property);
        setActiveIndex(0);
        setMediaTab('gallery');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Property not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-900">Property Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'This listing may have been removed.'}</p>
        <Link
          to="/plots"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Available Plots
        </Link>
      </div>
    );
  }

  const galleryList =
    property.gallery_images?.length > 0
      ? property.gallery_images
      : property.images?.length > 0
        ? property.images
        : [{ id: 0, image_url: '/images/property-emerald.jpg', caption: property.project_name }];
  const layoutList = property.layout_images || [];
  const activeList = mediaTab === 'layout' && layoutList.length > 0 ? layoutList : galleryList;
  const currentImg = activeList[activeIndex] || activeList[0];

  const handleSelectPlotForEnquiry = (plot) => {
    setEnquiryPrefillMsg(
      `I am interested in Plot #${plot.plot_number} (${plot.plot_size} Sq. Yards, ${plot.facing} facing) at ${property.project_name}. Please share price breakup and site visit details.`
    );
    setEnquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/plots"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800 hover:text-gold-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Available Plots
          </Link>
          <div className="flex items-center gap-2.5">
            <StatusBadge status={property.status} size="md" />
            {property.approval_details && (
              <span className="hidden items-center gap-1 rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-navy-900 sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
                Verified Approved Layout
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Title Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-5xl">
              {property.project_name}
            </h1>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-600 sm:text-base">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-600" />
              <span>
                <strong className="text-navy-900">{property.location}</strong> — {property.address}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-gold-400/40 bg-navy-900 px-6 py-4 text-white shadow-md">
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-gold-300">
              Total Property Price
            </span>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold sm:text-3xl">
                {formatINRCompact(property.total_price)}
              </span>
              <span className="text-xs text-slate-300">
                ({formatINR(property.price_per_sq_yd)} / Sq. Yd.)
              </span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left 8 cols: Gallery, Layout, Description, Plots, Map */}
          <div className="space-y-8 lg:col-span-8">
            {/* Media Gallery & Layout Switcher */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMediaTab('gallery');
                      setActiveIndex(0);
                    }}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                      mediaTab === 'gallery'
                        ? 'bg-navy-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Property Photos ({galleryList.length})
                  </button>
                  {layoutList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMediaTab('layout');
                        setActiveIndex(0);
                      }}
                      className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                        mediaTab === 'layout'
                          ? 'bg-navy-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Plot Layout / Site Plan ({layoutList.length})
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-navy-800 hover:text-gold-600"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Full Screen
                </button>
              </div>

              <div className="relative h-72 overflow-hidden rounded-xl bg-navy-950 sm:h-[430px]">
                <img
                  src={currentImg?.image_url}
                  alt={currentImg?.caption || property.project_name}
                  onClick={() => setLightboxOpen(true)}
                  className="h-full w-full cursor-zoom-in object-cover"
                />
                {activeList.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setActiveIndex((i) => (i - 1 + activeList.length) % activeList.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-navy-950/70 p-2 text-white backdrop-blur-sm transition hover:bg-navy-900"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() => setActiveIndex((i) => (i + 1) % activeList.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-navy-950/70 p-2 text-white backdrop-blur-sm transition hover:bg-navy-900"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
                {currentImg?.caption && (
                  <div className="absolute bottom-3 left-3 rounded-lg bg-navy-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    {currentImg.caption}
                  </div>
                )}
              </div>

              {activeList.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {activeList.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                        idx === activeIndex
                          ? 'border-gold-500 ring-2 ring-gold-500/30'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.image_url}
                        alt={img.caption || `View ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Key Specifications */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Land Area
                </span>
                <p className="mt-1 text-sm font-bold text-navy-900">{property.total_land_area}</p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Plot Sizes
                </span>
                <p className="mt-1 text-sm font-bold text-navy-900">{property.plot_sizes}</p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Price / Sq. Yard
                </span>
                <p className="mt-1 text-sm font-bold text-navy-900">
                  {formatINR(property.price_per_sq_yd)}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Price
                </span>
                <p className="mt-1 text-sm font-bold text-gold-600">
                  {formatINR(property.total_price)}
                </p>
              </div>
            </div>

            {/* Description & Approvals */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-navy-900">Property Overview</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {property.description}
              </p>

              {property.approval_details && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-gold-400/40 bg-gold-100/50 p-4">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                      Government Approval Information
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-800">
                      {property.approval_details}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Available Plot Numbers */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-900">
                    Plot Availability & Numbers
                  </h2>
                  <p className="text-xs text-slate-600">
                    Click any available plot number to enquire specifically about that plot.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available (
                    {property.plot_counts?.available || 0})
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Reserved (
                    {property.plot_counts?.reserved || 0})
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-700">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Sold (
                    {property.plot_counts?.sold || 0})
                  </span>
                </div>
              </div>

              {property.plots?.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {property.plots.map((plot) => {
                    const isAvail = plot.status === 'Available';
                    const isRes = plot.status === 'Reserved';
                    const cardStyle = isAvail
                      ? 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-400 hover:bg-emerald-50 cursor-pointer'
                      : isRes
                        ? 'border-amber-200 bg-amber-50/70'
                        : 'border-rose-200 bg-rose-50/60 opacity-75';

                    return (
                      <button
                        key={plot.id}
                        type="button"
                        disabled={!isAvail}
                        onClick={() => isAvail && handleSelectPlotForEnquiry(plot)}
                        className={`rounded-xl border p-3 text-left transition ${cardStyle}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-navy-900">
                            Plot #{plot.plot_number}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                              isAvail
                                ? 'bg-emerald-600 text-white'
                                : isRes
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-rose-600 text-white'
                            }`}
                          >
                            {plot.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-medium text-slate-700">
                          {plot.plot_size} Sq. Yards
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Compass className="h-3 w-3" /> {plot.facing} Facing
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Contact Prudhvi Infra directly for the latest plot numbering sheet.
                </p>
              )}
            </div>

            {/* Dedicated Site Plan Preview (if layout images exist) */}
            {layoutList.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-gold-600" />
                    <h2 className="font-display text-2xl font-bold text-navy-900">
                      Plot Layout & Site Plan
                    </h2>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {layoutList.map((img, i) => (
                    <div
                      key={img.id || i}
                      onClick={() => {
                        setMediaTab('layout');
                        setActiveIndex(i);
                        setLightboxOpen(true);
                      }}
                      className="cursor-zoom-in overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={img.image_url}
                        alt={img.caption || 'Plot Layout Plan'}
                        className="h-60 w-full object-cover transition hover:scale-[1.02]"
                      />
                      <p className="px-3 py-2 text-xs font-semibold text-navy-900">
                        {img.caption || 'Approved Site Layout'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities & Nearby Facilities */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Amenities & Facilities
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {(property.amenities || []).map((a) => (
                    <li key={a} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  Nearby Landmarks
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {(property.nearby_facilities?.length > 0
                    ? property.nearby_facilities
                    : ['Major Highway Access', 'Schools & Hospitals Nearby', 'Rapidly Developing Zone']
                  ).map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Location Map */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-900">Location Map</h2>
                  <p className="text-xs text-slate-500">{property.address}</p>
                </div>
                <a
                  href={buildExternalMapUrl(property.google_maps_url, property.address || property.location)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <iframe
                  title={`Map for ${property.project_name}`}
                  src={buildEmbedMapUrl(property.google_maps_url, property.address || property.location)}
                  className="h-72 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          {/* Right 4 cols: Sticky Builder Contact & CTA Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="h-12 w-14 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                    <img src="/logo.jpg" alt="Prudhvi Infra" className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                      Official Builder Desk
                    </p>
                    <h3 className="font-display text-xl font-bold text-navy-900">Prudhvi Infra</h3>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <span className="text-slate-500">Availability</span>
                    <StatusBadge status={property.status} />
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <span className="text-slate-500">Price / Sq. Yd.</span>
                    <span className="font-bold text-navy-900">
                      {formatINR(property.price_per_sq_yd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <span className="text-slate-500">Starting Price</span>
                    <span className="font-bold text-gold-600">
                      {formatINRCompact(property.total_price)}
                    </span>
                  </div>
                </div>

                {/* Two Prominent Buttons */}
                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => setContactOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-navy-800"
                  >
                    <Phone className="h-4 w-4 text-gold-400" />
                    Contact Builder
                  </button>

                  {contactOpen && (
                    <div className="space-y-2 rounded-xl border border-gold-400/40 bg-gold-100/40 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-navy-900">
                        Choose Direct Channel
                      </p>
                      <a
                        href={buildTelLink(property.contact_phone)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-800"
                      >
                        <Phone className="h-3.5 w-3.5 text-gold-400" />
                        Call {property.contact_phone}
                      </a>
                      <a
                        href={buildWhatsAppLink(
                          property.contact_whatsapp || property.contact_phone,
                          `Hello Prudhvi Infra, I am interested in ${property.project_name} (${property.location}). Please share plot availability and brochure.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp Builder
                      </a>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setEnquiryPrefillMsg('');
                      setEnquiryOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-sm font-bold text-navy-950 shadow-md shadow-gold-500/20 transition hover:bg-gold-400"
                  >
                    <Mail className="h-4 w-4" />
                    Enquire Now
                  </button>
                </div>

                {/* Builder Details */}
                <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-gold-600" />
                    <span>{property.contact_phone}</span>
                  </p>
                  {property.contact_email && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-gold-600" />
                      <span>{property.contact_email}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && currentImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={currentImg.image_url}
            alt={currentImg.caption || property.project_name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}

      {/* Property Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultProperty={property}
        defaultMessage={enquiryPrefillMsg}
      />
    </div>
  );
}
