import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Heart, LogOut, Menu, PawPrint, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePawpalData } from '../context/PawpalDataContext';
import { PageRoute } from '../types/pawpal';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { user, profile, isAdmin, logout } = useAuth();
  const { notifications, wishlist } = usePawpalData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks: { label: string; page: PageRoute }[] = !user
    ? [
        { label: 'Beranda', page: 'home' },
        { label: 'Adopsi', page: 'adopt' },
        { label: 'Cara Adopsi', page: 'how-to-adopt' },
        { label: 'Tentang Kami', page: 'about' },
        { label: 'Kontak', page: 'contact' },
      ]
    : isAdmin
      ? [
          { label: 'Beranda', page: 'home' },
          { label: 'Adopsi', page: 'adopt' },
          { label: 'Adopsi Saya', page: 'my-adoption' },
          { label: 'Dasbor Admin', page: 'admin' },
          { label: 'Kontak', page: 'contact' },
        ]
      : [
          { label: 'Beranda', page: 'home' },
          { label: 'Adopsi', page: 'adopt' },
          { label: 'Adopsi Saya', page: 'my-adoption' },
          { label: 'Cara Adopsi', page: 'how-to-adopt' },
          { label: 'Kontak', page: 'contact' },
        ];

  const go = (page: PageRoute) => {
    setMenuOpen(false);
    setAccountOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#1F2923]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#1F2923] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B8F71]"
        >
          <PawPrint className="w-5 h-5 text-[#6B8F71]" aria-hidden="true" />
          <span>PAWPAL</span>
        </button>

        {/* Zone 2: 5 single-line clean typographic nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi utama">
          {navLinks.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => go(item.page)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B8F71] ${
                  active
                    ? 'text-[#1F2923]'
                    : 'text-[#55635B] hover:text-[#1F2923]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#6B8F71]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0" ref={dropdownRef}>
          {!user ? (
            <button
              type="button"
              onClick={() => go('login')}
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#6B8F71] text-white text-sm font-medium hover:bg-[#54755A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8F71]"
            >
              Masuk
            </button>
          ) : (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F4EFE6] hover:bg-[#EAE3D5] text-[#1F2923] text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8F71]"
                aria-expanded={accountOpen}
              >
                <span className="max-w-[140px] truncate">
                  {profile?.displayName || user.displayName || 'Akun Saya'}
                </span>
                {unreadCount > 0 && (
                  <span className="tabular-nums text-xs font-semibold text-[#6D422B]">
                    ({unreadCount})
                  </span>
                )}
                <ChevronDown className="w-4 h-4 text-[#55635B]" aria-hidden="true" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-[#1F2923]/10 rounded-xl shadow-lg py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#1F2923]/8">
                    <p className="text-sm font-semibold text-[#1F2923] truncate">
                      {profile?.displayName || user.displayName}
                    </p>
                    <p className="text-xs text-[#55635B] truncate">
                      {isAdmin ? 'Pengelola Admin' : 'Calon Adopter'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => go('my-adoption')}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#1F2923] hover:bg-[#FAF9F6] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <User className="w-4 h-4 text-[#6B8F71]" />
                      Adopsi & Profil Saya
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => go('my-adoption')}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#1F2923] hover:bg-[#FAF9F6] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-[#6B8F71]" />
                      Wishlist
                    </span>
                    <span className="text-xs text-[#55635B] tabular-nums">{wishlist.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => go('my-adoption')}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#1F2923] hover:bg-[#FAF9F6] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bell className="w-4 h-4 text-[#6B8F71]" />
                      Notifikasi
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-xs font-semibold text-[#6D422B] tabular-nums">
                        {unreadCount} baru
                      </span>
                    )}
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => go('admin')}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#1F2923] hover:bg-[#FAF9F6] flex items-center gap-2.5"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#6B8F71]" />
                      Dasbor Admin
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => go('about')}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#55635B] hover:bg-[#FAF9F6]"
                  >
                    Tentang PAWPAL
                  </button>

                  <div className="my-1 border-t border-[#1F2923]/8" />
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountOpen(false);
                      await logout();
                      onNavigate('home');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#8F3A2B] hover:bg-[#FAF9F6] flex items-center gap-2.5"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1F2923] hover:bg-[#F4EFE6] transition-colors"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#1F2923]/8 bg-[#FAF9F6] px-4 py-4 space-y-1">
          {[
            { label: 'Beranda', page: 'home' as PageRoute },
            { label: 'Adopsi Hewan', page: 'adopt' as PageRoute },
            { label: 'Cara Adopsi', page: 'how-to-adopt' as PageRoute },
            { label: 'Tentang Kami', page: 'about' as PageRoute },
            { label: 'Kontak', page: 'contact' as PageRoute },
            ...(user
              ? [
                  { label: 'Adopsi & Wishlist Saya', page: 'my-adoption' as PageRoute },
                  ...(isAdmin ? [{ label: 'Dasbor Admin', page: 'admin' as PageRoute }] : []),
                ]
              : []),
          ].map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => go(item.page)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium ${
                currentPage === item.page
                  ? 'bg-[#E9F0EA] text-[#1F2923]'
                  : 'text-[#55635B] hover:bg-[#F4EFE6]'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 border-t border-[#1F2923]/8">
            {!user ? (
              <button
                type="button"
                onClick={() => go('login')}
                className="w-full py-3 rounded-lg bg-[#6B8F71] text-white text-sm font-medium"
              >
                Masuk dengan Google
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false);
                  await logout();
                  onNavigate('home');
                }}
                className="w-full py-3 rounded-lg bg-[#F4EFE6] text-[#8F3A2B] text-sm font-medium"
              >
                Keluar ({profile?.displayName || user.displayName})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
