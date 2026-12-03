import { useEffect, useState } from 'react';
import { X, CheckCircle2, Send, MessageCircle } from 'lucide-react';
import { api } from '../lib/api';
import { buildWhatsAppLink } from '../lib/format';

export default function EnquiryModal({
  isOpen,
  onClose,
  properties = [],
  defaultProperty = null,
  defaultMessage = '',
}) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setError('');
      if (defaultProperty) {
        setPropertyId(String(defaultProperty.id || ''));
        setPropertyName(defaultProperty.project_name || '');
      } else if (properties.length > 0 && !propertyId) {
        setPropertyId(String(properties[0].id));
        setPropertyName(properties[0].project_name);
      }
      if (defaultMessage) {
        setMessage(defaultMessage);
      }
    }
  }, [isOpen, defaultProperty, defaultMessage]);

  if (!isOpen) return null;

  const handlePropertyChange = (e) => {
    const val = e.target.value;
    setPropertyId(val);
    const found = properties.find((p) => String(p.id) === val);
    setPropertyName(found ? found.project_name : val === 'general' ? 'General Plot Enquiry' : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      return setError('Please enter your full name.');
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return setError('Please enter a valid 10-digit phone number.');
    }
    if (message.trim().length < 5) {
      return setError('Please enter your enquiry message.');
    }

    setSubmitting(true);
    try {
      await api.submitEnquiry({
        property_id: propertyId && propertyId !== 'general' ? Number(propertyId) : null,
        property_name: propertyName || defaultProperty?.project_name || 'General Plot Enquiry',
        customer_name: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not submit your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gold-400">
              Prudhvi Infra Sales Desk
            </p>
            <h3 className="font-display text-2xl font-bold">Enquire About a Plot</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h4 className="text-xl font-bold text-navy-900">Enquiry Submitted Successfully!</h4>
            <p className="mt-2 text-sm text-slate-600">
              Thank you for contacting Prudhvi Infra. Our property advisor will call you shortly with
              layout maps, pricing sheets, and site visit timings.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={buildWhatsAppLink(
                  defaultProperty?.contact_whatsapp || '919393042678',
                  `Hello Prudhvi Infra, I just submitted an enquiry for ${
                    propertyName || 'your residential plots'
                  }.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Interested Property *
              </label>
              {defaultProperty ? (
                <input
                  type="text"
                  readOnly
                  value={defaultProperty.project_name}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-navy-900"
                />
              ) : (
                <select
                  value={propertyId}
                  onChange={handlePropertyChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.project_name} — {p.location}
                    </option>
                  ))}
                  <option value="general">General Residential Plot Enquiry</option>
                </select>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Message *
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Preferred plot size, facing, or preferred date for a site visit..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-navy-900/20 transition hover:bg-navy-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4 text-gold-400" />
              {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
