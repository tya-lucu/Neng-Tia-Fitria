import React from 'react';
import { ArrowRight, Bird, Cat, Dog, MapPin, Rabbit, Sparkles } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seedData';
import { PetCard } from '../components/PetCard';
import { PetMedia } from '../components/PetMedia';
import { usePawpalData } from '../context/PawpalDataContext';
import { Animal, PageRoute, Species, UserLocation } from '../types/pawpal';
import { calculateDistanceKm } from '../utils/validation';

interface HomePageProps {
  userLocation: UserLocation | null;
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (species: Species) => void;
  onViewAnimal: (animal: Animal) => void;
  onToggleWishlist: (animal: Animal) => void;
}

const SPECIES_LIST: {
  species: Species;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  { species: 'Kucing', subtitle: 'Sahabat tenang & penyayang', icon: <Cat className="w-5 h-5" /> },
  { species: 'Anjing', subtitle: 'Penjaga setia & aktif', icon: <Dog className="w-5 h-5" /> },
  { species: 'Kelinci', subtitle: 'Lembut & mudah dirawat', icon: <Rabbit className="w-5 h-5" /> },
  { species: 'Hamster', subtitle: 'Kecil, lincah & ramah ruang', icon: <Sparkles className="w-5 h-5" /> },
  { species: 'Burung', subtitle: 'Ceria berkicau setiap pagi', icon: <Bird className="w-5 h-5" /> },
];

export const HomePage: React.FC<HomePageProps> = ({
  userLocation,
  onNavigate,
  onSelectCategory,
  onViewAnimal,
  onToggleWishlist,
}) => {
  const { animals, shelters, adoptionHistory, wishlist } = usePawpalData();

  const availableAnimals = animals.filter((a) => a.status === 'available');
  const adoptedCount =
    adoptionHistory.length + animals.filter((a) => a.status === 'adopted').length;
  const latestAnimals = availableAnimals.slice(0, 6);

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="pt-8 sm:pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8">
              <p className="text-sm font-medium text-[#54755A] mb-3">
                PAWPAL · Platform Adopsi Hewan Indonesia
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#1F2923] leading-[1.12] headline-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                Temukan Sahabat Baru, Berikan Rumah Selamanya.
              </h1>

              <p className="mt-4 text-base sm:text-lg text-[#55635B] leading-relaxed max-w-xl">
                Find Your Best Friend, Give Them a Forever Home. Jelajahi kucing, anjing, kelinci, hamster, dan burung dari shelter terpercaya terdekat di sekitar Anda.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('adopt')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm sm:text-base font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8F71]"
                >
                  <span>Cari Hewan Sekarang</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('how-to-adopt')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE3D5] text-[#1F2923] text-sm sm:text-base font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Panduan Adopsi
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden bg-[#F4EFE6] border border-[#1F2923]/8 h-full min-h-[280px] sm:min-h-[380px]">
                <img
                  src={HERO_IMAGE_URL}
                  alt="Anak anjing dan kucing beristirahat hangat bersama di ruang keluarga PAWPAL"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column KPI Strip below hero */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] tabular-nums">
                {availableAnimals.length}
              </p>
              <p className="text-xs sm:text-sm text-[#55635B] mt-1">
                Hewan siap diadopsi saat ini
              </p>
            </div>
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] tabular-nums">
                {adoptedCount}
              </p>
              <p className="text-xs sm:text-sm text-[#55635B] mt-1">
                Hewan telah mendapat keluarga
              </p>
            </div>
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] tabular-nums">
                {shelters.length}
              </p>
              <p className="text-xs sm:text-sm text-[#55635B] mt-1">
                Shelter mitra terverifikasi
              </p>
            </div>
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] tabular-nums">
                5
              </p>
              <p className="text-xs sm:text-sm text-[#55635B] mt-1">
                Jenis hewan peliharaan
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Hewan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] headline-balance">
              Jelajahi Berdasarkan Jenis Hewan
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#55635B]">
              Pilih kategori hewan yang paling sesuai dengan gaya hidup dan hunian Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('adopt')}
            className="text-sm font-medium text-[#54755A] hover:text-[#1F2923] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>Lihat Semua Katalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {SPECIES_LIST.map((item) => {
            const count = availableAnimals.filter((a) => a.species === item.species).length;
            return (
              <button
                key={item.species}
                type="button"
                onClick={() => onSelectCategory(item.species)}
                className="group text-left bg-white hover:bg-[#E9F0EA]/60 border border-[#1F2923]/8 rounded-2xl p-5 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F4EFE6] group-hover:bg-white text-[#54755A] flex items-center justify-center mb-4 transition-colors">
                  {item.icon}
                </div>
                <h3 className="font-display text-base font-semibold text-[#1F2923]">
                  {item.species}
                </h3>
                <p className="text-xs text-[#55635B] mt-1">{item.subtitle}</p>
                <p className="mt-3 text-xs font-medium text-[#54755A] tabular-nums">
                  {count} tersedia
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daftar Hewan Terbaru */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] headline-balance">
              Hewan Siap Diadopsi
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#55635B]">
              Setiap hewan telah diperiksa kesehatannya dan dirawat oleh tim shelter mitra.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('adopt')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4EFE6] hover:bg-[#EAE3D5] text-sm font-medium text-[#1F2923] whitespace-nowrap shrink-0"
          >
            <MapPin className="w-4 h-4 text-[#6B8F71]" />
            <span>Cari di Peta Terdekat</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestAnimals.map((animal) => {
            const dist = userLocation
              ? calculateDistanceKm(userLocation.lat, userLocation.lng, animal.lat, animal.lng)
              : null;
            return (
              <PetCard
                key={animal.id}
                animal={animal}
                distanceKm={dist}
                isWishlisted={wishlist.some((w) => w.animalId === animal.id)}
                onToggleWishlist={onToggleWishlist}
                onViewDetail={onViewAnimal}
              />
            );
          })}
        </div>
      </section>

      {/* Cerita Adopsi Berhasil */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F4EFE6]/75 border border-[#1F2923]/8 rounded-3xl p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923] headline-balance">
              Kisah Adopsi yang Berhasil
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#55635B]">
              Cerita nyata dari keluarga yang telah membuka hati dan rumah mereka bersama PAWPAL.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {adoptionHistory.slice(0, 3).map((story) => (
              <article
                key={story.id}
                className="bg-white border border-[#1F2923]/8 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F4EFE6]">
                  <PetMedia
                    src={story.animalImageUrl}
                    alt={`${story.animalName} bersama keluarga ${story.adopterFirstName}`}
                    species={story.animalSpecies}
                    name={story.animalName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-sm text-[#1F2923] leading-relaxed">
                    “{story.story}”
                  </p>
                  <div className="pt-3 border-t border-[#1F2923]/8 text-xs text-[#55635B]">
                    <span className="font-semibold text-[#1F2923]">
                      {story.adopterFirstName} & {story.animalName}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{story.city}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{story.adoptedDateLabel}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
