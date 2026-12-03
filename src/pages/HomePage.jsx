import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Landmark,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Trees,
  Mail,
  Send,
} from 'lucide-react';
import { api } from '../lib/api';
import { buildTelLink, buildWhatsAppLink } from '../lib/format';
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

export default function HomePage({ onOpenEnquiry }) {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [properties, setProperties] = useState([]);
  const [locations, setLocations] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);

  // Inline contact form state
  const [contactForm, setContactForm] = useState({
    customer_name: '',
    phone: '',
    email: '',
    property_name: 'General Plot Enquiry',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState('');
  const [contactError, setContactError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.getProperties({ featured: 'true' }), api.getLocations()])
      .then(([featRes, locRes]) => {
        if (!active) return;
        setFeaturedProperties(featRes.properties || []);
        setLocations(locRes.locations || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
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

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactError('');
    setContactSuccess('');
    setContactSubmitting(true);
    try {
      const res = await api.submitEnquiry(contactForm);
      setContactSuccess(res.message || 'Thank you! Your enquiry has been submitted.');
      setContactForm({
        customer_name: '',
        phone: '',
        email: '',
        property_name: 'General Plot Enquiry',
        message: '',
      });
    } catch (err) {
      setContactError(err.message || 'Unable to submit enquiry.');
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <img
          src="/images/hero-estate.jpg"
          alt="Prudhvi Infra Residential Plotted Community"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-900/55" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-navy-900/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" />
              HMDA · DTCP · RERA Approved Residential Plots
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your Perfect Plot with{' '}
              <span className="text-gold-400">Prudhvi Infra</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Discover premium residential plots in the locations you love. Clear legal titles,
              thoughtfully planned gated infrastructure, and high-appreciation growth corridors
              designed for your family&apos;s future.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#available-plots"
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-navy-950 shadow-xl shadow-gold-500/25 transition hover:bg-gold-400"
              >
                Explore Properties
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-gold-400 hover:bg-white/15"
              >
                Book Free Site Visit
              </button>
            </div>
          </div>

          {/* Trust Bar */}
          <div className="mt-14 grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-navy-950/75 p-5 backdrop-blur-md sm:grid-cols-4">
            <div>
              <p className="font-display text-3xl font-bold text-gold-400">100%</p>
              <p className="text-xs font-medium text-slate-300">Clear Title & Spot Registration</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-gold-400">DTCP / HMDA</p>
              <p className="text-xs font-medium text-slate-300">Government Sanctioned Layouts</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-gold-400">1,200+</p>
              <p className="text-xs font-medium text-slate-300">Happy Plot Owners & Families</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-gold-400">24/7</p>
              <p className="text-xs font-medium text-slate-300">Gated Security & Infrastructure</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED & RECENTLY ADDED PROPERTIES */}
      {featuredProperties.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Curated Investment Opportunities
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                Featured & Recently Added Properties
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 transition hover:text-gold-600"
            >
              View All Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProperties.slice(0, 3).map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </section>
      )}

      {/* AVAILABLE PLOTS WITH FILTERS */}
      <section id="available-plots" className="border-y border-slate-200/80 bg-slate-100/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Live Database Inventory
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                Available Residential Plots
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Filter by location, budget, plot size, price range, and live plot availability.
              </p>
            </div>
            <Link
              to="/plots"
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy-900/15 bg-white px-4 py-2 text-xs font-bold text-navy-900 shadow-sm transition hover:border-gold-500"
            >
              Open Full Catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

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
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="font-display text-2xl font-bold text-navy-900">
                  {filters.search ||
                  filters.location !== 'All' ||
                  filters.status !== 'All' ||
                  filters.minPrice ||
                  filters.maxPrice ||
                  filters.minSize ||
                  filters.maxSize
                    ? 'No matching residential plots found'
                    : 'New Residential Plot Ventures Coming Soon'}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {filters.search ||
                  filters.location !== 'All' ||
                  filters.status !== 'All' ||
                  filters.minPrice ||
                  filters.maxPrice ||
                  filters.minSize ||
                  filters.maxSize
                    ? 'Try widening your budget, plot size, or location filters.'
                    : 'Properties published from the Prudhvi Infra Builder Portal will appear here immediately.'}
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
                      Show All Plots
                    </button>
                  )}
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-5 py-2.5 text-xs font-bold text-navy-950 transition hover:bg-gold-400"
                  >
                    Builder Portal — Add Property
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
      </section>

      {/* ABOUT PRUDHVI INFRA */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <div className="overflow-hidden rounded-2xl shadow-xl ring-1 ring-slate-200">
              <img
                src="/images/property-royal.jpg"
                alt="About Prudhvi Infra Developments"
                className="h-96 w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 right-5 hidden rounded-2xl border border-gold-400/40 bg-navy-900 p-5 text-white shadow-xl sm:block">
              <p className="font-display text-3xl font-bold text-gold-400">12+ Years</p>
              <p className="text-xs font-medium text-slate-300">
                Excellence in Plotted Communities
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
              About Prudhvi Infra
            </p>
            <h2 className="font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
              Building Enduring Land Value with Integrity & Architectural Precision
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              <strong>Prudhvi Infra</strong> is a premier residential land and plotted development
              company committed to turning high-potential corridors into thriving, ready-to-build
              communities. Every venture we develop undergoes rigorous legal due diligence,
              transparent documentation, and civil engineering execution.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Whether you are buying a residential plot for your dream villa or seeking strong
              long-term capital appreciation, we connect you directly with verified layouts—with
              zero middleman ambiguity.
            </p>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              {[
                '100% Clear Link Documents',
                'Immediate Spot Registration',
                'Vaastu-Compliant Plot Layouts',
                'Bank Loan Assistance Available',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-navy-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
              The Prudhvi Advantage
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Why Discerning Buyers Choose Prudhvi Infra
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Statutory Approvals First',
                desc: 'Every project carries verified HMDA, DTCP, or TS-RERA approvals with complete legal opinion and EC history.',
              },
              {
                icon: MapPin,
                title: 'High-Growth Corridors',
                desc: 'Strategically selected land parcels near IT hubs, Outer Ring Road exits, highways, and top international schools.',
              },
              {
                icon: Trees,
                title: 'Ready Infrastructure',
                desc: 'Wide 40ft & 30ft blacktop roads, avenue trees, underground drainage, water lines, and landscaped parks.',
              },
              {
                icon: Landmark,
                title: 'Transparent Direct Pricing',
                desc: 'Buy directly from the builder with clear per-square-yard pricing, zero hidden fees, and bank loan eligibility.',
              },
              {
                icon: Compass,
                title: '100% Vaastu Layouts',
                desc: 'Thoughtfully surveyed East, North, and North-East corner plots engineered for optimal sunlight and airflow.',
              },
              {
                icon: Award,
                title: 'Dedicated Site Visits',
                desc: 'Complimentary guided site tours, layout walkthroughs, and post-purchase boundary demarcation support.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/10 bg-navy-950/60 p-6 transition hover:border-gold-400/50"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="grid lg:grid-cols-5">
            {/* Info panel */}
            <div className="flex flex-col justify-between bg-navy-950 p-8 text-white lg:col-span-2 lg:p-10">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
                  Contact Prudhvi Infra
                </p>
                <h2 className="font-display text-3xl font-bold">
                  Speak Directly with Our Plot Advisors
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  Have questions about plot availability, registration, or site visits? Call,
                  WhatsApp, or drop a message and our builder team will respond promptly.
                </p>

                <div className="space-y-4 pt-4 text-sm">
                  <a
                    href={buildTelLink('+919393042678')}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 transition hover:border-gold-400/50"
                  >
                    <Phone className="h-5 w-5 text-gold-400" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                        Direct Sales Phone
                      </span>
                      <span className="font-semibold text-white">+91 93930 42678</span>
                    </div>
                  </a>

                  <a
                    href={buildWhatsAppLink(
                      '919393042678',
                      'Hello Prudhvi Infra, I am interested in learning more about your residential plots.'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-600/20 p-3.5 transition hover:bg-emerald-600/30"
                  >
                    <MessageCircle className="h-5 w-5 text-emerald-400" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-emerald-200">
                        WhatsApp Instant Chat
                      </span>
                      <span className="font-semibold text-white">Message on WhatsApp</span>
                    </div>
                  </a>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <Mail className="h-5 w-5 text-gold-400" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                        Email
                      </span>
                      <span className="font-semibold text-white">sales@prudhviinfra.com</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-8 text-xs text-slate-400">
                Office Hours: Monday – Sunday, 9:30 AM to 7:00 PM IST (Weekend site tours available)
              </p>
            </div>

            {/* Enquiry Form */}
            <div className="p-8 lg:col-span-3 lg:p-10">
              <h3 className="font-display text-2xl font-bold text-navy-900">
                Send Us an Enquiry
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Your enquiry goes directly to the Prudhvi Infra builder dashboard.
              </p>

              <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                {contactError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {contactError}
                  </div>
                )}
                {contactSuccess && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    {contactSuccess}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.customer_name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, customer_name: e.target.value })
                      }
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Interested Project
                    </label>
                    <select
                      value={contactForm.property_name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, property_name: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
                    >
                      <option value="General Plot Enquiry">General Plot Enquiry</option>
                      {properties.map((p) => (
                        <option key={p.id} value={p.project_name}>
                          {p.project_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Message *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Tell us your preferred location, budget, or plot size..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-navy-800 disabled:opacity-60"
                >
                  <Send className="h-4 w-4 text-gold-400" />
                  {contactSubmitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
