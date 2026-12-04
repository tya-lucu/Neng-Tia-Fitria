import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PageRoute } from '../types/pawpal';

interface HowToAdoptPageProps {
  onNavigate: (page: PageRoute) => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Jelajahi Katalog & Shelter Terdekat',
    desc: 'Gunakan fitur pencarian dan peta shelter untuk menemukan kucing, anjing, kelinci, hamster, atau burung di kota terdekat Anda.',
  },
  {
    num: '02',
    title: 'Pelajari Profil Kesehatan & Karakter',
    desc: 'Baca riwayat vaksinasi, kondisi medis, dan sifat harian hewan untuk memastikan kecocokan dengan kondisi rumah Anda.',
  },
  {
    num: '03',
    title: 'Masuk & Kirim Formulir Pengajuan',
    desc: 'Login menggunakan akun Google Anda lalu isi formulir adopsi berisi informasi tempat tinggal, pengalaman, dan komitmen perawatan.',
  },
  {
    num: '04',
    title: 'Pemeriksaan & Persetujuan Admin Shelter',
    desc: 'Tim shelter meninjau kelayakan pengajuan Anda secara bertanggung jawab dan memberikan pembaruan status langsung di Adopsi Saya.',
  },
  {
    num: '05',
    title: 'Kenalan di Shelter & Bawa Pulang',
    desc: 'Setelah status Disetujui (Approved), jadwalkan kunjungan serah terima ke shelter mitra untuk menyambut anggota keluarga baru Anda.',
  },
];

const REQUIREMENTS = [
  'Berusia minimal 18 tahun atau mendapat persetujuan penuh dari wali/keluarga serumah.',
  'Memiliki tempat tinggal yang aman, nyaman, dan diizinkan memelihara hewan.',
  'Berkomitmen menyediakan makanan bergizi, air bersih, serta pemeriksaan dokter hewan rutin.',
  'Tidak akan memindahtangankan, menjual, atau menelantarkan hewan yang diadopsi.',
  'Bersedia dihubungi pihak shelter untuk kunjungan atau pembaruan kabar pasca-adopsi.',
];

export const HowToAdoptPage: React.FC<HowToAdoptPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2923] headline-balance">
          Cara Mengadopsi di PAWPAL
        </h1>
        <p className="mt-3 text-base text-[#55635B] leading-relaxed">
          Setiap pengajuan diperiksa secara manual oleh pengelola shelter demi memastikan hewan mendapatkan keluarga yang tepat dan bertanggung jawab.
        </p>
      </div>

      <div className="space-y-4">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="bg-white border border-[#1F2923]/8 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6"
          >
            <span className="font-display text-2xl font-bold text-[#6B8F71] tabular-nums shrink-0">
              {step.num}
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                {step.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#55635B] leading-relaxed">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <section className="bg-[#F4EFE6]/80 border border-[#1F2923]/8 rounded-3xl p-6 sm:p-10 space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#1F2923]">
          Persyaratan & Komitmen Calon Adopter
        </h2>
        <ul className="space-y-3">
          {REQUIREMENTS.map((req) => (
            <li key={req} className="flex items-start gap-3 text-sm sm:text-base text-[#1F2923]">
              <Check className="w-5 h-5 text-[#54755A] shrink-0 mt-0.5" />
              <span>{req}</span>
            </li>
          ))}
        </ul>

        <div className="pt-4">
          <button
            type="button"
            onClick={() => onNavigate('adopt')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium transition-colors"
          >
            <span>Lihat Hewan yang Tersedia</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
