import React, { useEffect, useState } from 'react';
import { Eye, Lock, LogIn, ShieldCheck, User, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROYAL_ENFIELD_MODELS } from '../data/models';

export const AuthModal: React.FC = () => {
  const { authModal, closeAuthModal, login, register, loginAsDemo, logoutToGuest, currentRole } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>(authModal.mode);
  const [error, setError] = useState<string>('');

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [riderHandle, setRiderHandle] = useState('');
  const [bikeModel, setBikeModel] = useState(ROYAL_ENFIELD_MODELS[0].name);
  const [province, setProvince] = useState('กรุงเทพมหานคร');

  useEffect(() => {
    setMode(authModal.mode);
    setError('');
  }, [authModal.mode, authModal.open]);

  if (!authModal.open) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok && res.error) setError(res.error);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = register({ name, riderHandle, email, password, bikeModel, province });
    if (!res.ok && res.error) setError(res.error);
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg bg-[#141414] border border-[#2E2E2E] rounded-md shadow-2xl overflow-hidden my-auto">
        {/* Top Royal Enfield Red Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[#DA291C] via-[#ff4b3e] to-[#C9A45C]" />

        <button
          onClick={closeAuthModal}
          className="absolute top-3.5 right-3.5 p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="px-5 sm:px-6 pt-6 pb-4 border-b border-[#262626] bg-black/60">
          <div className="flex items-center gap-2 text-xs font-display tracking-widest text-[#C9A45C] uppercase mb-1">
            <span>GOATHERDER • #เด็กเลี้ยงแพะ</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {mode === 'login' ? 'เข้าสู่ระบบสมาชิกนักบิด' : 'สมัครสมาชิก #เด็กเลี้ยงแพะ'}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            ปลดล็อกสิทธิ์โพสต์รีวิวทริป คอมเมนต์ ปักหมุดจุดพักรถ และลงชื่อออกทริปกลุ่ม
          </p>

          {authModal.reason && (
            <div className="mt-3 flex items-start gap-2.5 bg-[#DA291C]/15 border border-[#DA291C]/40 rounded px-3 py-2.5 text-xs sm:text-sm text-red-200">
              <Lock className="w-4 h-4 text-[#DA291C] shrink-0 mt-0.5" />
              <span>{authModal.reason}</span>
            </div>
          )}

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 px-3 text-sm font-semibold rounded-sm flex items-center justify-center gap-2 transition border ${
                mode === 'login'
                  ? 'bg-[#DA291C] text-white border-[#DA291C]'
                  : 'bg-[#1B1B1B] text-zinc-400 border-[#2E2E2E] hover:text-white'
              }`}
            >
              <LogIn className="w-4 h-4" />
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 px-3 text-sm font-semibold rounded-sm flex items-center justify-center gap-2 transition border ${
                mode === 'register'
                  ? 'bg-[#DA291C] text-white border-[#DA291C]'
                  : 'bg-[#1B1B1B] text-zinc-400 border-[#2E2E2E] hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              สมัครสมาชิกใหม่
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[72vh] overflow-y-auto">
          {error && (
            <div className="bg-red-950/70 border border-red-700/60 text-red-200 text-xs sm:text-sm px-3 py-2 rounded">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  อีเมล หรือ Rider Handle
                </label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="เช่น rider@goatherder.th หรือ admin@goatherder.th"
                  className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2.5 text-sm text-white outline-none transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">รหัสผ่าน</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่าน"
                  className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2.5 text-sm text-white outline-none transition"
                />
              </div>
              <button type="submit" className="w-full re-btn-primary py-2.5 rounded-sm text-sm uppercase font-display">
                เข้าสู่ระบบ (Sign In)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">ชื่อ-ฉายานักบิด *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น เอ็ม แพะดอย"
                    className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Handle (@ชื่อเรียก)</label>
                  <input
                    type="text"
                    value={riderHandle}
                    onChange={(e) => setRiderHandle(e.target.value)}
                    placeholder="@m_himalayan"
                    className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">อีเมล *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">รหัสผ่าน (6+ ตัวอักษร) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">รุ่นรถ Royal Enfield คู่ใจ</label>
                  <select
                    value={bikeModel}
                    onChange={(e) => setBikeModel(e.target.value)}
                    className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2 text-sm text-white outline-none"
                  >
                    {ROYAL_ENFIELD_MODELS.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                    <option value="กำลังเล็งซื้อ Royal Enfield">กำลังเล็งซื้อ Royal Enfield</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">จังหวัดประจำการ</label>
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="เช่น เชียงใหม่, กรุงเทพฯ"
                    className="w-full bg-[#0E0E0E] border border-[#323232] focus:border-[#DA291C] rounded-sm px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="text-[11px] text-zinc-400 bg-[#1B1B1B] border border-[#2C2C2C] rounded px-3 py-2">
                สมาชิกใหม่จะได้รับบทบาท <strong className="text-white">USER (Rider)</strong> ทันที สามารถโพสต์ คอมเมนต์ ร่วมทริป และปักหมุดจุดพักรถได้
              </div>

              <button type="submit" className="w-full re-btn-primary py-2.5 rounded-sm text-sm uppercase font-display">
                สร้างบัญชีและเปิดโรงรถ (Create Account)
              </button>
            </form>
          )}

          {/* Quick Role Testing Box for Prototype Evaluation */}
          <div className="pt-3 border-t border-[#262626]">
            <p className="text-[11px] font-display uppercase tracking-wider text-zinc-400 mb-2.5">
              ทดลองสลับบทบาททันที (Prototype Quick Role Access)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => loginAsDemo('admin')}
                className="flex flex-col items-start gap-1 p-2.5 rounded-sm bg-[#1A1313] border border-[#DA291C]/50 hover:bg-[#DA291C]/20 transition text-left"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#ff6b61]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin (ผู้ดูแล)
                </div>
                <span className="text-[10px] text-zinc-400 leading-tight">
                  admin@goatherder.th • จัดการสมาชิก/โพสต์/KB
                </span>
              </button>

              <button
                type="button"
                onClick={() => loginAsDemo('user')}
                className="flex flex-col items-start gap-1 p-2.5 rounded-sm bg-[#1A1812] border border-[#C9A45C]/50 hover:bg-[#C9A45C]/20 transition text-left"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#C9A45C]">
                  <User className="w-3.5 h-3.5" />
                  User (สมาชิก)
                </div>
                <span className="text-[10px] text-zinc-400 leading-tight">
                  rider@goatherder.th • โพสต์/คอมเมนต์/ปักหมุด
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (currentRole !== 'guest') logoutToGuest();
                  closeAuthModal();
                }}
                className="flex flex-col items-start gap-1 p-2.5 rounded-sm bg-[#1A1A1A] border border-zinc-700 hover:bg-zinc-800 transition text-left"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                  <Eye className="w-3.5 h-3.5" />
                  Guest (ดูอย่างเดียว)
                </div>
                <span className="text-[10px] text-zinc-400 leading-tight">
                  ดูแผนที่/KB/โพสต์ได้ แต่โพสต์ไม่ได้
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
