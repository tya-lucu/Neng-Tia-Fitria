import React, { useState } from 'react';
import { Bell, Check, Heart, Pencil, Trash2, User } from 'lucide-react';
import { PetMedia } from '../components/PetMedia';
import { useAuth } from '../context/AuthContext';
import { usePawpalData } from '../context/PawpalDataContext';
import { AdoptionRequest, Animal, PageRoute, RequestStatus } from '../types/pawpal';
import { formatFirestoreDate } from '../utils/validation';

interface MyAdoptionPageProps {
  onNavigate: (page: PageRoute) => void;
  onViewAnimal: (animal: Animal) => void;
  onToast: (message: string) => void;
}

const STATUS_META: Record<RequestStatus, { label: string; tone: string; step: number }> = {
  pending: { label: 'Pending (Menunggu Pemeriksaan)', tone: 'bg-[#F4EFE6] text-[#55635B]', step: 1 },
  under_review: { label: 'Under Review (Sedang Diperiksa)', tone: 'bg-[#F6D8C6]/70 text-[#6D422B]', step: 2 },
  approved: { label: 'Approved (Disetujui)', tone: 'bg-[#E9F0EA] text-[#3F6245]', step: 3 },
  rejected: { label: 'Rejected (Ditolak)', tone: 'bg-[#FBE8E4] text-[#8F3A2B]', step: 0 },
  completed: { label: 'Completed (Adopsi Selesai)', tone: 'bg-[#6B8F71] text-white', step: 4 },
};

export const MyAdoptionPage: React.FC<MyAdoptionPageProps> = ({
  onNavigate,
  onViewAnimal,
  onToast,
}) => {
  const { user, profile, privateInfo, authError, authLoading, loginWithGoogle, updatePrivateInfo } =
    useAuth();
  const {
    animals,
    myRequests,
    wishlist,
    notifications,
    toggleWishlist,
    markNotificationRead,
    updatePendingRequest,
  } = usePawpalData();

  const [tab, setTab] = useState<'requests' | 'wishlist' | 'notifications' | 'profile'>('requests');
  const [editingReq, setEditingReq] = useState<AdoptionRequest | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editOccupation, setEditOccupation] = useState('');
  const [editExperience, setEditExperience] = useState('');
  const [editReason, setEditReason] = useState('');
  const [editHousing, setEditHousing] = useState('');

  // Profile state
  const [profName, setProfName] = useState(profile?.displayName || user?.displayName || '');
  const [profPhone, setProfPhone] = useState(privateInfo?.phone || '');
  const [profAddress, setProfAddress] = useState(privateInfo?.address || '');
  const [profOccupation, setProfOccupation] = useState(privateInfo?.occupation || '');
  const [savingProfile, setSavingProfile] = useState(false);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-8 text-center space-y-5">
          <h1 className="font-display text-2xl font-bold text-[#1F2923]">
            Portal Adopsi Saya
          </h1>
          <p className="text-sm text-[#55635B]">
            Masuk dengan akun Google Anda untuk melihat status pengajuan adopsi, daftar hewan favorit (wishlist), dan notifikasi dari shelter.
          </p>
          {authError && (
            <div className="p-3.5 rounded-xl bg-[#F6D8C6]/65 text-xs sm:text-sm text-[#6D422B] text-left">
              {authError}
            </div>
          )}
          <button
            type="button"
            disabled={authLoading}
            onClick={() => void loginWithGoogle()}
            className="px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium disabled:opacity-60"
          >
            {authLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const openEditRequest = (req: AdoptionRequest) => {
    setEditingReq(req);
    setEditPhone(req.phone);
    setEditAddress(req.address);
    setEditOccupation(req.occupation);
    setEditExperience(req.petExperience);
    setEditReason(req.reason);
    setEditHousing(req.housingCondition);
  };

  const handleSaveEditedRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReq) return;
    await updatePendingRequest(editingReq.id, {
      phone: editPhone,
      address: editAddress,
      occupation: editOccupation,
      petExperience: editExperience,
      reason: editReason,
      housingCondition: editHousing,
    });
    setEditingReq(null);
    onToast('Detail pengajuan berhasil diperbarui.');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updatePrivateInfo({
        displayName: profName,
        phone: profPhone,
        address: profAddress,
        occupation: profOccupation,
      });
      onToast('Profil Anda berhasil disimpan.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1F2923]">
            Dashboard Adopsi Saya
          </h1>
          <p className="mt-1 text-sm text-[#55635B]">
            Pantau pengajuan adopsi, hewan wishlist, dan notifikasi terbaru untuk {profile?.displayName || user.displayName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4EFE6] rounded-xl">
          {[
            { id: 'requests', label: `Pengajuan (${myRequests.length})` },
            { id: 'wishlist', label: `Wishlist (${wishlist.length})` },
            { id: 'notifications', label: unreadCount > 0 ? `Notifikasi (${unreadCount})` : 'Notifikasi' },
            { id: 'profile', label: 'Profil' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as typeof tab);
                if (item.id === 'profile') {
                  setProfName(profile?.displayName || user.displayName || '');
                  setProfPhone(privateInfo?.phone || '');
                  setProfAddress(privateInfo?.address || '');
                  setProfOccupation(privateInfo?.occupation || '');
                }
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-white text-[#1F2923] shadow-sm'
                  : 'text-[#55635B] hover:text-[#1F2923]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab: Pengajuan Adopsi */}
      {tab === 'requests' && (
        <div className="space-y-4">
          {myRequests.length === 0 ? (
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-12 text-center space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                Belum Ada Pengajuan Adopsi
              </h2>
              <p className="text-sm text-[#55635B] max-w-md mx-auto">
                Anda belum mengajukan adopsi hewan apa pun. Jelajahi katalog kami untuk menemukan sahabat baru Anda.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('adopt')}
                className="px-5 py-2.5 rounded-xl bg-[#6B8F71] text-white text-sm font-medium"
              >
                Cari Hewan Sekarang
              </button>
            </div>
          ) : (
            myRequests.map((req) => {
              const meta = STATUS_META[req.status];
              return (
                <article
                  key={req.id}
                  className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F4EFE6] shrink-0">
                        <PetMedia
                          src={req.animalImageUrl}
                          alt={req.animalName}
                          species={req.animalSpecies}
                          name={req.animalName}
                        />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#1F2923]">
                          {req.animalName}
                        </h3>
                        <p className="text-xs text-[#55635B]">
                          {req.animalSpecies} · {req.shelterName}, {req.shelterCity}
                        </p>
                        <p className="text-xs text-[#55635B] mt-1 tabular-nums">
                          Diajukan pada {formatFirestoreDate(req.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${meta.tone}`}>
                        {meta.label}
                      </span>
                      {req.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => openEditRequest(req)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#54755A] hover:text-[#1F2923]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Perbarui Data Pengajuan</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Progress Steps */}
                  {req.status !== 'rejected' && (
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {[
                        { s: 1, name: 'Pending' },
                        { s: 2, name: 'Under Review' },
                        { s: 3, name: 'Approved' },
                        { s: 4, name: 'Completed' },
                      ].map((stage) => {
                        const reached = meta.step >= stage.s;
                        return (
                          <div key={stage.s} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                reached ? 'bg-[#6B8F71]' : 'bg-[#F4EFE6]'
                              }`}
                            />
                            <p
                              className={`text-[11px] font-medium ${
                                reached ? 'text-[#1F2923]' : 'text-[#55635B]'
                              }`}
                            >
                              {stage.name}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {req.adminNotes && (
                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#1F2923]/8">
                      <p className="text-xs font-semibold text-[#55635B] mb-1">
                        Catatan dari Admin Shelter
                      </p>
                      <p className="text-sm text-[#1F2923]">{req.adminNotes}</p>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* Tab: Wishlist */}
      {tab === 'wishlist' && (
        <div>
          {wishlist.length === 0 ? (
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-12 text-center space-y-4">
              <Heart className="w-8 h-8 text-[#6B8F71] mx-auto" />
              <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                Wishlist Masih Kosong
              </h2>
              <p className="text-sm text-[#55635B]">
                Klik ikon hati pada hewan yang Anda sukai untuk menyimpannya di sini.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('adopt')}
                className="px-5 py-2.5 rounded-xl bg-[#6B8F71] text-white text-sm font-medium"
              >
                Jelajahi Katalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map((item) => {
                const fullAnimal = animals.find((a) => a.id === item.animalId);
                return (
                  <div
                    key={item.animalId}
                    className="bg-white border border-[#1F2923]/8 rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#F4EFE6]">
                      <PetMedia
                        src={fullAnimal?.imageUrl || item.imageUrl}
                        alt={item.animalName}
                        species={item.species}
                        name={item.animalName}
                      />
                    </div>
                    <div className="p-5 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#1F2923]">
                          {item.animalName}
                        </h3>
                        <p className="text-xs text-[#55635B]">
                          {item.species} · {item.shelterCity}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {fullAnimal && (
                          <button
                            type="button"
                            onClick={() => onViewAnimal(fullAnimal)}
                            className="px-3.5 py-2 rounded-lg bg-[#F4EFE6] text-xs font-medium text-[#1F2923]"
                          >
                            Detail
                          </button>
                        )}
                        {fullAnimal && (
                          <button
                            type="button"
                            onClick={() => void toggleWishlist(fullAnimal)}
                            aria-label={`Hapus ${item.animalName} dari wishlist`}
                            className="p-2 rounded-lg text-[#8F3A2B] hover:bg-[#FBE8E4]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Notifications */}
      {tab === 'notifications' && (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-12 text-center space-y-3">
              <Bell className="w-8 h-8 text-[#6B8F71] mx-auto" />
              <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                Belum Ada Notifikasi
              </h2>
              <p className="text-sm text-[#55635B]">
                Pemberitahuan otomatis akan muncul di sini saat Admin memperbarui status pengajuan adopsi Anda.
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  notif.read
                    ? 'bg-white border-[#1F2923]/8'
                    : 'bg-[#E9F0EA]/60 border-[#6B8F71]/40'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-[#1F2923]">{notif.title}</p>
                  <p className="text-sm text-[#55635B] mt-1">{notif.message}</p>
                  <p className="text-xs text-[#55635B] mt-2 tabular-nums">
                    {formatFirestoreDate(notif.createdAt)}
                  </p>
                </div>
                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(notif.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#1F2923]/12 text-xs font-medium text-[#1F2923] whitespace-nowrap shrink-0"
                  >
                    <Check className="w-3.5 h-3.5 text-[#6B8F71]" />
                    <span>Tandai Dibaca</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Profile */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#1F2923]/8 rounded-3xl p-6 sm:p-8 max-w-2xl space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-[#1F2923]/8">
            <div className="w-11 h-11 rounded-full bg-[#E9F0EA] text-[#54755A] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                Informasi Profil & Kontak
              </h2>
              <p className="text-xs text-[#55635B]">{user.email}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Nama Tampilan
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Nomor Telepon / WhatsApp
            </label>
            <input
              type="tel"
              maxLength={30}
              value={profPhone}
              onChange={(e) => setProfPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Pekerjaan
            </label>
            <input
              type="text"
              maxLength={100}
              value={profOccupation}
              onChange={(e) => setProfOccupation(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2923] mb-1.5">
              Alamat Lengkap
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={profAddress}
              onChange={(e) => setProfAddress(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-3 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium disabled:opacity-60"
          >
            {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </form>
      )}

      {/* Modal Edit Pending Request */}
      {editingReq && (
        <div className="fixed inset-0 z-50 bg-[#1F2923]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedRequest}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display text-lg font-semibold text-[#1F2923]">
              Perbarui Data Pengajuan — {editingReq.animalName}
            </h3>
            <div className="space-y-3">
              <input
                type="tel"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="Nomor telepon"
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
              <input
                type="text"
                required
                value={editOccupation}
                onChange={(e) => setEditOccupation(e.target.value)}
                placeholder="Pekerjaan"
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
              <input
                type="text"
                required
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                placeholder="Alamat lengkap"
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
              <input
                type="text"
                required
                value={editHousing}
                onChange={(e) => setEditHousing(e.target.value)}
                placeholder="Kondisi tempat tinggal"
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
              <textarea
                rows={2}
                required
                value={editExperience}
                onChange={(e) => setEditExperience(e.target.value)}
                placeholder="Pengalaman memelihara hewan"
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
              <textarea
                rows={3}
                required
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Alasan mengadopsi"
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingReq(null)}
                className="px-4 py-2 rounded-lg bg-[#F4EFE6] text-sm font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#6B8F71] text-white text-sm font-medium"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
