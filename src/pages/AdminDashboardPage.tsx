import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Database,
  FileText,
  MapPin,
  PawPrint,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { PetMedia } from '../components/PetMedia';
import { PRESET_SPECIES_IMAGES } from '../data/seedData';
import { useAuth } from '../context/AuthContext';
import { usePawpalData } from '../context/PawpalDataContext';
import {
  AdoptionRequest,
  AgeCategory,
  Animal,
  AnimalStatus,
  Gender,
  PageRoute,
  RequestStatus,
  Shelter,
  Species,
} from '../types/pawpal';
import { compressImageToDataUrl, formatFirestoreDate } from '../utils/validation';

interface AdminDashboardPageProps {
  onNavigate: (page: PageRoute) => void;
  onToast: (message: string) => void;
}

type AdminTab = 'reports' | 'animals' | 'requests' | 'shelters' | 'users';

const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  pending: 'Pending',
  under_review: 'Under Review',
  approved: 'Approved',
  rejected: 'Rejected',
  completed: 'Completed',
};

const ANIMAL_STATUS_LABEL: Record<AnimalStatus, string> = {
  available: 'Tersedia',
  in_process: 'Dalam Proses',
  adopted: 'Diadopsi',
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
  onToast,
}) => {
  const { user, isAdmin, authError, authLoading, loginWithGoogle } = useAuth();
  const {
    animals,
    shelters,
    allRequests,
    adoptionHistory,
    allUsers,
    contactMessages,
    isPreviewCatalog,
    adminSaveAnimal,
    adminDeleteAnimal,
    adminSaveShelter,
    adminUpdateRequestStatus,
    adminResolveContactMessage,
    seedInitialData,
  } = usePawpalData();

  const [tab, setTab] = useState<AdminTab>('reports');
  const [reqFilter, setReqFilter] = useState<RequestStatus | 'all'>('all');
  const [animalSearch, setAnimalSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Animal Form Modal State
  const [animalModalOpen, setAnimalModalOpen] = useState(false);
  const [editingAnimalId, setEditingAnimalId] = useState<string | null>(null);
  const [aName, setAName] = useState('');
  const [aSpecies, setASpecies] = useState<Species>('Kucing');
  const [aBreed, setABreed] = useState('');
  const [aAgeMonths, setAAgeMonths] = useState(12);
  const [aAgeLabel, setAAgeLabel] = useState('1 Tahun');
  const [aAgeCategory, setAAgeCategory] = useState<AgeCategory>('Muda');
  const [aGender, setAGender] = useState<Gender>('Betina');
  const [aShelterId, setAShelterId] = useState(shelters[0]?.id || 'shelter-jaksel');
  const [aStatus, setAStatus] = useState<AnimalStatus>('available');
  const [aHealth, setAHealth] = useState('Sehat, bebas kutu dan parasit');
  const [aVaccination, setAVaccination] = useState('Vaksin dasar lengkap');
  const [aTemperament, setATemperament] = useState('Ramah, aktif, mudah beradaptasi');
  const [aDescription, setADescription] = useState('');
  const [aImageUrl, setAImageUrl] = useState(PRESET_SPECIES_IMAGES.Kucing);
  const [savingAnimal, setSavingAnimal] = useState(false);

  // Request Review Modal State
  const [reviewReq, setReviewReq] = useState<AdoptionRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [updatingReq, setUpdatingReq] = useState(false);

  // Shelter Form State
  const [sName, setSName] = useState('');
  const [sCity, setSCity] = useState('');
  const [sDistrict, setSDistrict] = useState('');
  const [sAddress, setSAddress] = useState('');
  const [sLat, setSLat] = useState('-6.2615');
  const [sLng, setSLng] = useState('106.8106');
  const [sHours, setSHours] = useState('09.00 – 17.30 WIB');
  const [savingShelter, setSavingShelter] = useState(false);

  const filteredRequests = useMemo(() => {
    if (reqFilter === 'all') return allRequests;
    return allRequests.filter((r) => r.status === reqFilter);
  }, [allRequests, reqFilter]);

  const filteredAnimals = useMemo(() => {
    const q = animalSearch.trim().toLowerCase();
    if (!q) return animals;
    return animals.filter((a) =>
      `${a.name} ${a.species} ${a.breed} ${a.city}`.toLowerCase().includes(q),
    );
  }, [animals, animalSearch]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#1F2923]/8 rounded-3xl p-8 text-center space-y-5">
          <h1 className="font-display text-2xl font-bold text-[#1F2923]">
            Akses Khusus Admin Shelter
          </h1>
          <p className="text-sm text-[#55635B] leading-relaxed">
            Halaman ini hanya dapat diakses oleh akun pengelola PAWPAL yang terdaftar.
          </p>
          {authError && (
            <div className="p-3.5 rounded-xl bg-[#F6D8C6]/65 text-xs sm:text-sm text-[#6D422B] text-left">
              {authError}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            {!user && (
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void loginWithGoogle()}
                className="px-6 py-3 rounded-xl bg-[#6B8F71] text-white text-sm font-medium disabled:opacity-60"
              >
                {authLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-5 py-3 rounded-xl bg-[#F4EFE6] text-[#1F2923] text-sm font-medium"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openNewAnimalModal = () => {
    setEditingAnimalId(null);
    setAName('');
    setASpecies('Kucing');
    setABreed('');
    setAAgeMonths(12);
    setAAgeLabel('1 Tahun');
    setAAgeCategory('Muda');
    setAGender('Betina');
    setAShelterId(shelters[0]?.id || 'shelter-jaksel');
    setAStatus('available');
    setAHealth('Sehat, sudah diperiksa dokter hewan');
    setAVaccination('Vaksin dasar lengkap');
    setATemperament('Ramah, tenang, akrab dengan manusia');
    setADescription('');
    setAImageUrl(PRESET_SPECIES_IMAGES.Kucing);
    setAnimalModalOpen(true);
  };

  const openEditAnimalModal = (animal: Animal) => {
    setEditingAnimalId(animal.id);
    setAName(animal.name);
    setASpecies(animal.species);
    setABreed(animal.breed);
    setAAgeMonths(animal.ageMonths);
    setAAgeLabel(animal.ageLabel);
    setAAgeCategory(animal.ageCategory);
    setAGender(animal.gender);
    setAShelterId(animal.shelterId);
    setAStatus(animal.status);
    setAHealth(animal.healthStatus);
    setAVaccination(animal.vaccinationHistory);
    setATemperament(animal.temperament);
    setADescription(animal.description);
    setAImageUrl(animal.imageUrl);
    setAnimalModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setAImageUrl(compressed);
      onToast('Foto hewan berhasil diunggah dan dikompresi.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    }
  };

  const handleSaveAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    const shelter = shelters.find((s) => s.id === aShelterId) || shelters[0];
    if (!shelter) return;

    setSavingAnimal(true);
    try {
      await adminSaveAnimal(
        {
          id: editingAnimalId || '',
          name: aName,
          species: aSpecies,
          breed: aBreed,
          ageMonths: aAgeMonths,
          ageLabel: aAgeLabel,
          ageCategory: aAgeCategory,
          gender: aGender,
          shelterId: shelter.id,
          shelterName: shelter.name,
          city: shelter.city,
          address: shelter.address,
          lat: shelter.lat,
          lng: shelter.lng,
          status: aStatus,
          healthStatus: aHealth,
          vaccinationHistory: aVaccination,
          temperament: aTemperament,
          description: aDescription,
          imageUrl: aImageUrl || PRESET_SPECIES_IMAGES[aSpecies],
        },
        !editingAnimalId,
      );
      setAnimalModalOpen(false);
      onToast(editingAnimalId ? `Data ${aName} diperbarui.` : `${aName} ditambahkan ke katalog.`);
    } finally {
      setSavingAnimal(false);
    }
  };

  const handleRequestAction = async (status: RequestStatus) => {
    if (!reviewReq) return;
    setUpdatingReq(true);
    try {
      await adminUpdateRequestStatus(reviewReq, status, adminNotes);
      setReviewReq(null);
      onToast(`Pengajuan ${reviewReq.animalName} diperbarui menjadi ${REQUEST_STATUS_LABEL[status]}.`);
    } finally {
      setUpdatingReq(false);
    }
  };

  const handleSaveShelter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingShelter(true);
    try {
      await adminSaveShelter(
        {
          id: '',
          name: sName,
          city: sCity,
          district: sDistrict,
          address: sAddress,
          lat: Number(sLat) || -6.2615,
          lng: Number(sLng) || 106.8106,
          hours: sHours,
        },
        true,
      );
      setSName('');
      setSCity('');
      setSDistrict('');
      setSAddress('');
      onToast('Shelter mitra baru berhasil ditambahkan.');
    } finally {
      setSavingShelter(false);
    }
  };

  const pendingCount = allRequests.filter(
    (r) => r.status === 'pending' || r.status === 'under_review',
  ).length;
  const availableCount = animals.filter((a) => a.status === 'available').length;
  const inProcessCount = animals.filter((a) => a.status === 'in_process').length;
  const adoptedCount = animals.filter((a) => a.status === 'adopted').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-64 bg-white border border-[#1F2923]/8 rounded-2xl p-4 space-y-1.5 shrink-0">
          <div className="px-3 py-2 mb-2 border-b border-[#1F2923]/8">
            <p className="font-display text-base font-bold text-[#1F2923]">Dasbor Admin</p>
            <p className="text-xs text-[#55635B] truncate">{user.email}</p>
          </div>

          {[
            { id: 'reports', label: 'Laporan Adopsi', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'animals', label: `Kelola Hewan (${animals.length})`, icon: <PawPrint className="w-4 h-4" /> },
            {
              id: 'requests',
              label: `Pengajuan (${pendingCount} baru)`,
              icon: <FileText className="w-4 h-4" />,
            },
            { id: 'shelters', label: 'Shelter & Pesan', icon: <MapPin className="w-4 h-4" /> },
            { id: 'users', label: `Pengguna (${allUsers.length})`, icon: <Users className="w-4 h-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTab)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#6B8F71] text-white'
                  : 'text-[#55635B] hover:bg-[#F4EFE6] hover:text-[#1F2923]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          {isPreviewCatalog && (
            <div className="pt-3 mt-3 border-t border-[#1F2923]/8">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await seedInitialData();
                    onToast('Data awal shelter & hewan berhasil disimpan ke Firestore.');
                  } catch {
                    onToast('Gagal menyimpan data awal ke Firestore. Periksa izin akun Admin.');
                  }
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#F6D8C6] text-[#6D422B] text-xs font-semibold"
              >
                <Database className="w-4 h-4" />
                <span>Inisialisasi Data Awal</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main Admin Workspace */}
        <main className="flex-1 w-full space-y-6">
          {/* TAB: REPORTS */}
          {tab === 'reports' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
                  <p className="text-xs text-[#55635B]">Hewan Tersedia</p>
                  <p className="font-display text-3xl font-bold text-[#3F6245] mt-1 tabular-nums">
                    {availableCount}
                  </p>
                </div>
                <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
                  <p className="text-xs text-[#55635B]">Sedang Proses</p>
                  <p className="font-display text-3xl font-bold text-[#8C5B2B] mt-1 tabular-nums">
                    {inProcessCount}
                  </p>
                </div>
                <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
                  <p className="text-xs text-[#55635B]">Selesai Diadopsi</p>
                  <p className="font-display text-3xl font-bold text-[#1F2923] mt-1 tabular-nums">
                    {adoptedCount + adoptionHistory.length}
                  </p>
                </div>
                <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5">
                  <p className="text-xs text-[#55635B]">Total Pengajuan</p>
                  <p className="font-display text-3xl font-bold text-[#1F2923] mt-1 tabular-nums">
                    {allRequests.length}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6">
                <h2 className="font-display text-lg font-semibold text-[#1F2923] mb-4">
                  Distribusi Populasi per Jenis Hewan
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-[#1F2923]/10 text-xs text-[#55635B]">
                      <tr>
                        <th className="py-2.5 pr-4 font-semibold">Jenis Hewan</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Tersedia</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Dalam Proses</th>
                        <th className="py-2.5 pl-4 font-semibold text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2923]/6">
                      {(['Kucing', 'Anjing', 'Kelinci', 'Hamster', 'Burung'] as Species[]).map(
                        (sp) => {
                          const list = animals.filter((a) => a.species === sp);
                          return (
                            <tr key={sp}>
                              <td className="py-3 pr-4 font-medium text-[#1F2923]">{sp}</td>
                              <td className="py-3 px-4 text-right tabular-nums">
                                {list.filter((a) => a.status === 'available').length}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums">
                                {list.filter((a) => a.status === 'in_process').length}
                              </td>
                              <td className="py-3 pl-4 text-right font-semibold tabular-nums">
                                {list.length}
                              </td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6">
                <h2 className="font-display text-lg font-semibold text-[#1F2923] mb-4">
                  Riwayat Adopsi Selesai
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-[#1F2923]/10 text-xs text-[#55635B]">
                      <tr>
                        <th className="py-2.5 pr-4 font-semibold">Hewan</th>
                        <th className="py-2.5 px-4 font-semibold">Adopter</th>
                        <th className="py-2.5 px-4 font-semibold">Kota</th>
                        <th className="py-2.5 pl-4 font-semibold text-right">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2923]/6">
                      {adoptionHistory.map((h) => (
                        <tr key={h.id}>
                          <td className="py-3 pr-4 font-medium text-[#1F2923]">
                            {h.animalName} ({h.animalSpecies})
                          </td>
                          <td className="py-3 px-4 text-[#55635B]">{h.adopterFirstName}</td>
                          <td className="py-3 px-4 text-[#55635B]">{h.city}</td>
                          <td className="py-3 pl-4 text-right text-[#55635B] tabular-nums">
                            {h.adoptedDateLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: MANAGE ANIMALS */}
          {tab === 'animals' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <input
                  type="search"
                  value={animalSearch}
                  onChange={(e) => setAnimalSearch(e.target.value)}
                  placeholder="Cari nama, jenis, atau kota hewan..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                />
                <button
                  type="button"
                  onClick={openNewAnimalModal}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Hewan Baru</span>
                </button>
              </div>

              <div className="bg-white border border-[#1F2923]/8 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#FAF9F6] border-b border-[#1F2923]/10 text-xs text-[#55635B]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Hewan</th>
                        <th className="py-3 px-4 font-semibold">Jenis & Ras</th>
                        <th className="py-3 px-4 font-semibold">Lokasi</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2923]/6">
                      {filteredAnimals.map((animal) => (
                        <tr key={animal.id} className="hover:bg-[#FAF9F6]/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-10 rounded-lg overflow-hidden bg-[#F4EFE6] shrink-0">
                                <PetMedia
                                  src={animal.imageUrl}
                                  alt={animal.name}
                                  species={animal.species}
                                  name={animal.name}
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-[#1F2923]">{animal.name}</p>
                                <p className="text-xs text-[#55635B]">{animal.ageLabel}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[#55635B]">
                            {animal.species} · {animal.breed}
                          </td>
                          <td className="py-3 px-4 text-[#55635B]">{animal.city}</td>
                          <td className="py-3 px-4 font-medium text-[#1F2923]">
                            {ANIMAL_STATUS_LABEL[animal.status]}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditAnimalModal(animal)}
                                className="p-2 rounded-lg hover:bg-[#F4EFE6] text-[#1F2923]"
                                aria-label={`Edit ${animal.name}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              {deleteConfirmId === animal.id ? (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminDeleteAnimal(animal.id);
                                    setDeleteConfirmId(null);
                                    onToast(`${animal.name} berhasil dihapus.`);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#8F3A2B] text-white text-xs font-medium"
                                >
                                  Konfirmasi Hapus
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(animal.id)}
                                  className="p-2 rounded-lg hover:bg-[#FBE8E4] text-[#8F3A2B]"
                                  aria-label={`Hapus ${animal.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ADOPTION REQUESTS */}
          {tab === 'requests' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                  Daftar Pengajuan Adopsi
                </h2>
                <div className="flex flex-wrap gap-1 p-1 bg-[#F4EFE6] rounded-xl">
                  {(['all', 'pending', 'under_review', 'approved', 'rejected', 'completed'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setReqFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                          reqFilter === st
                            ? 'bg-white text-[#1F2923] shadow-sm'
                            : 'text-[#55635B] hover:text-[#1F2923]'
                        }`}
                      >
                        {st === 'all' ? 'Semua' : REQUEST_STATUS_LABEL[st]}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {filteredRequests.length === 0 ? (
                <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-10 text-center text-sm text-[#55635B]">
                  Belum ada pengajuan adopsi pada kategori status ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-14 rounded-xl overflow-hidden bg-[#F4EFE6] shrink-0">
                          <PetMedia
                            src={req.animalImageUrl}
                            alt={req.animalName}
                            species={req.animalSpecies}
                            name={req.animalName}
                          />
                        </div>
                        <div>
                          <p className="font-display text-base font-semibold text-[#1F2923]">
                            {req.fullName} → {req.animalName}
                          </p>
                          <p className="text-xs text-[#55635B]">
                            {req.shelterCity} · {req.phone} · {formatFirestoreDate(req.createdAt)}
                          </p>
                          <p className="text-xs font-semibold text-[#54755A] mt-1">
                            Status: {REQUEST_STATUS_LABEL[req.status]}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReviewReq(req);
                          setAdminNotes(req.adminNotes || '');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#F4EFE6] hover:bg-[#E9F0EA] text-sm font-medium text-[#1F2923] whitespace-nowrap shrink-0"
                      >
                        Periksa & Proses
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: SHELTERS & CONTACT MESSAGES */}
          {tab === 'shelters' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveShelter}
                className="bg-white border border-[#1F2923]/8 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                  Tambah Shelter Mitra Baru
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Nama Shelter"
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kota (cth: Semarang)"
                    value={sCity}
                    onChange={(e) => setSCity(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kecamatan"
                    value={sDistrict}
                    onChange={(e) => setSDistrict(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Alamat Lengkap"
                    value={sAddress}
                    onChange={(e) => setSAddress(e.target.value)}
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Jam Operasional"
                    value={sHours}
                    onChange={(e) => setSHours(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    required
                    placeholder="Latitude"
                    value={sLat}
                    onChange={(e) => setSLat(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    required
                    placeholder="Longitude"
                    value={sLng}
                    onChange={(e) => setSLng(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-[#1F2923]/15 bg-[#FAF9F6] text-sm tabular-nums"
                  />
                  <button
                    type="submit"
                    disabled={savingShelter}
                    className="px-4 py-2 rounded-xl bg-[#6B8F71] text-white text-sm font-medium"
                  >
                    {savingShelter ? 'Menyimpan...' : 'Simpan Shelter'}
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#1F2923]">
                  Pesan Masuk dari Pengguna ({contactMessages.length})
                </h2>
                {contactMessages.length === 0 ? (
                  <p className="text-sm text-[#55635B]">Belum ada pesan masuk.</p>
                ) : (
                  <div className="space-y-3">
                    {contactMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="p-4 rounded-xl bg-[#FAF9F6] border border-[#1F2923]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1F2923]">
                            {msg.subject} — {msg.name} ({msg.email})
                          </p>
                          <p className="text-sm text-[#55635B] mt-1">{msg.message}</p>
                        </div>
                        {msg.status === 'open' ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await adminResolveContactMessage(msg.id);
                              onToast('Pesan ditandai selesai.');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#1F2923]/15 text-xs font-medium whitespace-nowrap shrink-0"
                          >
                            <Check className="w-3.5 h-3.5 text-[#6B8F71]" />
                            <span>Selesaikan</span>
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-[#3F6245]">Selesai</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: USERS */}
          {tab === 'users' && (
            <div className="bg-white border border-[#1F2923]/8 rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-[#1F2923] mb-4">
                Daftar Pengguna Terdaftar
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#1F2923]/10 text-xs text-[#55635B]">
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold">Nama</th>
                      <th className="py-2.5 px-4 font-semibold">Peran</th>
                      <th className="py-2.5 pl-4 font-semibold text-right">Bergabung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2923]/6">
                    {allUsers.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-3 pr-4 font-medium text-[#1F2923]">{u.displayName}</td>
                        <td className="py-3 px-4 text-[#55635B]">
                          {u.role === 'admin' ? 'Admin Shelter' : 'Pengguna'}
                        </td>
                        <td className="py-3 pl-4 text-right text-[#55635B] tabular-nums">
                          {formatFirestoreDate(u.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal: Add / Edit Animal */}
      {animalModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1F2923]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAnimal}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display text-xl font-bold text-[#1F2923]">
              {editingAnimalId ? `Edit Data ${aName}` : 'Tambah Hewan Baru'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Nama Hewan</label>
                <input
                  type="text"
                  required
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Jenis Hewan</label>
                <select
                  value={aSpecies}
                  onChange={(e) => {
                    const sp = e.target.value as Species;
                    setASpecies(sp);
                    if (!editingAnimalId) setAImageUrl(PRESET_SPECIES_IMAGES[sp]);
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                >
                  <option value="Kucing">Kucing</option>
                  <option value="Anjing">Anjing</option>
                  <option value="Kelinci">Kelinci</option>
                  <option value="Hamster">Hamster</option>
                  <option value="Burung">Burung</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Ras</label>
                <input
                  type="text"
                  required
                  value={aBreed}
                  onChange={(e) => setABreed(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Jenis Kelamin</label>
                <select
                  value={aGender}
                  onChange={(e) => setAGender(e.target.value as Gender)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                >
                  <option value="Betina">Betina</option>
                  <option value="Jantan">Jantan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Umur (Bulan)</label>
                <input
                  type="number"
                  min={1}
                  max={360}
                  required
                  value={aAgeMonths}
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    setAAgeMonths(m);
                    setAAgeCategory(m < 6 ? 'Bayi' : m <= 24 ? 'Muda' : 'Dewasa');
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Label Umur</label>
                <input
                  type="text"
                  required
                  placeholder="cth: 1 Tahun 2 Bulan"
                  value={aAgeLabel}
                  onChange={(e) => setAAgeLabel(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Shelter Lokasi</label>
                <select
                  value={aShelterId}
                  onChange={(e) => setAShelterId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                >
                  {shelters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Status</label>
                <select
                  value={aStatus}
                  onChange={(e) => setAStatus(e.target.value as AnimalStatus)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                >
                  <option value="available">Tersedia</option>
                  <option value="in_process">Dalam Proses</option>
                  <option value="adopted">Diadopsi</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55635B] mb-1">
                Foto Hewan (Unggah Gambar atau URL)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE3D5] text-xs font-medium text-[#1F2923] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#6B8F71]" />
                  <span>Unggah Foto</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <input
                  type="text"
                  value={aImageUrl}
                  onChange={(e) => setAImageUrl(e.target.value)}
                  placeholder="Atau tempel URL foto..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Kondisi Kesehatan</label>
                <input
                  type="text"
                  required
                  value={aHealth}
                  onChange={(e) => setAHealth(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55635B] mb-1">Riwayat Vaksinasi</label>
                <input
                  type="text"
                  required
                  value={aVaccination}
                  onChange={(e) => setAVaccination(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55635B] mb-1">Karakter / Sifat</label>
              <input
                type="text"
                required
                value={aTemperament}
                onChange={(e) => setATemperament(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55635B] mb-1">Deskripsi Lengkap</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={aDescription}
                onChange={(e) => setADescription(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#1F2923]/15 text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAnimalModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-[#F4EFE6] text-sm font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingAnimal}
                className="px-6 py-2.5 rounded-xl bg-[#6B8F71] text-white text-sm font-medium"
              >
                {savingAnimal ? 'Menyimpan...' : 'Simpan Data Hewan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Review Adoption Request */}
      {reviewReq && (
        <div className="fixed inset-0 z-50 bg-[#1F2923]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div>
              <h3 className="font-display text-xl font-bold text-[#1F2923]">
                Pemeriksaan Pengajuan Adopsi: {reviewReq.animalName}
              </h3>
              <p className="text-xs text-[#55635B] mt-0.5">
                Diajukan oleh {reviewReq.fullName} · Status saat ini: {REQUEST_STATUS_LABEL[reviewReq.status]}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#FAF9F6] p-4 rounded-2xl border border-[#1F2923]/8">
              <div>
                <p className="text-xs text-[#55635B]">Email</p>
                <p className="font-medium text-[#1F2923]">{reviewReq.email}</p>
              </div>
              <div>
                <p className="text-xs text-[#55635B]">Telepon</p>
                <p className="font-medium text-[#1F2923]">{reviewReq.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[#55635B]">Pekerjaan</p>
                <p className="font-medium text-[#1F2923]">{reviewReq.occupation}</p>
              </div>
              <div>
                <p className="text-xs text-[#55635B]">Kondisi Hunian</p>
                <p className="font-medium text-[#1F2923]">{reviewReq.housingCondition}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#55635B]">Alamat</p>
                <p className="font-medium text-[#1F2923]">{reviewReq.address}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#55635B]">Pengalaman Memelihara Hewan</p>
                <p className="text-[#1F2923]">{reviewReq.petExperience}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#55635B]">Alasan Mengadopsi</p>
                <p className="text-[#1F2923]">{reviewReq.reason}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55635B] mb-1.5">
                Catatan Keputusan Admin (Dikirim ke Pengguna)
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Tulis jadwal survei, jadwal penjemputan, atau alasan keputusan..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#1F2923]/15 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1F2923]/8">
              <button
                type="button"
                onClick={() => setReviewReq(null)}
                className="px-4 py-2 rounded-xl bg-[#F4EFE6] text-sm font-medium text-[#1F2923]"
              >
                Tutup
              </button>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updatingReq}
                  onClick={() => void handleRequestAction('under_review')}
                  className="px-3.5 py-2 rounded-xl bg-[#F6D8C6] text-[#6D422B] text-xs font-semibold"
                >
                  Under Review
                </button>
                <button
                  type="button"
                  disabled={updatingReq}
                  onClick={() => void handleRequestAction('rejected')}
                  className="px-3.5 py-2 rounded-xl bg-[#FBE8E4] text-[#8F3A2B] text-xs font-semibold"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  disabled={updatingReq}
                  onClick={() => void handleRequestAction('approved')}
                  className="px-4 py-2 rounded-xl bg-[#6B8F71] text-white text-xs font-semibold"
                >
                  Setujui (Approved)
                </button>
                <button
                  type="button"
                  disabled={updatingReq}
                  onClick={() => void handleRequestAction('completed')}
                  className="px-4 py-2 rounded-xl bg-[#1F2923] text-white text-xs font-semibold"
                >
                  Selesaikan (Completed)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
