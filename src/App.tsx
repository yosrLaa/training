import { useState, useEffect } from 'react';
import { api } from './services/api.js';
import type { ProfessionalProfile, ProfessionalCategory, Service } from './types/index.js';

import { DemoSwitcher } from './components/common/DemoSwitcher.js';
import { Navbar } from './components/common/Navbar.js';
import { Hero } from './components/public/Hero.js';
import { CategoryFilter } from './components/public/CategoryFilter.js';
import { ProfessionalCard } from './components/public/ProfessionalCard.js';
import { PublicProfileView } from './components/public/PublicProfileView.js';
import { BookingModal } from './components/public/BookingModal.js';
import { AuthModal } from './components/auth/AuthModal.js';
import { Sidebar } from './components/dashboards/Sidebar.js';
import { AdminDashboard } from './components/dashboards/AdminDashboard.js';
import { ProfessionalDashboard } from './components/dashboards/ProfessionalDashboard.js';
import { ClientDashboard } from './components/dashboards/ClientDashboard.js';
import { ProfileCustomizer } from './components/customizer/ProfileCustomizer.js';

export function App() {
  // Navigation state: 'explore' | 'public-profile' | 'admin-dashboard' | 'prof-dashboard' | 'client-dashboard' | 'customizer'
  const [currentView, setCurrentView] = useState<string>('explore');
  const [dashboardTab, setDashboardTab] = useState<string>('overview');

  // Directory Data
  const [categories, setCategories] = useState<ProfessionalCategory[]>([]);
  const [professionals, setProfessionals] = useState<ProfessionalProfile[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [loadingDirectory, setLoadingDirectory] = useState(false);

  // Active Selected Professional (for public profile view or booking)
  const [selectedProfessional, setSelectedProfessional] = useState<ProfessionalProfile | null>(null);
  const [selectedBookingService, setSelectedBookingService] = useState<Service | undefined>(undefined);

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingSuccessBanner, setBookingSuccessBanner] = useState(false);

  // Load Categories & Public Directory
  const loadDirectory = async () => {
    setLoadingDirectory(true);
    try {
      const [cats, profs] = await Promise.all([
        api.getCategories(),
        api.getPublicProfessionals({
          category: selectedCategory || undefined,
          city: cityFilter || undefined,
          query: searchQuery || undefined,
        }),
      ]);
      setCategories(cats);
      setProfessionals(profs);
    } catch (err) {
      console.warn('Failed loading directory:', err);
    } finally {
      setLoadingDirectory(false);
    }
  };

  useEffect(() => {
    loadDirectory();
  }, [selectedCategory]);

  const handleSearch = () => {
    loadDirectory();
  };

  const handleOpenPublicProfile = (prof: ProfessionalProfile) => {
    setSelectedProfessional(prof);
    setCurrentView('public-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNow = (prof: ProfessionalProfile, service?: Service) => {
    setSelectedProfessional(prof);
    setSelectedBookingService(service);
    setIsBookingModalOpen(true);
  };

  const handleBookingCompleted = () => {
    setBookingSuccessBanner(true);
    setTimeout(() => setBookingSuccessBanner(false), 5000);
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  // Determine if in a dashboard layout
  const isDashboardView = ['admin-dashboard', 'prof-dashboard', 'client-dashboard', 'customizer'].includes(currentView);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 1-Click Persona Demo Switcher Bar */}
      <DemoSwitcher onExploreClick={() => setCurrentView('explore')} />

      {/* Main Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view === 'explore') setSelectedProfessional(null);
        }}
        onOpenAuth={handleOpenAuth}
      />

      {/* Booking confirmation alert */}
      {bookingSuccessBanner && (
        <div
          style={{
            backgroundColor: 'var(--accent-emerald)',
            color: '#ffffff',
            padding: '14px',
            textAlign: 'center',
            fontWeight: 600,
            fontSize: '0.95rem',
          }}
        >
          ✓ Consultation successfully booked! You can view details in your Dashboard.
        </div>
      )}

      {/* Views */}
      {isDashboardView ? (
        <div className="dashboard-layout">
          <Sidebar
            currentTab={dashboardTab}
            onSelectTab={setDashboardTab}
            onNavigateHome={() => setCurrentView('explore')}
          />

          <main className="dashboard-main">
            <div className="dashboard-content">
              {currentView === 'admin-dashboard' && <AdminDashboard />}

              {currentView === 'prof-dashboard' && (
                <ProfessionalDashboard
                  onOpenCustomizer={() => setCurrentView('customizer')}
                  onPreviewPublicPage={(prof) => handleOpenPublicProfile(prof)}
                />
              )}

              {currentView === 'client-dashboard' && (
                <ClientDashboard
                  onFindSpecialists={() => setCurrentView('explore')}
                />
              )}

              {currentView === 'customizer' && selectedProfessional && (
                <ProfileCustomizer
                  initialProfile={selectedProfessional}
                  onSaved={(updated) => setSelectedProfessional(updated)}
                  onClose={() => setCurrentView('prof-dashboard')}
                />
              )}

              {currentView === 'customizer' && !selectedProfessional && (
                <div style={{ padding: '32px' }}>
                  <p>Loading customizer...</p>
                  <button className="btn btn-primary" onClick={() => setCurrentView('prof-dashboard')}>
                    Return to Dashboard
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>
      ) : currentView === 'public-profile' && selectedProfessional ? (
        <PublicProfileView
          professional={selectedProfessional}
          onBack={() => setCurrentView('explore')}
          onBookService={(srv) => handleBookNow(selectedProfessional, srv)}
        />
      ) : (
        /* Explore / Directory View */
        <main style={{ flex: 1, paddingBottom: '80px' }}>
          <Hero
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            cityFilter={cityFilter}
            setCityFilter={setCityFilter}
            onSearch={handleSearch}
          />

          <div className="container" style={{ marginTop: '20px' }}>
            <CategoryFilter
              categories={categories}
              activeCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.35rem' }}>
                {selectedCategory
                  ? `${categories.find((c) => c.slug === selectedCategory)?.name || 'Specialists'}`
                  : 'Verified Specialists & Clinics'}
              </h2>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {professionals.length} providers available
              </span>
            </div>

            {loadingDirectory ? (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Loading providers...
              </div>
            ) : professionals.length === 0 ? (
              <div className="card" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '1.05rem', marginBottom: '12px' }}>
                  No verified professionals found matching your search.
                </p>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSearchQuery('');
                    setCityFilter('');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
                {professionals.map((prof) => (
                  <ProfessionalCard
                    key={prof.id}
                    professional={prof}
                    onSelect={handleOpenPublicProfile}
                    onBookNow={(p) => handleBookNow(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* Global Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        categories={categories}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          setIsAuthModalOpen(false);
          loadDirectory();
        }}
      />

      {selectedProfessional && (
        <BookingModal
          isOpen={isBookingModalOpen}
          professional={selectedProfessional}
          initialService={selectedBookingService}
          onClose={() => setIsBookingModalOpen(false)}
          onSuccess={handleBookingCompleted}
        />
      )}
    </div>
  );
}

export default App;
