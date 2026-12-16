import React from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  Home,
  LogIn,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';

export const GoatLogoMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="1.5" y="1.5" width="37" height="37" rx="3" stroke="#DA291C" strokeWidth="2" fill="#0B0B0B" />
    {/* Mountain Peaks */}
    <path d="M6 30L15 15L21 24L26 17L34 30H6Z" fill="#1F1F1F" stroke="#C9A45C" strokeWidth="1.4" strokeLinejoin="round" />
    {/* Minimal Goat Horns / Compass Crest */}
    <path d="M14 13C14 9.5 16.5 7.5 20 7.5C23.5 7.5 26 9.5 26 13" stroke="#DA291C" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="20" cy="14" r="2.2" fill="#FFFFFF" />
    <path d="M8 33H32" stroke="#DA291C" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, currentRole, openAuthModal, logoutToGuest } = useApp();

  const navItems: { id: AppTab; label: string; shortLabel: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', label: 'หน้าแรก', shortLabel: 'หน้าแรก', icon: <Home className="w-4 h-4" /> },
    { id: 'routes', label: 'เส้นทาง & แผนที่', shortLabel: 'แผนที่', icon: <MapIcon className="w-4 h-4" />, badge: 'LIVE' },
    { id: 'community', label: 'คอมมูนิตี้', shortLabel: 'คอมมูนิตี้', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'knowledge', label: 'คลังความรู้ RE', shortLabel: 'คลังความรู้', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'journey', label: 'Customer Journey', shortLabel: 'UX Flow', icon: <Compass className="w-4 h-4" /> },
  ];

  const handleNav = (id: AppTab) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Top Desktop / Mobile Royal Enfield Black Header */}
      <header className="sticky top-0 z-[900] bg-black/95 backdrop-blur-md border-b border-[#242424]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-2">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 text-left group shrink-0"
            >
              <GoatLogoMark className="w-9 h-9 transition-transform group-hover:scale-105" />
              <div className="leading-none">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-black tracking-wider text-sm sm:text-base text-white">
                    GOAT<span className="text-[#DA291C]">HERDER</span>
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-[#DA291C]/15 text-[#ff6b61] border border-[#DA291C]/40">
                    #เด็กเลี้ยงแพะ
                  </span>
                </div>
                <p className="text-[10px] text-zinc-400 tracking-wide mt-0.5 font-display uppercase">
                  Royal Enfield Community TH
                </p>
              </div>
            </button>

            {/* Desktop Center Navigation */}
            <nav className="hidden xl:flex items-center gap-0.5" aria-label="เมนูหลัก">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`relative px-2.5 py-2 text-sm font-medium rounded-sm flex items-center gap-1.5 whitespace-nowrap transition ${
                      active
                        ? 'text-white bg-[#1A1A1A]'
                        : 'text-zinc-400 hover:text-white hover:bg-[#141414]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] font-display font-bold px-1 py-0.5 bg-[#DA291C] text-white rounded-xs tracking-wider leading-none">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#DA291C]" />
                    )}
                  </button>
                );
              })}

              {currentRole === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className={`relative px-2.5 py-2 text-sm font-medium rounded-sm flex items-center gap-1.5 whitespace-nowrap transition ${
                    activeTab === 'admin'
                      ? 'text-white bg-[#241313]'
                      : 'text-[#ff786e] hover:text-white hover:bg-[#1f1212]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin</span>
                  {activeTab === 'admin' && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#DA291C]" />
                  )}
                </button>
              )}
            </nav>

            {/* Right Auth / Role Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {currentRole === 'guest' ? (
                <>
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#161616] border border-[#2C2C2C] text-xs text-zinc-300">
                    <Eye className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Guest</span>
                    <span className="text-zinc-500">• ดูอย่างเดียว</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="re-btn-primary px-3 sm:px-4 py-2 rounded-sm text-xs sm:text-sm flex items-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>เข้าสู่ระบบ</span>
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('garage')}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-sm border transition ${
                      activeTab === 'garage'
                        ? 'bg-[#1D1D1D] border-[#DA291C]'
                        : 'bg-[#141414] border-[#2C2C2C] hover:border-zinc-500'
                    }`}
                    title="โปรไฟล์และโรงรถของฉัน"
                  >
                    <span
                      className="w-6 h-6 rounded-sm flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: currentUser?.avatarColor || '#DA291C' }}
                    >
                      {currentUser?.name.charAt(0)}
                    </span>
                    <div className="hidden sm:block text-left leading-tight">
                      <div className="text-xs font-semibold text-white max-w-[120px] truncate">
                        {currentUser?.name}
                      </div>
                      <div className="flex items-center gap-1 text-[10px]">
                        <span
                          className={`font-display font-bold uppercase ${
                            currentRole === 'admin' ? 'text-[#ff6b61]' : 'text-[#C9A45C]'
                          }`}
                        >
                          {currentRole}
                        </span>
                        <span className="text-zinc-500 truncate max-w-[90px]">
                          • {currentUser?.bikeModel.split('(')[0]}
                        </span>
                      </div>
                    </div>
                  </button>

                  {currentRole === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleNav('admin')}
                      className="xl:hidden p-2 rounded-sm bg-[#241313] border border-[#DA291C]/50 text-[#ff786e]"
                      title="แผงควบคุม Admin"
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={logoutToGuest}
                    className="p-2 rounded-sm bg-[#161616] border border-[#2C2C2C] text-zinc-400 hover:text-white hover:border-[#DA291C] transition"
                    title="ออกจากระบบ (กลับเป็น Guest)"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tablet Secondary Nav Strip (md to xl) */}
          <div className="hidden md:flex xl:hidden items-center gap-1 pb-2 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm flex items-center gap-1.5 whitespace-nowrap transition ${
                    active ? 'bg-[#DA291C] text-white' : 'bg-[#141414] text-zinc-300 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
            {currentRole === 'admin' && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'admin' ? 'bg-[#DA291C] text-white' : 'bg-[#241313] text-[#ff786e]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Center
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Sticky Bottom App Navigation Bar (< md) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-[950] bg-black/95 backdrop-blur-md border-t border-[#282828] px-1 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]"
        aria-label="แถบนำทางมือถือ"
      >
        <div className="grid grid-cols-5 gap-0.5">
          {[
            { id: 'home' as AppTab, label: 'หน้าแรก', icon: <Home className="w-5 h-5" /> },
            { id: 'routes' as AppTab, label: 'แผนที่', icon: <MapIcon className="w-5 h-5" /> },
            { id: 'community' as AppTab, label: 'คอมมูนิตี้', icon: <MessageSquare className="w-5 h-5" /> },
            { id: 'knowledge' as AppTab, label: 'คลังความรู้', icon: <BookOpen className="w-5 h-5" /> },
            currentRole === 'admin'
              ? { id: 'admin' as AppTab, label: 'Admin', icon: <ShieldCheck className="w-5 h-5" /> }
              : currentRole === 'user'
              ? { id: 'garage' as AppTab, label: 'โรงรถ', icon: <Wrench className="w-5 h-5" /> }
              : { id: 'journey' as AppTab, label: 'UX Flow', icon: <User className="w-5 h-5" /> },
          ].map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-sm transition ${
                  active ? 'text-[#DA291C]' : 'text-zinc-400 active:text-white'
                }`}
              >
                {active && <span className="absolute top-0 left-3 right-3 h-[2px] bg-[#DA291C]" />}
                {item.icon}
                <span className="text-[10px] font-medium mt-0.5 leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
