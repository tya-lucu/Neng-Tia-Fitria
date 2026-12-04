import React from 'react';
import { ArrowRight, Heart, MapPin } from 'lucide-react';
import { Animal, AnimalStatus } from '../types/pawpal';
import { PetMedia } from './PetMedia';

interface PetCardProps {
  animal: Animal;
  distanceKm?: number | null;
  isWishlisted: boolean;
  onToggleWishlist: (animal: Animal) => void;
  onViewDetail: (animal: Animal) => void;
}

const STATUS_LABEL: Record<AnimalStatus, { text: string; tone: string }> = {
  available: { text: 'Tersedia untuk Diadopsi', tone: 'text-[#3F6245]' },
  in_process: { text: 'Sedang Proses Adopsi', tone: 'text-[#8C5B2B]' },
  adopted: { text: 'Sudah Diadopsi', tone: 'text-[#55635B]' },
};

export const PetCard: React.FC<PetCardProps> = ({
  animal,
  distanceKm,
  isWishlisted,
  onToggleWishlist,
  onViewDetail,
}) => {
  const statusInfo = STATUS_LABEL[animal.status];

  return (
    <article className="group bg-white border border-[#1F2923]/8 rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col">
      <div className="relative aspect-[4/3] bg-[#F4EFE6] overflow-hidden">
        <button
          type="button"
          onClick={() => onViewDetail(animal)}
          className="w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#6B8F71]"
          aria-label={`Lihat detail ${animal.name}`}
        >
          <PetMedia
            src={animal.imageUrl}
            alt={`${animal.name}, ${animal.species} ${animal.breed}`}
            species={animal.species}
            name={animal.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(animal);
          }}
          aria-label={isWishlisted ? `Hapus ${animal.name} dari wishlist` : `Simpan ${animal.name} ke wishlist`}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-[#1F2923]/8 flex items-center justify-center text-[#1F2923] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#6B8F71]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-[#D96B52] text-[#D96B52]' : 'text-[#55635B]'
            }`}
          />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold mb-1.5 ${statusInfo.tone}`}>
            {statusInfo.text}
          </p>

          <h3 className="font-display text-lg font-semibold text-[#1F2923] leading-snug">
            {animal.name}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#55635B]">
            <span>{animal.species}</span>
            <span aria-hidden="true">·</span>
            <span>{animal.breed}</span>
            <span aria-hidden="true">·</span>
            <span>{animal.gender}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{animal.ageLabel}</span>
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#55635B]">
            <MapPin className="w-3.5 h-3.5 text-[#6B8F71] shrink-0" aria-hidden="true" />
            <span className="truncate">{animal.city}</span>
            {distanceKm !== null && distanceKm !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-[#1F2923] shrink-0">
                  {distanceKm} km
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onViewDetail(animal)}
          className="w-full py-2.5 px-4 rounded-lg bg-[#F4EFE6] hover:bg-[#E9F0EA] text-[#1F2923] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <span>Lihat Detail</span>
          <ArrowRight className="w-4 h-4 text-[#6B8F71]" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
