import React, { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { PawpalDataProvider, usePawpalData } from './context/PawpalDataContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdoptionFormPage } from './pages/AdoptionFormPage';
import { AdoptPetPage } from './pages/AdoptPetPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { HowToAdoptPage } from './pages/HowToAdoptPage';
import { LoginPage } from './pages/LoginPage';
import { MyAdoptionPage } from './pages/MyAdoptionPage';
import { PetDetailPage } from './pages/PetDetailPage';
import { Animal, PageRoute, Species, UserLocation } from './types/pawpal';

const PawpalShell: React.FC = () => {
  const { animals, toggleWishlist } = usePawpalData();

  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedSpecies, setSelectedSpecies] = useState<Species | 'all'>('all');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleViewAnimal = useCallback(
    (animal: Animal) => {
      setSelectedAnimalId(animal.id);
      navigate('detail');
    },
    [navigate],
  );

  const handleToggleWishlist = useCallback(
    async (animal: Animal) => {
      try {
        const added = await toggleWishlist(animal);
        showToast(
          added
            ? `${animal.name} disimpan ke Wishlist.`
            : `${animal.name} dihapus dari Wishlist.`,
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Silakan masuk terlebih dahulu.');
      }
    },
    [toggleWishlist, showToast],
  );

  const activeAnimal =
    animals.find((a) => a.id === selectedAnimalId) || animals[0] || null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1F2923]">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => {
          if (page === 'adopt') setSelectedSpecies('all');
          navigate(page);
        }}
      />

      <div className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            userLocation={userLocation}
            onNavigate={navigate}
            onSelectCategory={(species) => {
              setSelectedSpecies(species);
              navigate('adopt');
            }}
            onViewAnimal={handleViewAnimal}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentPage === 'adopt' && (
          <AdoptPetPage
            initialSpecies={selectedSpecies}
            userLocation={userLocation}
            onChangeUserLocation={setUserLocation}
            onViewAnimal={handleViewAnimal}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentPage === 'detail' && activeAnimal && (
          <PetDetailPage
            animal={activeAnimal}
            userLocation={userLocation}
            onBack={() => navigate('adopt')}
            onAdoptClick={(animal) => {
              setSelectedAnimalId(animal.id);
              navigate('adoption-form');
            }}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentPage === 'how-to-adopt' && <HowToAdoptPage onNavigate={navigate} />}

        {currentPage === 'adoption-form' && activeAnimal && (
          <AdoptionFormPage
            animal={activeAnimal}
            onBack={() => navigate('detail')}
            onNavigate={navigate}
            onToast={showToast}
          />
        )}

        {currentPage === 'my-adoption' && (
          <MyAdoptionPage
            onNavigate={navigate}
            onViewAnimal={handleViewAnimal}
            onToast={showToast}
          />
        )}

        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}

        {currentPage === 'contact' && <ContactPage onToast={showToast} />}

        {currentPage === 'login' && <LoginPage onNavigate={navigate} />}

        {currentPage === 'admin' && (
          <AdminDashboardPage onNavigate={navigate} onToast={showToast} />
        )}
      </div>

      <Footer onNavigate={navigate} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#1F2923] text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PawpalDataProvider>
          <PawpalShell />
        </PawpalDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
