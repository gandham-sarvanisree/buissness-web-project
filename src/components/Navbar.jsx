import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, Phone } from 'lucide-react';

export default function Navbar({ onOpenEnquiry }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-gold-400' : 'text-slate-200 hover:text-gold-400'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="h-11 w-14 overflow-hidden rounded-lg bg-white p-1 shadow-sm ring-1 ring-gold-500/40 transition-transform group-hover:scale-[1.02]">
            <img
              src="/logo.jpg"
              alt="Prudhvi Infra Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="block font-display text-xl font-bold tracking-wider text-white sm:text-2xl">
              PRUDHVI <span className="text-gold-400">INFRA</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-slate-300 sm:block">
              Premium Residential Plots
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="cursor-pointer text-sm font-medium text-slate-200 transition-colors hover:text-gold-400"
          >
            About Us
          </button>
          <NavLink to="/plots" className={navLinkClass}>
            Available Plots
          </NavLink>
          <NavLink to="/projects" className={navLinkClass}>
            Projects
          </NavLink>
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="cursor-pointer text-sm font-medium text-slate-200 transition-colors hover:text-gold-400"
          >
            Contact
          </button>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="tel:+919393042678"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-gold-400/60 hover:text-gold-400"
          >
            <Phone className="h-3.5 w-3.5 text-gold-400" />
            +91 93930 42678
          </a>
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="cursor-pointer rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-navy-950 shadow-md shadow-gold-500/20 transition hover:bg-gold-400"
          >
            Enquire Now
          </button>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/40 bg-navy-800/80 px-3.5 py-2 text-xs font-semibold text-gold-300 transition hover:bg-navy-700 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Builder Portal
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle Menu"
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-white hover:bg-white/10 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col space-y-2.5">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-white hover:bg-white/10">
              Home
            </NavLink>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              About Us
            </button>
            <NavLink to="/plots" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-white hover:bg-white/10">
              Available Plots
            </NavLink>
            <NavLink to="/projects" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-white hover:bg-white/10">
              Projects
            </NavLink>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              Contact
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenEnquiry?.();
                }}
                className="rounded-lg bg-gold-500 px-3 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-navy-950"
              >
                Enquire Now
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gold-500/40 bg-navy-800 px-3 py-2.5 text-xs font-semibold text-gold-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Builder Portal
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
