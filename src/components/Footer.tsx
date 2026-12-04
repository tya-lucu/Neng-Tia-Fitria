import React from 'react';
import { PawPrint } from 'lucide-react';
import { PageRoute } from '../types/pawpal';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#1F2923]/10 bg-[#F4EFE6]/60 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 font-display text-xl font-bold text-[#1F2923]"
            >
              <PawPrint className="w-5 h-5 text-[#6B8F71]" aria-hidden="true" />
              <span>PAWPAL</span>
            </button>
            <p className="mt-3 text-sm font-medium text-[#1F2923]">
              Find Your Best Friend, Give Them a Forever Home.
            </p>
            <p className="mt-2 text-sm text-[#55635B] max-w-sm leading-relaxed">
              Platform adopsi hewan yang menghubungkan calon pemilik penuh kasih dengan shelter terpercaya di berbagai kota di Indonesia.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-[#1F2923] mb-3">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#55635B]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#1F2923]">
                  Beranda
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('adopt')} className="hover:text-[#1F2923]">
                  Adopsi Hewan
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('how-to-adopt')} className="hover:text-[#1F2923]">
                  Cara Adopsi
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#1F2923]">
                  Tentang Kami
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#1F2923]">
                  Kontak & Bantuan
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-semibold text-[#1F2923] mb-3">
              Wilayah Shelter Mitra
            </h3>
            <p className="text-sm text-[#55635B] leading-relaxed">
              Jakarta Selatan · Bogor · Bandung · Yogyakarta · Surabaya
            </p>
            <p className="mt-4 text-sm text-[#55635B]">
              Jam layanan konsultasi adopsi: Senin – Minggu, 09.00 – 17.30 WIB
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1F2923]/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#55635B]">
          <span>© {new Date().getFullYear()} PAWPAL Indonesia. Adopsi hewan secara bertanggung jawab.</span>
          <span>Kucing · Anjing · Kelinci · Hamster · Burung</span>
        </div>
      </div>
    </footer>
  );
};
