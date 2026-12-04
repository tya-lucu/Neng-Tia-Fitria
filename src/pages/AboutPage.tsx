import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seedData';
import { usePawpalData } from '../context/PawpalDataContext';
import { PageRoute } from '../types/pawpal';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { shelters, animals, adoptionHistory } = usePawpalData();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2923] headline-balance">
            Tentang PAWPAL
          </h1>
          <p className="text-base text-[#55635B] leading-relaxed">
            PAWPAL hadir sebagai jembatan antara shelter hewan terpercaya dengan keluarga calon adopter di Indonesia. Kami percaya setiap kucing, anjing, kelinci, hamster, dan burung berhak mendapatkan rumah yang aman, hangat, dan penuh komitmen.
          </p>
          <p className="text-base text-[#55635B] leading-relaxed">
            Setiap pengajuan adopsi melalui PAWPAL diperiksa langsung oleh pengelola shelter mitra—bukan disetujui otomatis—agar kecocokan karakter hewan dan kesiapan adopter terjaga demi kesejahteraan jangka panjang.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('adopt')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium"
            >
              <span>Kenali Hewan di Shelter</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-[#1F2923]/8 h-full min-h-[260px]">
            <img
              src={HERO_IMAGE_URL}
              alt="Lingkungan shelter dan keluarga PAWPAL"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6">
          <p className="font-display text-3xl font-bold text-[#1F2923] tabular-nums">
            {shelters.length}
          </p>
          <p className="text-sm font-medium text-[#1F2923] mt-1">Shelter Mitra Aktif</p>
          <p className="text-xs text-[#55635B] mt-1">
            Tersebar di Jakarta, Bogor, Bandung, Yogyakarta, dan Surabaya.
          </p>
        </div>
        <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6">
          <p className="font-display text-3xl font-bold text-[#1F2923] tabular-nums">
            {animals.filter((a) => a.status === 'available').length}
          </p>
          <p className="text-sm font-medium text-[#1F2923] mt-1">Hewan Siap Diadopsi</p>
          <p className="text-xs text-[#55635B] mt-1">
            Seluruh profil kesehatan dan riwayat vaksin tercatat transparan.
          </p>
        </div>
        <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6">
          <p className="font-display text-3xl font-bold text-[#1F2923] tabular-nums">
            {adoptionHistory.length + animals.filter((a) => a.status === 'adopted').length}
          </p>
          <p className="text-sm font-medium text-[#1F2923] mt-1">Kisah Adopsi Berhasil</p>
          <p className="text-xs text-[#55635B] mt-1">
            Terpantau hingga proses serah terima di shelter selesai.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#1F2923]">
          Jaringan Shelter Mitra PAWPAL
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {shelters.map((shelter) => (
            <div
              key={shelter.id}
              className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2923]">
                <MapPin className="w-4 h-4 text-[#6B8F71]" />
                <span>{shelter.name}</span>
              </div>
              <p className="text-xs text-[#55635B]">
                {shelter.district}, {shelter.city}
              </p>
              <p className="text-xs text-[#1F2923]">{shelter.address}</p>
              <p className="text-xs text-[#54755A] font-medium pt-1">
                Jam Kunjungan: {shelter.hours}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
