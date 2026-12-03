import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import HomePage from './pages/HomePage';
import PlotsPage from './pages/PlotsPage';
import ProjectsPage from './pages/ProjectsPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { api } from './lib/api';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function CustomerLayout({ children, onOpenEnquiry }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onOpenEnquiry={() => onOpenEnquiry(null)} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryProperty, setEnquiryProperty] = useState(null);
  const [allProperties, setAllProperties] = useState([]);

  const openEnquiry = (prop = null) => {
    setEnquiryProperty(prop);
    if (allProperties.length === 0) {
      api
        .getProperties()
        .then((res) => setAllProperties(res.properties || []))
        .catch(() => {});
    }
    setEnquiryOpen(true);
  };

  useEffect(() => {
    api
      .getProperties()
      .then((res) => setAllProperties(res.properties || []))
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Builder / Admin Interface */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />

        {/* Customer Interface */}
        <Route
          path="/"
          element={
            <CustomerLayout onOpenEnquiry={openEnquiry}>
              <HomePage onOpenEnquiry={() => openEnquiry(null)} />
            </CustomerLayout>
          }
        />
        <Route
          path="/plots"
          element={
            <CustomerLayout onOpenEnquiry={openEnquiry}>
              <PlotsPage />
            </CustomerLayout>
          }
        />
        <Route
          path="/projects"
          element={
            <CustomerLayout onOpenEnquiry={openEnquiry}>
              <ProjectsPage onOpenEnquiry={(p) => openEnquiry(p)} />
            </CustomerLayout>
          }
        />
        <Route
          path="/properties/:idOrSlug"
          element={
            <CustomerLayout onOpenEnquiry={openEnquiry}>
              <PropertyDetailsPage />
            </CustomerLayout>
          }
        />
        <Route
          path="*"
          element={
            <CustomerLayout onOpenEnquiry={openEnquiry}>
              <HomePage onOpenEnquiry={() => openEnquiry(null)} />
            </CustomerLayout>
          }
        />
      </Routes>

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        properties={allProperties}
        defaultProperty={enquiryProperty}
      />
    </BrowserRouter>
  );
}
