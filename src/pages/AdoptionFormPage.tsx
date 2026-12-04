import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PetMedia } from '../components/PetMedia';
import { useAuth } from '../context/AuthContext';
import { usePawpalData } from '../context/PawpalDataContext';
import { Animal, PageRoute } from '../types/pawpal';

interface AdoptionFormPageProps {
  animal: Animal;
  onBack: () => void;
  onNavigate: (page: PageRoute) => void;
  onToast: (message: string) => void;
}

export const AdoptionFormPage: React.FC<AdoptionFormPageProps> = ({
  animal,
  onBack,
  onNavigate,
  onToast,
}) => {
  const { user, profile, privateInfo, authError, authLoading, loginWithGoogle, updatePrivateInfo } =
    useAuth();
  const { submitAdoptionRequest, isPreviewCatalog } = usePawpalData();

  const [fullName, setFullName] = useState(
    profile?.displayName || user?.displayName || '',
  );
  const [email, setEmail] = useState(privateInfo?.email || user?.email || '');
  const [phone, setPhone] = useState(privateInfo?.phone || '');
  const [address, setAddress] = useState(privateInfo?.address || '');
  const [occupation, setOccupation] = useState(privateInfo?.occupation || '');
  const [petExperience, setPetExperience] = useState('');
  const [reason, setReason] = useState('');
  const [housingCondition, setHousingCondition] = useState('Rumah Pribadi (Halaman Berpagar)');
  const [commitmentAgreed, setCommitmentAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-8 text-center space-y-5">
          <h1 className="font-display text-2xl font-bold text-[#1F2923]">
            Masuk untuk Mengajukan Adopsi
          </h1>
          <p className="text-sm text-[#55635B] leading-relaxed">
            Agar pengajuan adopsi untuk <strong>{animal.name}</strong> tersimpan dan statusnya dapat Anda pantau, silakan masuk terlebih dahulu menggunakan akun Google Anda.
          </p>
          {authError && (
            <div className="p-3.5 rounded-xl bg-[#F6D8C6]/65 text-xs sm:text-sm text-[#6D422B] text-left">
              {authError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void loginWithGoogle()}
              className="px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium transition-colors disabled:opacity-60"
            >
              {authLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 rounded-xl bg-[#F4EFE6] text-[#1F2923] text-sm font-medium"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#E9F0EA] text-[#54755A] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1F2923]">
            Pengajuan Adopsi Terkirim
          </h1>
          <p className="text-sm text-[#55635B] leading-relaxed">
            Formulir pengajuan adopsi untuk <strong>{animal.name}</strong> telah diterima dengan status <strong>Pending</strong>. Tim Admin shelter akan memeriksa data Anda segera.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => onNavigate('my-adoption')}
              className="px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium"
            >
              Pantau di Adopsi Saya
            </button>
            <button
              type="button"
              onClick={() => onNavigate('adopt')}
              className="px-5 py-3 rounded-xl bg-[#F4EFE6] text-[#1F2923] text-sm font-medium"
            >
              Kembali ke Katalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      fullName.trim().length < 2 ||
      email.trim().length < 3 ||
      phone.trim().length < 6 ||
      address.trim().length < 5 ||
      occupation.trim().length < 2 ||
      petExperience.trim().length < 2 ||
      reason.trim().length < 5
    ) {
      setError('Mohon lengkapi seluruh kolom formulir dengan informasi yang jelas.');
      return;
    }

    if (!commitmentAgreed) {
      setError('Anda wajib menyetujui pernyataan komitmen merawat hewan sebelum mengirim pengajuan.');
      return;
    }

    setSubmitting(true);
    try {
      await submitAdoptionRequest({
        animal,
        fullName,
        email,
        phone,
        address,
        occupation,
        petExperience,
        reason,
        housingCondition,
        commitmentAgreed,
      });
      await updatePrivateInfo({
        displayName: fullName,
        phone,
        address,
        occupation,
      });
      onToast(`Pengajuan adopsi untuk ${animal.name} berhasil dikirim.`);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pengajuan adopsi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#55635B] hover:text-[#1F2923]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Detail {animal.name}</span>
      </button>

      <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[#1F2923]/8">
          <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F4EFE6] shrink-0">
            <PetMedia
              src={animal.imageUrl}
              alt={animal.name}
              species={animal.species}
              name={animal.name}
            />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1F2923]">
              Formulir Pengajuan Adopsi: {animal.name}
            </h1>
            <p className="text-sm text-[#55635B] mt-0.5">
              {animal.species} · {animal.breed} · {animal.shelterName}, {animal.city}
            </p>
          </div>
        </div>

        {isPreviewCatalog && (
          <div className="mt-6 p-4 rounded-xl bg-[#F6D8C6]/60 text-sm text-[#6D422B]">
            Catatan: Database shelter belum terisi oleh Admin awal. Hubungi Admin atau login sebagai Admin agar data hewan aktif di database sebelum mengirim pengajuan.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Rania Putri"
                className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                Email Aktif
              </label>
              <input
                type="email"
                required
                maxLength={150}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="tel"
                required
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                Pekerjaan
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Contoh: Desainer Produk / Karyawan Swasta"
                className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Alamat Lengkap Tempat Tinggal
            </label>
            <input
              type="text"
              required
              maxLength={300}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jalan, nomor rumah, kecamatan, dan kota"
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Kondisi Tempat Tinggal
            </label>
            <select
              value={housingCondition}
              onChange={(e) => setHousingCondition(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
            >
              <option value="Rumah Pribadi (Halaman Berpagar)">Rumah Pribadi (Halaman Berpagar)</option>
              <option value="Rumah Pribadi (Dalam Ruangan)">Rumah Pribadi (Dalam Ruangan)</option>
              <option value="Apartemen / Kondominium Ramah Hewan">Apartemen / Kondominium Ramah Hewan</option>
              <option value="Rumah Kontrakan (Sudah Izin Pemilik)">Rumah Kontrakan (Sudah Izin Pemilik)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Pengalaman Memelihara Hewan
            </label>
            <textarea
              required
              rows={3}
              maxLength={400}
              value={petExperience}
              onChange={(e) => setPetExperience(e.target.value)}
              placeholder="Ceritakan pengalaman Anda sebelumnya atau apakah ada hewan lain di rumah saat ini..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Alasan Ingin Mengadopsi {animal.name}
            </label>
            <textarea
              required
              rows={3}
              maxLength={800}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ceritakan motivasi dan rencana perawatan harian Anda..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#6B8F71]"
            />
          </div>

          <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F4EFE6]/75 border border-[#1F2923]/8 cursor-pointer">
            <input
              type="checkbox"
              checked={commitmentAgreed}
              onChange={(e) => setCommitmentAgreed(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#6B8F71]"
            />
            <span className="text-sm text-[#1F2923] leading-relaxed">
              Saya menyatakan data di atas benar dan berkomitmen merawat {animal.name} dengan penuh tanggung jawab, menyediakan pakan layak, perawatan kesehatan, serta tidak memperjualbelikannya.
            </span>
          </label>

          {error && (
            <p className="text-sm text-[#8F3A2B] bg-[#F6D8C6]/55 px-4 py-3 rounded-xl">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 rounded-xl bg-[#F4EFE6] text-[#1F2923] text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium transition-colors disabled:opacity-60"
            >
              {submitting ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan Adopsi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
