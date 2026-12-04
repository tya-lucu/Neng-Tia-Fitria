import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PetMedia } from '../components/PetMedia';
import { usePawpalData } from '../context/PawpalDataContext';
import { Animal, AnimalStatus, UserLocation } from '../types/pawpal';
import { calculateDistanceKm } from '../utils/validation';

interface PetDetailPageProps {
  animal: Animal;
  userLocation: UserLocation | null;
  onBack: () => void;
  onAdoptClick: (animal: Animal) => void;
  onToggleWishlist: (animal: Animal) => void;
}

const STATUS_BADGE: Record<AnimalStatus, { label: string; desc: string; tone: string }> = {
  available: {
    label: 'Tersedia untuk Diadopsi',
    desc: 'Hewan ini siap menerima pengajuan adopsi baru.',
    tone: 'bg-[#E9F0EA] text-[#3F6245]',
  },
  in_process: {
    label: 'Sedang dalam Proses Adopsi',
    desc: 'Saat ini sudah ada pengajuan yang sedang ditinjau oleh shelter.',
    tone: 'bg-[#F6D8C6]/65 text-[#6D422B]',
  },
  adopted: {
    label: 'Sudah Diadopsi',
    desc: 'Hewan ini telah resmi menemukan keluarga barunya.',
    tone: 'bg-[#F4EFE6] text-[#55635B]',
  },
};

export const PetDetailPage: React.FC<PetDetailPageProps> = ({
  animal,
  userLocation,
  onBack,
  onAdoptClick,
  onToggleWishlist,
}) => {
  const { wishlist, myRequests } = usePawpalData();

  const isWishlisted = wishlist.some((w) => w.animalId === animal.id);
  const existingRequest = myRequests.find(
    (r) => r.animalId === animal.id && r.status !== 'rejected',
  );
  const distanceKm = userLocation
    ? calculateDistanceKm(userLocation.lat, userLocation.lng, animal.lat, animal.lng)
    : null;
  const statusInfo = STATUS_BADGE[animal.status];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#55635B] hover:text-[#1F2923] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Katalog Hewan</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Media + Shelter Location */}
        <div className="lg:col-span-6 space-y-5">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4EFE6] border border-[#1F2923]/8">
            <PetMedia
              src={animal.imageUrl}
              alt={`${animal.name}, ${animal.species} ${animal.breed}`}
              species={animal.species}
              name={animal.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2923]">
                <MapPin className="w-4 h-4 text-[#6B8F71]" />
                <span>{animal.shelterName}</span>
              </div>
              <p className="text-xs text-[#55635B]">{animal.address}</p>
              {distanceKm !== null && (
                <p className="text-xs font-medium text-[#3F6245] tabular-nums">
                  Berjarak {distanceKm} km dari lokasi Anda
                </p>
              )}
            </div>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${animal.lat},${animal.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4EFE6] hover:bg-[#EAE3D5] text-xs font-medium text-[#1F2923] whitespace-nowrap shrink-0"
            >
              <span>Lihat di Peta</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#6B8F71]" />
            </a>
          </div>
        </div>

        {/* Right: Detailed Profile & Adopt Action */}
        <div className="lg:col-span-6 bg-white border border-[#1F2923]/8 rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold ${statusInfo.tone}`}>
              {statusInfo.label}
            </span>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#1F2923]">
              {animal.name}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#55635B]">
              <span>{animal.species}</span>
              <span aria-hidden="true">·</span>
              <span>{animal.breed}</span>
              <span aria-hidden="true">·</span>
              <span>{animal.gender}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{animal.ageLabel}</span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#1F2923] leading-relaxed">
            {animal.description}
          </p>

          <div className="space-y-4 pt-4 border-t border-[#1F2923]/8">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#6B8F71] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold text-[#55635B]">Kondisi Kesehatan</h2>
                <p className="text-sm text-[#1F2923] mt-0.5">{animal.healthStatus}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#6B8F71] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold text-[#55635B]">Riwayat Vaksinasi</h2>
                <p className="text-sm text-[#1F2923] mt-0.5">{animal.vaccinationHistory}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#6B8F71] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold text-[#55635B]">Karakter & Sifat</h2>
                <p className="text-sm text-[#1F2923] mt-0.5">{animal.temperament}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1F2923]/8 space-y-3">
            {existingRequest ? (
              <div className="p-4 rounded-xl bg-[#E9F0EA] text-sm text-[#1F2923]">
                Anda sudah memiliki pengajuan aktif untuk {animal.name}. Pantau perkembangannya di halaman Adopsi Saya.
              </div>
            ) : animal.status !== 'available' ? (
              <div className="p-4 rounded-xl bg-[#F4EFE6] text-sm text-[#55635B]">
                {statusInfo.desc}
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={animal.status !== 'available' || Boolean(existingRequest)}
                onClick={() => onAdoptClick(animal)}
                className="flex-1 py-3.5 px-6 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] disabled:bg-[#55635B]/25 disabled:text-[#55635B] text-white text-sm sm:text-base font-medium transition-colors whitespace-nowrap"
              >
                {existingRequest
                  ? 'Pengajuan Sudah Terkirim'
                  : animal.status === 'available'
                    ? `Ajukan Adopsi ${animal.name}`
                    : 'Tidak Tersedia Saat Ini'}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(animal)}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE3D5] text-[#1F2923] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#D96B52] text-[#D96B52]' : 'text-[#55635B]'
                  }`}
                />
                <span>{isWishlisted ? 'Tersimpan' : 'Simpan Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
