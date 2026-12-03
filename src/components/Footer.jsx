import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildTelLink, buildWhatsAppLink } from '../lib/format';

export default function Footer() {
  return (
    <footer className="border-t border-gold-500/20 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-16 overflow-hidden rounded-lg bg-white p-1 shadow-sm">
                <img src="/logo.jpg" alt="Prudhvi Infra" className="h-full w-full object-contain" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  PRUDHVI <span className="text-gold-400">INFRA</span>
                </h3>
                <p className="text-[11px] uppercase tracking-widest text-slate-400">
                  Trusted Land Developers
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Delivering legally clear, HMDA & DTCP approved residential villa plots and gated
              communities across high-growth investment corridors.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gold-400">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/plots" className="transition hover:text-white">
                  Available Plots
                </Link>
              </li>
              <li>
                <Link to="/projects" className="transition hover:text-white">
                  Our Projects
                </Link>
              </li>
              <li>
                <a href="/#about" className="transition hover:text-white">
                  About Prudhvi Infra
                </a>
              </li>
              <li>
                <a href="/#contact" className="transition hover:text-white">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gold-400">
              Head Office
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>Plot No. 42, Jubilee Enclave, Madhapur, Hyderabad, Telangana 500081</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={buildTelLink('+919393042678')} className="hover:text-white">
                  +91 93930 42678
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <a href="mailto:sales@prudhviinfra.com" className="hover:text-white">
                  sales@prudhviinfra.com
                </a>
              </li>
            </ul>
          </div>

          {/* Connect & Builder */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Instant Connect
            </h4>
            <div className="flex flex-col gap-2.5">
              <a
                href={buildWhatsAppLink(
                  '919393042678',
                  'Hello Prudhvi Infra, I would like to know more about your available residential plots.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Sales Desk
              </a>
              <Link
                to="/admin"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-navy-900 px-4 py-2.5 text-xs font-semibold text-gold-300 transition hover:border-gold-400/50 hover:text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                Builder Admin Login
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Prudhvi Infra. All rights reserved.</p>
          <p>HMDA · DTCP · TS-RERA Registered Plotted Developments</p>
        </div>
      </div>
    </footer>
  );
}
