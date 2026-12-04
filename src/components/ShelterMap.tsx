import React, { useMemo, useState } from 'react';
import { Compass, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { PRESET_CITIES } from '../data/seedData';
import { Animal, Shelter, UserLocation } from '../types/pawpal';
import { calculateDistanceKm } from '../utils/validation';

interface ShelterMapProps {
  shelters: Shelter[];
  animals: Animal[];
  userLocation: UserLocation | null;
  onChangeUserLocation: (loc: UserLocation | null) => void;
  selectedShelterId: string;
  onSelectShelter: (shelterId: string) => void;
  radiusKm: number | null;
  onChangeRadiusKm: (radius: number | null) => void;
}

// Bounds covering Java & Bali archipelago region
const MIN_LAT = -9.1;
const MAX_LAT = -5.6;
const MIN_LNG = 105.0;
const MAX_LNG = 115.8;

function projectPoint(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 100;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * 100;
  return {
    x: Math.max(6, Math.min(94, x)),
    y: Math.max(10, Math.min(90, y)),
  };
}

export const ShelterMap: React.FC<ShelterMapProps> = ({
  shelters,
  animals,
  userLocation,
  onChangeUserLocation,
  selectedShelterId,
  onSelectShelter,
  radiusKm,
  onChangeRadiusKm,
}) => {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsMessage('Browser Anda belum mendukung deteksi GPS. Silakan pilih kota terdekat di samping.');
      return;
    }
    setGpsLoading(true);
    setGpsMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        onChangeUserLocation({
          label: 'Lokasi GPS Anda',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'gps',
        });
      },
      () => {
        setGpsLoading(false);
        setGpsMessage('Izin lokasi tidak aktif. Pilih kota pada daftar untuk menghitung jarak terdekat.');
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const sheltersWithMetrics = useMemo(() => {
    return shelters
      .map((shelter) => {
        const availableCount = animals.filter(
          (a) => a.shelterId === shelter.id && a.status === 'available',
        ).length;
        const distance = userLocation
          ? calculateDistanceKm(userLocation.lat, userLocation.lng, shelter.lat, shelter.lng)
          : null;
        return { shelter, availableCount, distance };
      })
      .sort((a, b) => {
        if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
        return b.availableCount - a.availableCount;
      });
  }, [shelters, animals, userLocation]);

  const activeShelter = useMemo(
    () => sheltersWithMetrics.find((s) => s.shelter.id === selectedShelterId) || sheltersWithMetrics[0],
    [sheltersWithMetrics, selectedShelterId],
  );

  const userPoint = userLocation ? projectPoint(userLocation.lat, userLocation.lng) : null;

  return (
    <section
      aria-label="Peta lokasi shelter dan pencarian terdekat"
      className="bg-white border border-[#1F2923]/8 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1F2923]/8">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#1F2923]">
            Pencarian Shelter & Hewan Terdekat
          </h2>
          <p className="text-sm text-[#55635B] mt-0.5">
            Aktifkan GPS atau pilih kota Anda untuk mengurutkan shelter berdasarkan jarak terdekat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6B8F71] hover:bg-[#54755A] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>{gpsLoading ? 'Mendeteksi...' : 'Gunakan Lokasi Saya'}</span>
          </button>

          <select
            aria-label="Pilih kota referensi jarak"
            value={userLocation?.source === 'city' ? userLocation.label : ''}
            onChange={(e) => {
              const city = PRESET_CITIES.find((c) => c.label === e.target.value);
              onChangeUserLocation(city || null);
              setGpsMessage(null);
            }}
            className="px-3.5 py-2 rounded-lg border border-[#1F2923]/15 bg-[#FAF9F6] text-sm text-[#1F2923] focus:outline-none focus:border-[#6B8F71]"
          >
            <option value="">Pilih Kota Anda...</option>
            {PRESET_CITIES.map((city) => (
              <option key={city.label} value={city.label}>
                {city.label}
              </option>
            ))}
          </select>

          {userLocation && (
            <div className="inline-flex items-center gap-1 p-1 bg-[#F4EFE6] rounded-lg">
              {[
                { label: 'Semua', value: null },
                { label: '≤ 25 km', value: 25 },
                { label: '≤ 100 km', value: 100 },
                { label: '≤ 300 km', value: 300 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onChangeRadiusKm(opt.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    radiusKm === opt.value
                      ? 'bg-white text-[#1F2923] shadow-sm'
                      : 'text-[#55635B] hover:text-[#1F2923]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {gpsMessage && (
        <p className="mt-3 text-xs text-[#6D422B] bg-[#F6D8C6]/45 px-3.5 py-2 rounded-lg">
          {gpsMessage}
        </p>
      )}

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Coordinate Map Canvas */}
        <div className="lg:col-span-7 relative rounded-xl bg-[#E9F0EA]/65 border border-[#1F2923]/8 min-h-[280px] sm:min-h-[320px] overflow-hidden">
          <svg
            viewBox="0 0 800 360"
            className="w-full h-full absolute inset-0"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Subtle ocean & coordinate grid */}
            <rect width="800" height="360" fill="#E9F0EA" />
            {[90, 180, 270].map((y) => (
              <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#1F2923" strokeOpacity="0.05" />
            ))}
            {[160, 320, 480, 640].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="360" stroke="#1F2923" strokeOpacity="0.05" />
            ))}
            {/* Stylized Java & Bali island terrain */}
            <path
              d="M45,105 L125,85 L220,98 L330,115 L440,122 L560,152 L665,165 L715,180 L765,245 L725,275 L645,258 L555,245 L435,235 L310,210 L195,182 L95,165 Z"
              fill="#FAF9F6"
              stroke="#6B8F71"
              strokeOpacity="0.35"
              strokeWidth="2"
            />
          </svg>

          {/* User Location Marker */}
          {userPoint && (
            <div
              style={{ left: `${userPoint.x}%`, top: `${userPoint.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
            >
              <div className="w-4 h-4 rounded-full bg-[#D96B52] border-2 border-white shadow" />
              <span className="mt-1 block px-2 py-0.5 rounded bg-[#1F2923] text-white text-[10px] font-medium whitespace-nowrap -translate-x-1/3">
                {userLocation?.label}
              </span>
            </div>
          )}

          {/* Interactive Shelter Pins */}
          {sheltersWithMetrics.map(({ shelter, availableCount, distance }) => {
            const pt = projectPoint(shelter.lat, shelter.lng);
            const isSelected = selectedShelterId === shelter.id;
            return (
              <button
                key={shelter.id}
                type="button"
                onClick={() => onSelectShelter(isSelected ? 'all' : shelter.id)}
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group focus-visible:outline-2 focus-visible:outline-[#1F2923]`}
                aria-label={`${shelter.name}, ${shelter.city}, ${availableCount} hewan tersedia`}
              >
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-transform duration-150 whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#1F2923] text-white border-[#1F2923] scale-105 shadow-md'
                      : 'bg-white text-[#1F2923] border-[#1F2923]/15 hover:border-[#6B8F71] hover:scale-105 shadow-sm'
                  }`}
                >
                  <MapPin
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? 'text-[#F6D8C6]' : 'text-[#6B8F71]'
                    }`}
                  />
                  <span>{shelter.city}</span>
                  <span className="tabular-nums opacity-75">
                    ({availableCount})
                  </span>
                </div>
                {distance !== null && (
                  <span className="mt-0.5 block text-[10px] font-medium text-[#1F2923] bg-white/90 px-1.5 rounded tabular-nums">
                    {distance} km
                  </span>
                )}
              </button>
            );
          })}

          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm border border-[#1F2923]/10 rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs text-[#55635B]">
            <Compass className="w-3.5 h-3.5 text-[#6B8F71]" aria-hidden="true" />
            <span>Klik pin kota untuk menyaring hewan dari shelter tersebut</span>
          </div>
        </div>

        {/* Shelter List Sorted by Nearest Distance */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {sheltersWithMetrics.map(({ shelter, availableCount, distance }) => {
              const isSelected = selectedShelterId === shelter.id;
              return (
                <button
                  key={shelter.id}
                  type="button"
                  onClick={() => onSelectShelter(isSelected ? 'all' : shelter.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#E9F0EA] border-[#6B8F71]'
                      : 'bg-[#FAF9F6] border-[#1F2923]/8 hover:bg-[#F4EFE6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#1F2923]">{shelter.name}</p>
                      <p className="text-xs text-[#55635B] mt-0.5">
                        {shelter.district}, {shelter.city}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {distance !== null ? (
                        <p className="text-xs font-semibold text-[#3F6245] tabular-nums">
                          {distance} km
                        </p>
                      ) : (
                        <p className="text-xs font-medium text-[#55635B] tabular-nums">
                          {availableCount} tersedia
                        </p>
                      )}
                      {distance !== null && (
                        <p className="text-[11px] text-[#55635B] tabular-nums">
                          {availableCount} hewan
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {activeShelter && (
            <div className="p-3.5 rounded-xl bg-[#F4EFE6]/80 border border-[#1F2923]/8 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1F2923] truncate">
                  {activeShelter.shelter.name}
                </p>
                <p className="text-xs text-[#55635B] truncate">
                  {activeShelter.shelter.address} · {activeShelter.shelter.hours}
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${activeShelter.shelter.lat},${activeShelter.shelter.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#1F2923]/12 text-xs font-medium text-[#1F2923] hover:bg-[#FAF9F6] whitespace-nowrap shrink-0"
              >
                <span>Buka Rute</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#6B8F71]" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
