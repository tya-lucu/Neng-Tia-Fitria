import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePawpalData } from '../context/PawpalDataContext';

interface ContactPageProps {
  onToast: (message: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onToast }) => {
  const { user, profile, authError, authLoading, loginWithGoogle } = useAuth();
  const { submitContactMessage } = usePawpalData();

  const [name, setName] = useState(profile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      setError('Silakan masuk dengan Google terlebih dahulu untuk mengirim pesan.');
      return;
    }
    if (name.trim().length < 2 || subject.trim().length < 2 || message.trim().length < 5) {
      setError('Mohon lengkapi nama, subjek, dan isi pesan Anda.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setSubject('');
      setMessage('');
      onToast('Pesan Anda berhasil dikirim ke tim PAWPAL.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2923] headline-balance">
          Kontak & Layanan Bantuan
        </h1>
        <p className="mt-2 text-base text-[#55635B]">
          Punya pertanyaan seputar prosedur adopsi, kunjungan shelter, atau pengajuan Anda? Tim PAWPAL siap membantu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#6B8F71] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1F2923]">Pusat Koordinasi PAWPAL</h2>
                <p className="text-sm text-[#55635B] mt-0.5">
                  Jl. Kemang Timur No. 48, Jakarta Selatan
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#6B8F71] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1F2923]">Email Layanan Adopter</h2>
                <p className="text-sm text-[#55635B] mt-0.5">halo@pawpal-adopt.id</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#6B8F71] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1F2923]">Jam Operasional</h2>
                <p className="text-sm text-[#55635B] mt-0.5">
                  Senin – Minggu, 09.00 – 17.30 WIB
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#1F2923]/8 rounded-3xl p-6 sm:p-8">
          {sent ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#6B8F71] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#1F2923]">
                Pesan Anda Telah Diterima
              </h2>
              <p className="text-sm text-[#55635B]">
                Tim PAWPAL akan meninjau pertanyaan Anda dan membalas melalui email yang terdaftar.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2.5 rounded-xl bg-[#F4EFE6] text-sm font-medium text-[#1F2923]"
              >
                Kirim Pesan Lainnya
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!user && (
                <div className="space-y-2">
                  <div className="p-4 rounded-xl bg-[#F4EFE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm text-[#1F2923]">
                      Masuk dengan Google terlebih dahulu agar pesan dapat tercatat ke tim bantuan.
                    </p>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void loginWithGoogle()}
                      className="px-4 py-2 rounded-lg bg-[#6B8F71] text-white text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      {authLoading ? 'Menghubungkan...' : 'Masuk Google'}
                    </button>
                  </div>
                  {authError && (
                    <div className="p-3 rounded-xl bg-[#F6D8C6]/65 text-xs text-[#6D422B]">
                      {authError}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                    Nama
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                  Subjek Pertanyaan
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Contoh: Jadwal kunjungan shelter Bandung"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
                  Pesan
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={1000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan pertanyaan atau masukan Anda..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                />
              </div>

              {error && (
                <p className="text-sm text-[#8F3A2B] bg-[#F6D8C6]/55 px-4 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium disabled:opacity-60"
              >
                {submitting ? 'Mengirim...' : 'Kirim Pesan'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
