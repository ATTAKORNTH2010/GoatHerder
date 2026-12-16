import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Laptop,
  Lock,
  MapPin,
  MessageSquare,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROYAL_ENFIELD_MODELS } from '../data/models';

/* ============================================================================
 * 1) PERSONAL GARAGE / RIDER PROFILE VIEW
 * ========================================================================== */
export const GarageView: React.FC = () => {
  const { currentUser, posts, updateOwnProfile, openAuthModal, setActiveTab } = useApp();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [bikeModel, setBikeModel] = useState(currentUser?.bikeModel ?? ROYAL_ENFIELD_MODELS[0].name);
  const [province, setProvince] = useState(currentUser?.province ?? '');

  if (!currentUser) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <Lock className="w-10 h-10 text-[#DA291C] mx-auto" />
        <h1 className="text-2xl font-bold text-white">กรุณาเข้าสู่ระบบเพื่อเปิดโรงรถส่วนตัว (My Garage)</h1>
        <p className="text-sm text-zinc-400">
          จัดการข้อมูลรถ Royal Enfield ประจำตัว ดูโพสต์ที่บันทึกไว้ และสะสม Rider Badges ของชาว #เด็กเลี้ยงแพะ
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="re-btn-primary px-5 py-2.5 rounded-sm text-sm"
        >
          เข้าสู่ระบบ / สมัครสมาชิก
        </button>
      </section>
    );
  }

  const myPosts = posts.filter((p) => p.authorId === currentUser.id);
  const bookmarkedPosts = posts.filter((p) => p.bookmarks.includes(currentUser.id));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOwnProfile({ name, bikeModel, province });
  };

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      <div className="bg-[#141414] border border-[#2B2B2B] rounded-sm p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-sm flex items-center justify-center text-2xl font-bold text-white shrink-0 border border-white/20"
            style={{ backgroundColor: currentUser.avatarColor }}
          >
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white">{currentUser.name}</h1>
              <span className="px-2 py-0.5 text-[10px] font-display font-bold uppercase rounded-xs bg-[#DA291C]/20 text-[#ff786e] border border-[#DA291C]/50">
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#C9A45C] mt-0.5">
              {currentUser.bikeModel} • {currentUser.province}
            </p>
            <p className="text-xs text-zinc-400 mt-1 font-mono-num">
              {currentUser.riderHandle} • สมาชิกตั้งแต่ {currentUser.joinedDate} • ระยะสะสม {currentUser.totalKm.toLocaleString()} กม.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {currentUser.badges.map((b) => (
            <span
              key={b}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#1E1A11] border border-[#C9A45C]/45 text-[#edd18a] rounded-xs"
            >
              <Award className="w-3.5 h-3.5 text-[#C9A45C]" />
              {b}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Edit Garage Profile */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-[#141414] border border-[#282828] rounded-sm p-5 space-y-3.5 h-fit"
        >
          <h2 className="font-bold text-base text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#DA291C]" />
            ตั้งค่าโปรไฟล์ & รถในโรงรถ
          </h2>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">ชื่อ-ฉายานักบิด</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">รถ Royal Enfield คู่ใจ</label>
            <select
              value={bikeModel}
              onChange={(e) => setBikeModel(e.target.value)}
              className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
            >
              {ROYAL_ENFIELD_MODELS.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
              <option value={currentUser.bikeModel}>{currentUser.bikeModel}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">จังหวัดประจำการ</label>
            <input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <button type="submit" className="w-full re-btn-primary py-2 rounded-xs text-xs sm:text-sm flex items-center justify-center gap-1.5">
            <Save className="w-4 h-4" />
            บันทึกข้อมูลโรงรถ
          </button>
        </form>

        {/* Saved & Own Posts */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#141414] border border-[#282828] rounded-sm p-4 space-y-3">
            <h2 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#C9A45C]" />
              กระทู้ที่บันทึกไว้ ({bookmarkedPosts.length})
            </h2>
            {bookmarkedPosts.length === 0 ? (
              <p className="text-xs text-zinc-500">ยังไม่มีโพสต์ที่บันทึกไว้ ไปกดบันทึกในหน้าคอมมูนิตี้ได้เลย</p>
            ) : (
              <div className="space-y-2">
                {bookmarkedPosts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveTab('community')}
                    className="w-full text-left bg-[#0E0E0E] border border-[#242424] hover:border-[#C9A45C] rounded-xs p-3 transition"
                  >
                    <div className="text-xs font-bold text-white">{p.title}</div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      โดย {p.authorName} • {p.category}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#141414] border border-[#282828] rounded-sm p-4 space-y-3">
            <h2 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#DA291C]" />
              โพสต์ของฉัน ({myPosts.length})
            </h2>
            {myPosts.length === 0 ? (
              <p className="text-xs text-zinc-500">คุณยังไม่เคยตั้งกระทู้ ลองแชร์เส้นทางหรือรูปคู่รถในคอมมูนิตี้ดูครับ!</p>
            ) : (
              <div className="space-y-2">
                {myPosts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveTab('community')}
                    className="w-full text-left bg-[#0E0E0E] border border-[#242424] hover:border-[#DA291C] rounded-xs p-3 transition"
                  >
                    <div className="text-xs font-bold text-white">{p.title}</div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {p.likes.length} ถูกใจ • {p.comments.length} ความคิดเห็น • {p.createdAt}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 2) ADMIN CONTROL CENTER (STRICTLY ROLE = ADMIN)
 * ========================================================================== */
export const AdminDashboardView: React.FC = () => {
  const {
    currentRole,
    currentUser,
    users,
    posts,
    routes,
    kbArticles,
    loginAsDemo,
    toggleUserRole,
    toggleUserStatus,
    togglePinPost,
    toggleVerifyPost,
    deletePost,
    resetAllDemoData,
    setActiveTab,
  } = useApp();

  if (currentRole !== 'admin') {
    return (
      <section className="max-w-2xl mx-auto px-4 py-14 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-[#DA291C] mx-auto" />
        <h1 className="text-2xl font-bold text-white">จำกัดสิทธิ์เฉพาะผู้ดูแลระบบ (Admin Only)</h1>
        <p className="text-sm text-zinc-400">
          บัญชีปัจจุบันของคุณคือ <strong className="text-white uppercase">{currentRole}</strong> ไม่สามารถเข้าถึงแผงควบคุมหลังบ้านได้
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => loginAsDemo('admin')}
            className="re-btn-primary px-5 py-2.5 rounded-sm text-sm"
          >
            สลับเป็นบัญชี Demo Admin เพื่อทดสอบ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="px-4 py-2.5 rounded-sm text-sm bg-[#1A1A1A] border border-[#303030] text-zinc-200"
          >
            กลับหน้าแรก
          </button>
        </div>
      </section>
    );
  }

  const totalWaypoints = routes.reduce((acc, r) => acc + r.waypoints.length, 0);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-display uppercase tracking-widest text-[#DA291C] font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            GOATHERDER ADMIN GOVERNANCE CENTER
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
            แผงควบคุมผู้ดูแลคอมมูนิตี้ (#เด็กเลี้ยงแพะ)
          </h1>
        </div>
        <button
          type="button"
          onClick={resetAllDemoData}
          className="px-3.5 py-2 rounded-xs text-xs font-semibold bg-[#1B1B1B] hover:bg-[#272727] border border-[#333333] text-zinc-300 flex items-center gap-1.5 w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          รีเซ็ตข้อมูล Demo กลับค่าเริ่มต้น
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#141414] border border-[#282828] rounded-sm p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>สมาชิกทั้งหมด</span>
            <Users className="w-4 h-4 text-[#C9A45C]" />
          </div>
          <div className="text-2xl font-display font-black text-white mt-1 font-mono-num">{users.length}</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            Admin {users.filter((u) => u.role === 'admin').length} • User {users.filter((u) => u.role === 'user').length}
          </div>
        </div>
        <div className="bg-[#141414] border border-[#282828] rounded-sm p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>กระทู้คอมมูนิตี้</span>
            <MessageSquare className="w-4 h-4 text-[#DA291C]" />
          </div>
          <div className="text-2xl font-display font-black text-white mt-1 font-mono-num">{posts.length}</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            รับรองแล้ว {posts.filter((p) => p.verified).length} กระทู้
          </div>
        </div>
        <div className="bg-[#141414] border border-[#282828] rounded-sm p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>เส้นทาง & Waypoints</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-display font-black text-white mt-1 font-mono-num">
            {routes.length} / {totalWaypoints}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">เส้นทางหลัก / จุดพักและที่พัก</div>
        </div>
        <div className="bg-[#141414] border border-[#282828] rounded-sm p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>คลังความรู้ RE</span>
            <BookOpen className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-display font-black text-white mt-1 font-mono-num">{kbArticles.length}</div>
          <button
            type="button"
            onClick={() => setActiveTab('knowledge')}
            className="text-[11px] text-[#C9A45C] hover:underline mt-0.5"
          >
            ไปเพิ่ม/จัดการบทความ →
          </button>
        </div>
      </div>

      {/* User & Role Management Table */}
      <div className="bg-[#141414] border border-[#282828] rounded-sm overflow-hidden">
        <div className="px-4 py-3 bg-black/75 border-b border-[#252525] flex items-center justify-between">
          <h2 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-[#DA291C]" />
            จัดการสมาชิก & กำหนดสิทธิ์ (Admin / User Role Control)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#101010] text-[11px] uppercase font-display text-zinc-400 border-b border-[#252525]">
              <tr>
                <th className="px-4 py-3">สมาชิก / Rider</th>
                <th className="px-4 py-3">รุ่นรถประจำตัว</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222222]">
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-[#191919]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-[11px] text-zinc-400">
                        {u.email} • {u.riderHandle}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-300">{u.bikeModel}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-display font-bold uppercase rounded-xs border ${
                          u.role === 'admin'
                            ? 'bg-[#DA291C]/20 text-[#ff786e] border-[#DA291C]/50'
                            : 'bg-[#C9A45C]/15 text-[#e8ca85] border-[#C9A45C]/40'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium ${
                          u.status === 'active' ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {u.status === 'active' ? '● ใช้งานปกติ' : '● ถูกระงับ'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isSelf ? (
                        <span className="text-[11px] text-zinc-500">บัญชีปัจจุบัน</span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleUserRole(u.id)}
                            className="px-2.5 py-1 text-[11px] font-semibold rounded-xs bg-[#1E1E1E] hover:bg-[#2D2D2D] border border-[#343434] text-zinc-200"
                          >
                            สลับเป็น {u.role === 'admin' ? 'User' : 'Admin'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserStatus(u.id)}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-xs border ${
                              u.status === 'active'
                                ? 'bg-[#261414] border-red-900/60 text-red-300 hover:bg-red-900/40'
                                : 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                            }`}
                          >
                            {u.status === 'active' ? 'ระงับสิทธิ์' : 'ปลดระงับ'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Content Moderation Table */}
      <div className="bg-[#141414] border border-[#282828] rounded-sm overflow-hidden">
        <div className="px-4 py-3 bg-black/75 border-b border-[#252525]">
          <h2 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#C9A45C]" />
            ดูแลความเรียบร้อยกระทู้คอมมูนิตี้ ({posts.length})
          </h2>
        </div>

        <div className="divide-y divide-[#222222]">
          {posts.map((p) => (
            <div
              key={p.id}
              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#191919]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="px-1.5 py-0.5 bg-[#202020] text-[#ff786e] rounded-xs">{p.category}</span>
                  <span className="text-zinc-300 font-semibold">{p.authorName}</span>
                  {p.pinned && <span className="text-[#C9A45C]">• ปักหมุด</span>}
                  {p.verified && <span className="text-emerald-400">• รับรองแล้ว</span>}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">{p.title}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => togglePinPost(p.id)}
                  className="px-2.5 py-1 text-[11px] rounded-xs bg-[#1E1E1E] border border-[#323232] text-zinc-200 hover:border-[#C9A45C]"
                >
                  {p.pinned ? 'เลิกปักหมุด' : 'ปักหมุด'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleVerifyPost(p.id)}
                  className="px-2.5 py-1 text-[11px] rounded-xs bg-[#1E1E1E] border border-[#323232] text-emerald-300 hover:border-emerald-500"
                >
                  {p.verified ? 'ถอดรับรอง' : 'รับรองข้อมูล'}
                </button>
                <button
                  type="button"
                  onClick={() => deletePost(p.id)}
                  className="p-1.5 rounded-xs bg-[#261414] border border-red-900/60 text-red-400 hover:bg-red-900/50"
                  title="ลบกระทู้"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 3) CUSTOMER JOURNEY & UX ARCHITECTURE IN-APP SHOWCASE
 * ========================================================================== */
export const CustomerJourneyView: React.FC = () => {
  const { setActiveTab } = useApp();

  const stages = [
    {
      step: '01',
      title: 'Awareness & Guest Discovery',
      thai: 'ค้นพบและรับแรงบันดาลใจ (แบบ Guest ไม่ปิดกั้น)',
      touchpoint: 'หน้าแรก • ลิงก์จาก FB #เด็กเลี้ยงแพะ',
      painPoint: 'กลุ่มปิดหรือเว็บที่บังคับล็อกอินตั้งแต่หน้าแรกทำให้มือใหม่และผู้สนใจปิดเว็บหนีทันที',
      solution: 'เปิด Guest Mode ดูเส้นทาง แผนที่ คลังความรู้ และอ่านโพสต์ได้ทันทีภายใต้บรรยากาศ Royal Enfield',
      actionTab: 'home' as const,
      actionLabel: 'ดูหน้าแรก',
    },
    {
      step: '02',
      title: 'Knowledge & Bike Research',
      thai: 'ศึกษาสเปกรถ คู่มือบำรุงรักษา & เตรียมรถ',
      touchpoint: 'คลังความรู้ Royal Enfield (KB)',
      painPoint: 'ข้อมูลสเปก 450/650/350cc น้ำมันเครื่อง ลมยาง และปัญหาเฉพาะหน้ากระจัดกระจายในโพสต์เก่าๆ',
      solution: 'รวม Spec Matrix, ตารางเช็คระยะ, Interactive T-CLOCS Checklist และรายชื่อศูนย์/อู่นอกไว้ในที่เดียว',
      actionTab: 'knowledge' as const,
      actionLabel: 'เปิดคลังความรู้',
    },
    {
      step: '03',
      title: 'Route Simulation & Pit-Stop Planning',
      thai: 'จำลองเส้นทาง เช็กจุดพักรถ & ที่พักระหว่างทาง',
      touchpoint: 'แผนที่ Waypoint + มอเตอร์ไซค์วิ่งจำลอง',
      painPoint: 'Google Maps พาไปทางตรง ไม่รู้จุดจอดมอเตอร์ไซค์ปลอดภัย คาเฟ่ไบค์เกอร์ หรือระยะน้ำมันเทียบขนาดถัง',
      solution: 'สร้างแผนที่มอเตอร์ไซค์วิ่งตาม Waypoint พร้อม Elevation Profile, คำนวณน้ำมันตามรุ่นรถ และปุ่ม Export .GPX',
      actionTab: 'routes' as const,
      actionLabel: 'เปิดแผนที่วิ่งรถ',
    },
    {
      step: '04',
      title: 'Frictionless Conversion & Garage Setup',
      thai: 'สมัครสมาชิกพร้อมระบุรถคู่ใจในโรงรถ',
      touchpoint: 'Contextual Auth Modal (Register / Login)',
      painPoint: 'การสมัครสมาชิกที่ซับซ้อนและไม่มีความเป็นตัวตนของไบค์เกอร์',
      solution: 'เมื่อ Guest กดโพสต์/คอมเมนต์/ปักหมุด จะเชิญชวนสมัครง่ายๆ พร้อมเลือกรุ่น Royal Enfield ติด Rider Badge',
      actionTab: 'community' as const,
      actionLabel: 'ลองคอมมูนิตี้',
    },
    {
      step: '05',
      title: 'Active Community & Group Rides',
      thai: 'แชร์รีวิว แจ้งสภาพถนน & นัดออกทริปกลุ่ม',
      touchpoint: 'ฟีดคอมมูนิตี้ #เด็กเลี้ยงแพะ',
      painPoint: 'นัดออกทริปผ่านแชทกลุ่มข้อมูลตกหล่น ไม่เห็นเส้นทางประกอบและจำนวนคันที่เข้าร่วม',
      solution: 'โพสต์เชื่อมโยงตรงไปยังแผนที่เส้นทางได้ในคลิกเดียว พร้อมระบบลงชื่อร่วมทริป (RSVP) และแจ้งสภาพถนน',
      actionTab: 'community' as const,
      actionLabel: 'เข้าคอมมูนิตี้',
    },
    {
      step: '06',
      title: 'Governance, Retention & Advocacy',
      thai: 'รักษาคุณภาพคอมมูนิตี้และคลังความรู้ยั่งยืน',
      touchpoint: 'โรงรถส่วนตัว & Admin Dashboard',
      painPoint: 'สแปมและข้อมูลเส้นทาง/ที่พักไม่อัปเดตทำให้ความน่าเชื่อถือลดลง',
      solution: 'แยกบทบาท Admin / User / Guest ชัดเจน Admin ปักหมุด รับรองจุดพัก ดูแลสมาชิก และเพิ่มบทความ KB ได้ทันที',
      actionTab: 'admin' as const,
      actionLabel: 'ดูส่วน Admin',
    },
  ];

  const rbacRows = [
    { feature: 'ดูเส้นทาง แหล่งพักรถ ที่พักระหว่างทาง และเล่นมอเตอร์ไซค์วิ่งตาม Waypoint', guest: true, user: true, admin: true },
    { feature: 'อ่านคลังความรู้ Royal Enfield ใช้ T-CLOCS Checklist และดาวน์โหลด .GPX', guest: true, user: true, admin: true },
    { feature: 'อ่านกระทู้และคอมเมนต์ในคอมมูนิตี้ #เด็กเลี้ยงแพะ', guest: true, user: true, admin: true },
    { feature: 'สร้างโพสต์ คอมเมนต์ กดถูกใจ บันทึก และลงชื่อร่วมทริป (RSVP)', guest: false, user: true, admin: true },
    { feature: 'เพิ่มจุดพักรถ / คาเฟ่ / ที่พัก (Waypoint) ใหม่บนเส้นทาง', guest: false, user: true, admin: true },
    { feature: 'ปักหมุด / รับรองความถูกต้อง / ลบโพสต์ผู้อื่น และจัดการบทความ KB', guest: false, user: false, admin: true },
    { feature: 'จัดการบัญชีสมาชิก (เปลี่ยน Role User ↔ Admin / ระงับสิทธิ์)', guest: false, user: false, admin: true },
  ];

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      <div>
        <div className="text-xs font-display uppercase tracking-widest text-[#DA291C] font-bold flex items-center gap-1.5">
          <Compass className="w-4 h-4" />
          UX RESEARCH & CUSTOMER JOURNEY ARCHITECTURE
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
          ผลการศึกษา Customer Journey ของเว็บคอมมูนิตี้มอเตอร์ไซค์
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          ออกแบบจากพฤติกรรมจริงของนักขี่ทัวร์ริ่งและกลุ่ม #เด็กเลี้ยงแพะ สู่ Prototype ที่รองรับทั้งคอมพิวเตอร์ แท็บเล็ต และมือถือ
        </p>
      </div>

      {/* 6 Stages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stages.map((s) => (
          <div
            key={s.step}
            className="bg-[#141414] border border-[#282828] hover:border-[#DA291C]/70 rounded-sm p-4 flex flex-col justify-between space-y-3 transition"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display font-black text-xl text-[#DA291C]">STAGE {s.step}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-xs bg-[#1E1E1E] text-[#C9A45C] border border-[#303030]">
                  {s.touchpoint}
                </span>
              </div>
              <h2 className="text-base font-bold text-white leading-snug">{s.thai}</h2>
              <p className="text-[11px] font-display uppercase tracking-wider text-zinc-500">{s.title}</p>
              <div className="text-xs text-red-200/85 bg-[#201212] border border-red-900/40 rounded-xs p-2.5">
                <strong>Pain Point:</strong> {s.painPoint}
              </div>
              <div className="text-xs text-emerald-200/90 bg-[#101C14] border border-emerald-900/40 rounded-xs p-2.5">
                <strong>UX Solution:</strong> {s.solution}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab(s.actionTab)}
              className="w-full py-1.5 text-xs font-semibold rounded-xs bg-[#1E1E1E] hover:bg-[#DA291C] text-white transition"
            >
              ทดลองใช้งาน: {s.actionLabel} →
            </button>
          </div>
        ))}
      </div>

      {/* RBAC Matrix + Responsive & Brand Tokens */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#141414] border border-[#282828] rounded-sm overflow-hidden">
          <div className="px-4 py-3 bg-black/75 border-b border-[#252525] font-bold text-sm text-white">
            ตารางสิทธิ์การเข้าถึงตามบทบาท (Role-Based Access Control)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#101010] text-zinc-400 border-b border-[#252525]">
                <tr>
                  <th className="px-3.5 py-2.5 text-left">ฟีเจอร์ / สิทธิ์การใช้งาน</th>
                  <th className="px-2.5 py-2.5 text-center">Guest</th>
                  <th className="px-2.5 py-2.5 text-center">User</th>
                  <th className="px-2.5 py-2.5 text-center">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222222]">
                {rbacRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#191919]">
                    <td className="px-3.5 py-2.5 text-zinc-200">{row.feature}</td>
                    {[row.guest, row.user, row.admin].map((ok, idx) => (
                      <td key={idx} className="px-2.5 py-2.5 text-center">
                        {ok ? (
                          <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-zinc-600 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Brand Palette Reference */}
          <div className="bg-[#141414] border border-[#282828] rounded-sm p-4 space-y-3">
            <h3 className="font-bold text-sm text-white">ธีมสีและฟอนต์ตาม Royal Enfield Thailand</h3>
            <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-mono-num">
              {[
                { hex: '#000000', name: 'Black' },
                { hex: '#141414', name: 'Charcoal' },
                { hex: '#DA291C', name: 'RE Red' },
                { hex: '#C9A45C', name: 'Brass' },
                { hex: '#FFFFFF', name: 'White' },
              ].map((sw) => (
                <div key={sw.hex} className="space-y-1">
                  <div
                    className="h-9 rounded-xs border border-[#383838]"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <div className="text-zinc-300 font-semibold">{sw.name}</div>
                  <div className="text-zinc-500">{sw.hex}</div>
                </div>
              ))}
            </div>
            <div className="text-xs text-zinc-400 pt-1">
              Typography: <strong className="text-white font-display">Montserrat / Oswald</strong> (หัวข้อ EN & ตัวเลขเรือนไมล์) +{' '}
              <strong className="text-white">Kanit / Noto Sans Thai</strong> (ภาษาไทยคมชัดไร้หัว)
            </div>
          </div>

          {/* Responsive Scaling Breakdown */}
          <div className="bg-[#141414] border border-[#282828] rounded-sm p-4 space-y-2.5">
            <h3 className="font-bold text-sm text-white">การปรับสเกลตามอุปกรณ์ (Multi-Device Responsive)</h3>
            <div className="space-y-2 text-xs text-zinc-300">
              <div className="flex items-start gap-2.5 bg-[#0F0F0F] p-2.5 rounded-xs border border-[#242424]">
                <Laptop className="w-4 h-4 text-[#DA291C] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Desktop (≥1024px):</strong> Split-Screen Map Studio (แผนที่ + แผง Telemetry & Waypoints เคียงข้างกัน), Top Nav เต็มรูปแบบ
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-[#0F0F0F] p-2.5 rounded-xs border border-[#242424]">
                <Tablet className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Tablet (768–1023px):</strong> กริด 2 คอลัมน์ แถบเมนูแนวนอนปรับขนาดอัตโนมัติ ปุ่มกดขนาดเหมาะมือ
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-[#0F0F0F] p-2.5 rounded-xs border border-[#242424]">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Mobile (&lt;768px):</strong> Sticky Bottom Navigation Bar 5 ปุ่มใหญ่กดง่ายด้วยมือเดียว (Glove-Friendly), Stacked Map & Swipe Filters
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
