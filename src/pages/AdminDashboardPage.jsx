import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { api, setAdminToken } from '../lib/api';
import {
  buildTelLink,
  buildWhatsAppLink,
  formatDate,
  formatINR,
  formatINRCompact,
} from '../lib/format';
import StatusBadge from '../components/StatusBadge';
import PropertyFormModal from '../components/admin/PropertyFormModal';

const NEXT_PLOT_STATUS = {
  Available: 'Reserved',
  Reserved: 'Sold',
  Sold: 'Available',
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [tab, setTab] = useState('properties'); // 'properties' | 'enquiries'
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, propsRes, enqRes] = await Promise.all([
        api.getAdminStats(),
        api.getProperties(),
        api.getEnquiries(),
      ]);
      setStats(statsRes.stats);
      setProperties(propsRes.properties || []);
      setEnquiries(enqRes.enquiries || []);
    } catch (err) {
      if (err.status === 401) {
        setAdminToken('');
        navigate('/admin/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    api
      .getMe()
      .then((res) => {
        setAdmin(res.admin);
        setAuthChecking(false);
        loadDashboardData();
      })
      .catch(() => {
        setAdminToken('');
        navigate('/admin/login', { replace: true });
      });
  }, [navigate, loadDashboardData]);

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setAdminToken('');
    navigate('/admin/login', { replace: true });
  };

  const handlePropertyStatusChange = async (propId, status) => {
    try {
      await api.updatePropertyStatus(propId, status);
      showToast(`Property status updated to ${status}`);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCyclePlotStatus = async (plot) => {
    const nextStatus = NEXT_PLOT_STATUS[plot.status] || 'Available';
    try {
      await api.updatePlotStatus(plot.id, nextStatus);
      showToast(`Plot #${plot.plot_number} marked as ${nextStatus}`);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteProperty = async (prop) => {
    if (!window.confirm(`Delete "${prop.project_name}"? This will remove the listing permanently.`)) {
      return;
    }
    try {
      await api.deleteProperty(prop.id);
      showToast('Property deleted.');
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleEnquiryStatus = async (enqId, status) => {
    try {
      await api.updateEnquiryStatus(enqId, status);
      showToast(`Enquiry marked as ${status}`);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteEnquiry = async (enqId) => {
    if (!window.confirm('Delete this enquiry record?')) return;
    try {
      await api.deleteEnquiry(enqId);
      showToast('Enquiry deleted.');
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-navy-900">
        Verifying builder session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950 text-white shadow">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-12 overflow-hidden rounded-lg bg-white p-1">
              <img src="/logo.jpg" alt="Prudhvi Infra" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-wide">
                PRUDHVI <span className="text-gold-400">BUILDER PORTAL</span>
              </h1>
              <p className="text-[11px] text-slate-300">
                Signed in as {admin?.name || admin?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-400 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-navy-900 px-5 py-3 text-xs font-bold text-gold-300 shadow-xl ring-1 ring-gold-400/40">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Properties
              </span>
              <Building2 className="h-5 w-5 text-navy-800" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-navy-900">
              {stats?.totalProperties ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {stats?.totalPlots ?? 0} total plots registered
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Available Plots
              </span>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-emerald-700">
              {stats?.availablePlots ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Across {stats?.availableProperties ?? 0} active projects
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Reserved Plots
              </span>
              <Clock className="h-5 w-5 text-amber-500" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-amber-700">
              {stats?.reservedPlots ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {stats?.reservedProperties ?? 0} reserved projects
            </p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
                Sold Plots
              </span>
              <XCircle className="h-5 w-5 text-rose-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-rose-700">
              {stats?.soldPlots ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {stats?.soldProperties ?? 0} sold-out projects
            </p>
          </div>

          <div className="rounded-2xl border border-gold-400/50 bg-navy-900 p-5 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gold-300">
                Customer Enquiries
              </span>
              <MessageSquare className="h-5 w-5 text-gold-400" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-white">
              {stats?.totalEnquiries ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-gold-300">
              {stats?.newEnquiries ?? 0} new awaiting reply
            </p>
          </div>
        </div>

        {/* Navigation Tabs + Add Property CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('properties')}
              className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                tab === 'properties'
                  ? 'bg-navy-900 text-white shadow'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
            >
              Manage Properties ({properties.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                tab === 'enquiries'
                  ? 'bg-navy-900 text-white shadow'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
            >
              Customer Enquiries ({enquiries.length})
              {stats?.newEnquiries > 0 && (
                <span className="ml-2 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-extrabold text-navy-950">
                  {stats.newEnquiries} New
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProperty(null);
              setModalOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-navy-950 shadow-md shadow-gold-500/20 transition hover:bg-gold-400"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </button>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="mt-6 space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-40 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : tab === 'properties' ? (
          <div className="mt-6 space-y-5">
            {properties.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="font-display text-2xl font-bold text-navy-900">
                  No Properties Published Yet
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Click &quot;Add Property&quot; to publish your first residential plot venture.
                </p>
              </div>
            ) : (
              properties.map((prop) => {
                const thumb =
                  prop.gallery_images?.[0]?.image_url ||
                  prop.images?.[0]?.image_url ||
                  '/images/property-emerald.jpg';
                return (
                  <div
                    key={prop.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                      <img
                        src={thumb}
                        alt={prop.project_name}
                        className="h-40 w-full shrink-0 rounded-xl object-cover lg:w-56"
                      />

                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h2 className="font-display text-2xl font-bold text-navy-900">
                                {prop.project_name}
                              </h2>
                              <StatusBadge status={prop.status} />
                              {prop.is_featured && (
                                <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold-600">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                              <MapPin className="h-3.5 w-3.5 text-gold-600" />
                              {prop.location} · {prop.total_land_area} · {prop.plot_sizes}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-bold text-navy-900">
                              {formatINRCompact(prop.total_price)}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatINR(prop.price_per_sq_yd)} / Sq. Yd.
                            </p>
                          </div>
                        </div>

                        {/* Interactive Plot Chips */}
                        <div className="rounded-xl bg-slate-50 p-3">
                          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Click any plot number to toggle Available → Reserved → Sold:
                          </p>
                          {prop.plots?.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {prop.plots.map((pl) => {
                                const cls =
                                  pl.status === 'Available'
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                    : pl.status === 'Reserved'
                                      ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                      : 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100';
                                return (
                                  <button
                                    key={pl.id}
                                    type="button"
                                    onClick={() => handleCyclePlotStatus(pl)}
                                    title={`Click to change Plot #${pl.plot_number} status`}
                                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition ${cls}`}
                                  >
                                    #{pl.plot_number} · {pl.status}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <span className="text-xs italic text-slate-400">
                              No individual plot numbers added yet. Click Edit to add plots.
                            </span>
                          )}
                        </div>

                        {/* Row Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-600">Project Status:</span>
                            <select
                              aria-label={`Change status for ${prop.project_name}`}
                              value={prop.status}
                              onChange={(e) =>
                                handlePropertyStatusChange(prop.id, e.target.value)
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 outline-none"
                            >
                              <option value="Available">Available</option>
                              <option value="Reserved">Reserved</option>
                              <option value="Sold">Sold</option>
                            </select>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/properties/${prop.slug || prop.id}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Preview
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProperty(prop);
                                setModalOpen(true);
                              }}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-gold-400" />
                              Edit Property
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProperty(prop)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* Customer Enquiries Tab */
          <div className="mt-6 space-y-4">
            {enquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="font-display text-2xl font-bold text-navy-900">
                  No Customer Enquiries Yet
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Enquiries submitted on the customer website will appear here automatically.
                </p>
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-lg font-bold text-navy-900">{enq.customer_name}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            enq.status === 'New'
                              ? 'bg-gold-100 text-gold-600'
                              : enq.status === 'Contacted'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {enq.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDate(enq.created_at)}
                        </span>
                      </div>

                      <p className="text-xs font-semibold uppercase tracking-wider text-navy-700">
                        Interested Property: {enq.property_name}
                      </p>

                      <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                        {enq.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                        <span className="font-semibold text-navy-900">{enq.phone}</span>
                        {enq.email && <span>{enq.email}</span>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
                      <select
                        aria-label={`Status for ${enq.customer_name}`}
                        value={enq.status}
                        onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 outline-none"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={buildTelLink(enq.phone)}
                          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                        >
                          <Phone className="h-3.5 w-3.5 text-gold-400" />
                          Call
                        </a>
                        <a
                          href={buildWhatsAppLink(
                            enq.phone,
                            `Hello ${enq.customer_name}, thank you for enquiring about ${enq.property_name} at Prudhvi Infra.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        {enq.email && (
                          <a
                            href={`mailto:${enq.email}?subject=${encodeURIComponent(
                              `Prudhvi Infra — ${enq.property_name}`
                            )}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Email
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteEnquiry(enq.id)}
                          className="inline-flex cursor-pointer items-center rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <PropertyFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingProperty={editingProperty}
        onSaved={() => {
          showToast(
            editingProperty
              ? 'Property updated — live on customer website!'
              : 'New property published to customer website!'
          );
          loadDashboardData();
        }}
      />
    </div>
  );
}
