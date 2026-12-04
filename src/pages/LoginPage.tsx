import React from 'react';
import { PawPrint, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageRoute } from '../types/pawpal';

interface LoginPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { user, isAdmin, authLoading, authError, loginWithGoogle } = useAuth();

  if (user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#E9F0EA] text-[#54755A] mx-auto flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1F2923]">
            Anda Sudah Masuk
          </h1>
          <p className="text-sm text-[#55635B]">
            Masuk sebagai <strong>{user.displayName || user.email}</strong> ({isAdmin ? 'Admin' : 'Calon Adopter'}).
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('adopt')}
              className="px-5 py-2.5 rounded-xl bg-[#6B8F71] text-white text-sm font-medium"
            >
              Jelajahi Hewan
            </button>
            <button
              type="button"
              onClick={() => onNavigate(isAdmin ? 'admin' : 'my-adoption')}
              className="px-5 py-2.5 rounded-xl bg-[#F4EFE6] text-[#1F2923] text-sm font-medium"
            >
              {isAdmin ? 'Buka Dasbor Admin' : 'Adopsi Saya'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E9F0EA] text-[#6B8F71] mx-auto flex items-center justify-center">
            <PawPrint className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2923]">
            Masuk atau Daftar PAWPAL
          </h1>
          <p className="text-sm text-[#55635B] leading-relaxed">
            Gunakan akun Google Anda untuk masuk secara aman. Akun baru akan terdaftar otomatis sehingga Anda bisa menyimpan wishlist dan mengirim pengajuan adopsi.
          </p>
        </div>

        {authError && (
          <div className="p-3.5 rounded-xl bg-[#F6D8C6]/65 text-xs sm:text-sm text-[#6D422B]">
            {authError}
          </div>
        )}

        <button
          type="button"
          disabled={authLoading}
          onClick={async () => {
            const ok = await loginWithGoogle();
            if (ok) {
              onNavigate('adopt');
            }
          }}
          className="w-full py-3.5 px-5 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium transition-colors flex items-center justify-center gap-3 disabled:opacity-60"
        >
          <span>{authLoading ? 'Menghubungkan ke Google...' : 'Lanjutkan dengan Google'}</span>
        </button>

        <div className="pt-4 border-t border-[#1F2923]/8 text-xs text-[#55635B] leading-relaxed">
          Data kontak pribadi Anda tersimpan terisolasi dan hanya digunakan untuk keperluan verifikasi pengajuan adopsi oleh shelter mitra.
        </div>
      </div>
    </div>
  );
};
