import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  ExternalLink,
  Eye,
  Heart,
  MapPin,
  MessageSquare,
  Mountain,
  Play,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROYAL_ENFIELD_MODELS } from '../data/models';

export const HomeView: React.FC = () => {
  const {
    routes,
    posts,
    kbArticles,
    users,
    currentRole,
    currentUser,
    setActiveTab,
    openRouteOnMap,
    openAuthModal,
    loginAsDemo,
    logoutToGuest,
  } = useApp();

  const featuredRoutes = routes.slice(0, 3);
  const recentPosts = posts.slice(0, 3);
  const groupRides = posts.filter((p) => p.category === 'ชวนออกทริป');

  return (
    <div className="space-y-8 sm:space-y-12 pb-10">
      {/* Hero Section — Royal Enfield Showroom Aesthetic */}
      <section className="relative overflow-hidden border-b border-[#242424] bg-[#080808]">
        {/* Dramatic Atmospheric Red/Charcoal Radial Backdrop */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 78% 28%, rgba(218,41,28,0.22) 0%, rgba(11,11,11,0.92) 56%), linear-gradient(120deg, #000000 0%, #141414 60%, #1a0c0b 100%)',
          }}
        />
        {/* Decorative Contour Lines SVG */}
        <svg
          className="absolute right-0 top-0 h-full w-full sm:w-2/3 opacity-15 pointer-events-none"
          viewBox="0 0 600 400"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <path d="M50 360 Q 180 260 280 290 T 560 120" stroke="#DA291C" strokeWidth="2.5" strokeDasharray="8 8" />
          <path d="M100 390 Q 250 180 410 230 T 620 60" stroke="#C9A45C" strokeWidth="1.5" />
          <circle cx="280" cy="290" r="6" fill="#DA291C" />
          <circle cx="445" cy="185" r="5" fill="#C9A45C" />
          <circle cx="560" cy="120" r="7" fill="#DA291C" />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 text-[11px] font-display font-bold uppercase tracking-widest bg-[#DA291C] text-white rounded-xs">
                  PURE MOTORCYCLING THAILAND
                </span>
                <span className="px-2.5 py-1 text-[11px] font-semibold bg-[#181818] text-[#C9A45C] border border-[#C9A45C]/40 rounded-xs">
                  #เด็กเลี้ยงแพะ Community Hub
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold text-white leading-[1.12] tracking-tight">
                GOAT<span className="text-[#DA291C]">HERDER</span>
                <span className="block text-xl sm:text-3xl font-semibold text-zinc-200 mt-2">
                  ชุมชนคนรัก Royal Enfield • เส้นทาง & คลังความรู้สายทัวร์ริ่ง
                </span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
                แหล่งรวมเส้นทางขี่มอเตอร์ไซค์สุดคลาสสิกทั่วไทย แนะนำจุดพักรถ คาเฟ่ และที่พักปลอดภัยสำหรับไบค์เกอร์
                พร้อมแผนที่จำลอง <strong className="text-white">มอเตอร์ไซค์วิ่งตามจุด Waypoint</strong> และคลังความรู้
                Royal Enfield ทุกรุ่นตั้งแต่ 350 / 450 จนถึง 650 Twin
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('routes')}
                  className="re-btn-primary px-5 sm:px-6 py-3 rounded-sm text-sm flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  เปิดแผนที่มอเตอร์ไซค์วิ่งตาม Waypoint
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('community')}
                  className="px-5 py-3 rounded-sm text-sm font-semibold bg-[#181818] hover:bg-[#242424] text-white border border-[#353535] transition flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#C9A45C]" />
                  เข้าสู่คอมมูนิตี้ #เด็กเลี้ยงแพะ
                </button>
                <a
                  href="https://www.facebook.com/profile.php?id=61593137486083"
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-3 rounded-sm text-xs sm:text-sm font-medium bg-transparent hover:bg-[#181818] text-zinc-300 hover:text-white border border-[#2C2C2C] transition flex items-center gap-1.5"
                >
                  เพจ FB #เด็กเลี้ยงแพะ
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Community Live Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#242424]">
                <div className="bg-black/45 border border-[#242424] rounded-xs p-3">
                  <div className="text-xl sm:text-2xl font-display font-black text-white font-mono-num">
                    {routes.length} เส้นทาง
                  </div>
                  <div className="text-[11px] text-zinc-400">พร้อม Waypoint จริง</div>
                </div>
                <div className="bg-black/45 border border-[#242424] rounded-xs p-3">
                  <div className="text-xl sm:text-2xl font-display font-black text-[#C9A45C] font-mono-num">
                    {routes.reduce((sum, r) => sum + r.waypoints.length, 0)} จุด
                  </div>
                  <div className="text-[11px] text-zinc-400">จุดพักรถ/คาเฟ่/ที่พัก</div>
                </div>
                <div className="bg-black/45 border border-[#242424] rounded-xs p-3">
                  <div className="text-xl sm:text-2xl font-display font-black text-[#ff6b61] font-mono-num">
                    {ROYAL_ENFIELD_MODELS.length} รุ่น
                  </div>
                  <div className="text-[11px] text-zinc-400">สเปก & คลังความรู้ RE</div>
                </div>
                <div className="bg-black/45 border border-[#242424] rounded-xs p-3">
                  <div className="text-xl sm:text-2xl font-display font-black text-emerald-400 font-mono-num">
                    {users.length} Riders
                  </div>
                  <div className="text-[11px] text-zinc-400">{posts.length} กระทู้ & {kbArticles.length} คู่มือ</div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Role Switcher & Quick Access Spotlight Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#121212]/95 border border-[#2E2E2E] rounded-sm overflow-hidden shadow-2xl">
                <div className="px-4 py-3 bg-black border-b border-[#262626] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-zinc-300">
                    <Sparkles className="w-3.5 h-3.5 text-[#DA291C]" />
                    สถานะสิทธิ์การใช้งานปัจจุบัน
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-display font-bold uppercase rounded-xs border ${
                      currentRole === 'admin'
                        ? 'bg-[#DA291C]/20 text-[#ff6b61] border-[#DA291C]/50'
                        : currentRole === 'user'
                        ? 'bg-[#C9A45C]/20 text-[#C9A45C] border-[#C9A45C]/50'
                        : 'bg-zinc-800 text-zinc-300 border-zinc-600'
                    }`}
                  >
                    {currentRole}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  {currentRole === 'guest' ? (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-white">คุณกำลังเข้าชมแบบ Guest (ผู้เยี่ยมชม)</p>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        สามารถดูแผนที่มอเตอร์ไซค์วิ่งตาม Waypoint, เส้นทาง, ที่พัก, คลังความรู้ และอ่านโพสต์ได้ทั้งหมด
                        แต่จะ<strong className="text-zinc-200">ไม่สามารถโพสต์ คอมเมนต์ หรือปักหมุดเพิ่มได้</strong>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <p className="text-sm font-bold text-white">{currentUser?.name}</p>
                      <p className="text-xs text-[#C9A45C]">{currentUser?.bikeModel}</p>
                      <p className="text-xs text-zinc-400">
                        {currentRole === 'admin'
                          ? 'สิทธิ์ Admin เต็มรูปแบบ: โพสต์ ปักหมุด รับรองจุดพัก เพิ่มคลังความรู้ และจัดการสมาชิกได้'
                          : 'สิทธิ์ User (Rider): โพสต์รีวิวทริป คอมเมนต์ ร่วมทริปกลุ่ม และเพิ่มจุดพักรถบนแผนที่ได้'}
                      </p>
                    </div>
                  )}

                  {/* Quick 1-click Role Testing for Prototype Review */}
                  <div className="space-y-2 pt-2 border-t border-[#242424]">
                    <div className="text-[11px] text-zinc-400 font-medium">
                      สลับบทบาทเพื่อทดสอบสิทธิ์ (Prototype Demo Switcher):
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => logoutToGuest()}
                        className={`py-2 px-2 rounded-xs text-xs font-semibold border flex flex-col items-center gap-1 transition ${
                          currentRole === 'guest'
                            ? 'bg-zinc-800 border-white text-white'
                            : 'bg-[#181818] border-[#2C2C2C] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        Guest
                      </button>
                      <button
                        type="button"
                        onClick={() => loginAsDemo('user')}
                        className={`py-2 px-2 rounded-xs text-xs font-semibold border flex flex-col items-center gap-1 transition ${
                          currentRole === 'user'
                            ? 'bg-[#241e12] border-[#C9A45C] text-[#C9A45C]'
                            : 'bg-[#181818] border-[#2C2C2C] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <User className="w-4 h-4" />
                        User
                      </button>
                      <button
                        type="button"
                        onClick={() => loginAsDemo('admin')}
                        className={`py-2 px-2 rounded-xs text-xs font-semibold border flex flex-col items-center gap-1 transition ${
                          currentRole === 'admin'
                            ? 'bg-[#281212] border-[#DA291C] text-[#ff6b61]'
                            : 'bg-[#181818] border-[#2C2C2C] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Admin
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAuthModal('register')}
                      className="w-full py-2 rounded-xs text-xs font-semibold bg-[#1B1B1B] hover:bg-[#262626] border border-[#323232] text-zinc-200 transition"
                    >
                      เปิดหน้า Login / สมัครสมาชิก (Register)
                    </button>
                  </div>

                  {/* Next Group Ride Preview */}
                  {groupRides[0] && (
                    <div className="bg-[#0B0B0B] border border-[#262626] rounded-xs p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-display uppercase tracking-wider text-[#DA291C] font-bold">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> ทริปกลุ่มใกล้จะถึง
                        </span>
                        <span className="text-zinc-400">{groupRides[0].rsvpUserIds?.length ?? 0} คันร่วมขบวน</span>
                      </div>
                      <div className="text-xs font-semibold text-white line-clamp-1">{groupRides[0].title}</div>
                      <div className="text-[11px] text-zinc-400">{groupRides[0].eventDate}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Touring Routes Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-display uppercase tracking-widest text-[#DA291C] font-bold">
              CURATED THAILAND RIDING ROUTES
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              เส้นทางแนะนำพร้อมจุดพักรถ & ที่พักระหว่างทาง
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('routes')}
            className="text-xs sm:text-sm font-semibold text-[#C9A45C] hover:text-white flex items-center gap-1 shrink-0 transition"
          >
            ดูทั้งหมด ({routes.length}) <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredRoutes.map((route) => (
            <div
              key={route.id}
              className="group bg-[#141414] border border-[#282828] hover:border-[#DA291C] rounded-sm overflow-hidden flex flex-col justify-between transition"
            >
              <div>
                <div className={`p-4 bg-gradient-to-br ${route.heroGradient} border-b border-[#252525]`}>
                  <div className="flex items-center justify-between text-[11px] font-display">
                    <span className="px-2 py-0.5 bg-black/60 text-[#C9A45C] rounded-xs border border-[#C9A45C]/30">
                      {route.region}
                    </span>
                    <span className="text-zinc-300 font-mono-num">{route.code}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-3 leading-snug group-hover:text-[#ff786e] transition">
                    {route.name}
                  </h3>
                  <p className="text-xs text-zinc-300 mt-1.5 line-clamp-2">{route.subtitle}</p>
                </div>

                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
                    <div className="bg-[#0D0D0D] border border-[#232323] rounded-xs py-1.5">
                      <div className="text-xs font-bold text-white">{route.distanceKm} กม.</div>
                      <div className="text-[10px] text-zinc-500">ระยะทาง</div>
                    </div>
                    <div className="bg-[#0D0D0D] border border-[#232323] rounded-xs py-1.5">
                      <div className="text-xs font-bold text-[#ff6b61]">{route.curvesCount}</div>
                      <div className="text-[10px] text-zinc-500">จำนวนโค้ง</div>
                    </div>
                    <div className="bg-[#0D0D0D] border border-[#232323] rounded-xs py-1.5">
                      <div className="text-xs font-bold text-[#C9A45C]">{route.maxElevationM} ม.</div>
                      <div className="text-[10px] text-zinc-500">สูงสุด</div>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#DA291C] shrink-0" />
                    <span className="truncate">
                      {route.waypoints.length} จุด Waypoint (คาเฟ่ • ปั๊ม • ที่พักระหว่างทาง)
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => openRouteOnMap(route.id)}
                  className="w-full py-2 px-3 rounded-xs bg-[#1E1E1E] group-hover:bg-[#DA291C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  จำลองมอเตอร์ไซค์วิ่งเส้นนี้
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Community Posts + Royal Enfield Knowledge Base Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Community Highlights */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[11px] font-display uppercase tracking-widest text-[#C9A45C] font-bold">
                #เด็กเลี้ยงแพะ COMMUNITY FEED
              </span>
              <h2 className="text-xl font-bold text-white mt-0.5">อัปเดตล่าสุดจากเพื่อนนักบิด</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('community')}
              className="text-xs font-semibold text-[#C9A45C] hover:text-white flex items-center gap-1"
            >
              ดูกระทู้ทั้งหมด <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentPosts.map((post) => (
              <div
                key={post.id}
                className="bg-[#141414] border border-[#282828] hover:border-zinc-600 rounded-sm p-4 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#DA291C]/20 text-[#ff786e] border border-[#DA291C]/40 rounded-xs">
                      {post.category}
                    </span>
                    <span className="font-semibold text-zinc-200">{post.authorName}</span>
                    <span className="text-zinc-500 hidden sm:inline">• {post.authorBike}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500">{post.createdAt}</span>
                </div>

                <h3 className="font-bold text-sm sm:text-base text-white mt-2">{post.title}</h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{post.content}</p>

                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#222222] text-xs text-zinc-400">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-[#DA291C]" /> {post.likes.length}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" /> {post.comments.length}
                    </span>
                    {post.rsvpUserIds && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Users className="w-3.5 h-3.5" /> {post.rsvpUserIds.length} ร่วมทริป
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {post.routeId && (
                      <button
                        type="button"
                        onClick={() => openRouteOnMap(post.routeId!)}
                        className="text-[11px] text-[#C9A45C] hover:underline flex items-center gap-1"
                      >
                        <Compass className="w-3 h-3" /> ดูแผนที่
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveTab('community')}
                      className="text-[11px] text-white hover:text-[#DA291C] font-semibold"
                    >
                      อ่านต่อ →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Royal Enfield Knowledge Base Spotlight */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[11px] font-display uppercase tracking-widest text-[#DA291C] font-bold">
                ROYAL ENFIELD KNOWLEDGE BASE
              </span>
              <h2 className="text-xl font-bold text-white mt-0.5">คลังความรู้ & ไลน์อัพรถไทย</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('knowledge')}
              className="text-xs font-semibold text-[#C9A45C] hover:text-white flex items-center gap-1"
            >
              เปิดคลังความรู้ <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Lineup Quick Spec Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            {ROYAL_ENFIELD_MODELS.slice(0, 4).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveTab('knowledge')}
                className="text-left bg-[#141414] border border-[#282828] hover:border-[#DA291C] rounded-sm p-3 transition"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-display uppercase text-[#C9A45C] font-bold">
                    {m.engineFamily}
                  </span>
                  <Mountain className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <div className="font-bold text-sm text-white mt-1">{m.name}</div>
                <div className="text-[11px] text-zinc-400 mt-1 font-mono-num">
                  ถัง {m.tankCapacityL}L • เบาะ {m.seatHeightMm} มม.
                </div>
                <div className="text-[11px] text-[#ff786e] font-semibold mt-1">{m.priceThb}</div>
              </button>
            ))}
          </div>

          {/* Featured KB Guides */}
          <div className="bg-[#141414] border border-[#282828] rounded-sm divide-y divide-[#222222]">
            <div className="px-4 py-2.5 bg-black/60 flex items-center gap-2 text-xs font-bold text-white">
              <BookOpen className="w-4 h-4 text-[#DA291C]" />
              บทความแนะนำก่อนออกทริป
            </div>
            {kbArticles.slice(0, 3).map((kb) => (
              <button
                key={kb.id}
                type="button"
                onClick={() => setActiveTab('knowledge')}
                className="w-full text-left px-4 py-3 hover:bg-[#1B1B1B] transition"
              >
                <div className="flex items-center justify-between text-[10px] text-zinc-400">
                  <span className="text-[#C9A45C] font-semibold">{kb.category}</span>
                  <span>อ่าน {kb.readMinutes} นาที</span>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-white mt-1 line-clamp-1">
                  {kb.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
