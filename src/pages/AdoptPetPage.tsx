import React, { useMemo, useState } from 'react';
import { MapPin, RotateCcw, Search } from 'lucide-react';
import { PetCard } from '../components/PetCard';
import { ShelterMap } from '../components/ShelterMap';
import { usePawpalData } from '../context/PawpalDataContext';
import { AgeCategory, Animal, AnimalStatus, Gender, Species, UserLocation } from '../types/pawpal';
import { calculateDistanceKm } from '../utils/validation';

interface AdoptPetPageProps {
  initialSpecies: Species | 'all';
  userLocation: UserLocation | null;
  onChangeUserLocation: (loc: UserLocation | null) => void;
  onViewAnimal: (animal: Animal) => void;
  onToggleWishlist: (animal: Animal) => void;
}

export const AdoptPetPage: React.FC<AdoptPetPageProps> = ({
  initialSpecies,
  userLocation,
  onChangeUserLocation,
  onViewAnimal,
  onToggleWishlist,
}) => {
  const { animals, shelters, wishlist, loadingCatalog } = usePawpalData();

  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<Species | 'all'>(initialSpecies);
  const [ageFilter, setAgeFilter] = useState<AgeCategory | 'all'>('all');
  const [genderFilter, setGenderFilter] = useState<Gender | 'all'>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<AnimalStatus | 'all'>('all');
  const [selectedShelterId, setSelectedShelterId] = useState<string>('all');
  const [radiusKm, setRadiusKm] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'nearest' | 'newest' | 'youngest'>(
    userLocation ? 'nearest' : 'newest',
  );
  const [showMap, setShowMap] = useState(true);

  const cities = useMemo(() => {
    const set = new Set(animals.map((a) => a.city));
    return Array.from(set).sort();
  }, [animals]);

  const filteredAnimals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const withDist = animals.map((animal) => ({
      animal,
      distanceKm: userLocation
        ? calculateDistanceKm(userLocation.lat, userLocation.lng, animal.lat, animal.lng)
        : null,
    }));

    const filtered = withDist.filter(({ animal, distanceKm }) => {
      if (q) {
        const hay = `${animal.name} ${animal.breed} ${animal.species} ${animal.city} ${animal.shelterName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (speciesFilter !== 'all' && animal.species !== speciesFilter) return false;
      if (ageFilter !== 'all' && animal.ageCategory !== ageFilter) return false;
      if (genderFilter !== 'all' && animal.gender !== genderFilter) return false;
      if (cityFilter !== 'all' && animal.city !== cityFilter) return false;
      if (statusFilter !== 'all' && animal.status !== statusFilter) return false;
      if (selectedShelterId !== 'all' && animal.shelterId !== selectedShelterId) return false;
      if (radiusKm !== null && distanceKm !== null && distanceKm > radiusKm) return false;
      return true;
    });

    if (sortBy === 'nearest' && userLocation) {
      filtered.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    } else if (sortBy === 'youngest') {
      filtered.sort((a, b) => a.animal.ageMonths - b.animal.ageMonths);
    }

    return filtered;
  }, [
    animals,
    searchQuery,
    speciesFilter,
    ageFilter,
    genderFilter,
    cityFilter,
    statusFilter,
    selectedShelterId,
    radiusKm,
    sortBy,
    userLocation,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSpeciesFilter('all');
    setAgeFilter('all');
    setGenderFilter('all');
    setCityFilter('all');
    setStatusFilter('all');
    setSelectedShelterId('all');
    setRadiusKm(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2923] headline-balance">
            Katalog Hewan Adopsi
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#55635B]">
            Cari sahabat baru Anda berdasarkan jenis, usia, lokasi shelter, dan jarak terdekat.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4EFE6] hover:bg-[#EAE3D5] text-sm font-medium text-[#1F2923] whitespace-nowrap shrink-0"
        >
          <MapPin className="w-4 h-4 text-[#6B8F71]" />
          <span>{showMap ? 'Sembunyikan Peta Shelter' : 'Tampilkan Peta Shelter'}</span>
        </button>
      </div>

      {showMap && (
        <ShelterMap
          shelters={shelters}
          animals={animals}
          userLocation={userLocation}
          onChangeUserLocation={(loc) => {
            onChangeUserLocation(loc);
            if (loc) setSortBy('nearest');
          }}
          selectedShelterId={selectedShelterId}
          onSelectShelter={setSelectedShelterId}
          radiusKm={radiusKm}
          onChangeRadiusKm={setRadiusKm}
        />
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#55635B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama hewan, ras, atau nama shelter..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] placeholder:text-[#55635B]/70 focus:outline-none focus:border-[#6B8F71]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter jenis hewan"
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value as Species | 'all')}
              className="px-3.5 py-2.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] focus:outline-none focus:border-[#6B8F71]"
            >
              <option value="all">Semua Jenis</option>
              <option value="Kucing">Kucing</option>
              <option value="Anjing">Anjing</option>
              <option value="Kelinci">Kelinci</option>
              <option value="Hamster">Hamster</option>
              <option value="Burung">Burung</option>
            </select>

            <select
              aria-label="Filter umur hewan"
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value as AgeCategory | 'all')}
              className="px-3.5 py-2.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] focus:outline-none focus:border-[#6B8F71]"
            >
              <option value="all">Semua Umur</option>
              <option value="Bayi">Bayi (&lt; 6 bln)</option>
              <option value="Muda">Muda (6–24 bln)</option>
              <option value="Dewasa">Dewasa (&gt; 2 thn)</option>
            </select>

            <select
              aria-label="Filter jenis kelamin"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as Gender | 'all')}
              className="px-3.5 py-2.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] focus:outline-none focus:border-[#6B8F71]"
            >
              <option value="all">Semua Kelamin</option>
              <option value="Jantan">Jantan</option>
              <option value="Betina">Betina</option>
            </select>

            <select
              aria-label="Filter lokasi kota"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] focus:outline-none focus:border-[#6B8F71]"
            >
              <option value="all">Semua Kota</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter status ketersediaan"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AnimalStatus | 'all')}
              className="px-3.5 py-2.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] focus:outline-none focus:border-[#6B8F71]"
            >
              <option value="all">Semua Status</option>
              <option value="available">Tersedia</option>
              <option value="in_process">Sedang Proses</option>
              <option value="adopted">Sudah Diadopsi</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1F2923]/8 text-sm">
          <div className="flex flex-wrap items-center gap-3 text-[#55635B]">
            <span className="tabular-nums font-medium text-[#1F2923]">
              Menampilkan {filteredAnimals.length} hewan
            </span>
            {selectedShelterId !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedShelterId('all')}
                className="text-xs font-medium text-[#54755A] underline"
              >
                Hapus filter pin shelter
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs text-[#55635B] flex items-center gap-2">
              <span>Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'nearest' | 'newest' | 'youngest')}
                className="px-2.5 py-1.5 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-xs font-medium text-[#1F2923]"
              >
                {userLocation && <option value="nearest">Jarak Terdekat</option>}
                <option value="newest">Terbaru</option>
                <option value="youngest">Umur Termuda</option>
              </select>
            </label>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55635B] hover:text-[#1F2923]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loadingCatalog ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#1F2923]/8 rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-[#F4EFE6]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-28 bg-[#F4EFE6] rounded" />
                <div className="h-5 w-40 bg-[#F4EFE6] rounded" />
                <div className="h-3 w-48 bg-[#F4EFE6] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredAnimals.length === 0 ? (
        <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-12 text-center">
          <h3 className="font-display text-lg font-semibold text-[#1F2923]">
            Tidak Ada Hewan yang Cocok dengan Filter Anda
          </h3>
          <p className="mt-2 text-sm text-[#55635B] max-w-md mx-auto">
            Coba perluas jarak radius pencarian atau atur ulang filter kategori dan kota untuk melihat lebih banyak hewan.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 px-5 py-2.5 rounded-lg bg-[#6B8F71] text-white text-sm font-medium hover:bg-[#54755A] transition-colors"
          >
            Tampilkan Semua Hewan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnimals.map(({ animal, distanceKm }) => (
            <PetCard
              key={animal.id}
              animal={animal}
              distanceKm={distanceKm}
              isWishlisted={wishlist.some((w) => w.animalId === animal.id)}
              onToggleWishlist={onToggleWishlist}
              onViewDetail={onViewAnimal}
            />
          ))}
        </div>
      )}
    </div>
  );
};
