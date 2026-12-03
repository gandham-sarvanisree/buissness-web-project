import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowLeft, ShieldCheck } from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '../lib/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getAdminToken()) {
      api
        .getMe()
        .then(() => navigate('/admin', { replace: true }))
        .catch(() => setAdminToken(''));
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      setAdminToken(res.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-navy-950 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 transition hover:text-gold-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Customer Website
        </Link>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl">
          <div className="bg-navy-900 px-8 py-7 text-center text-white">
            <div className="mx-auto mb-3 h-16 w-20 overflow-hidden rounded-xl bg-white p-1.5 shadow">
              <img src="/logo.jpg" alt="Prudhvi Infra" className="h-full w-full object-contain" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gold-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authorized Builder Access
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold">Prudhvi Infra Admin</h1>
            <p className="mt-1 text-xs text-slate-300">
              Sign in to publish properties, update plot availability, and view enquiries.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-8">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Builder Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sales@prudhviinfra.com"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter builder password"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full cursor-pointer rounded-xl bg-navy-900 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-navy-900/20 transition hover:bg-navy-800 disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
