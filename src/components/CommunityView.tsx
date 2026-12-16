import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Compass,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PostCategory } from '../types';

const CATEGORIES: ('ทั้งหมด' | PostCategory)[] = [
  'ทั้งหมด',
  'ชวนออกทริป',
  'รีวิวทริป',
  'แจ้งสภาพถนน',
  'อวดรถ & ของแต่ง',
  'ถาม-ตอบช่าง',
];

const POPULAR_TAGS = [
  '#เด็กเลี้ยงแพะ',
  '#Himalayan450',
  '#ถนนลอยฟ้า1256',
  '#ปิล็อก399โค้ง',
  '#1864โค้ง',
  '#Classic350',
  '#RoyalEnfieldTH',
];

export const CommunityView: React.FC = () => {
  const {
    posts,
    routes,
    currentUser,
    currentRole,
    requireMember,
    openAuthModal,
    openRouteOnMap,
    createPost,
    deletePost,
    togglePinPost,
    toggleVerifyPost,
    toggleLikePost,
    toggleBookmarkPost,
    toggleRsvpPost,
    addComment,
    deleteComment,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'ทั้งหมด' | PostCategory>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({ 'post-1': true });
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Post Composer Modal
  const [showComposer, setShowComposer] = useState(false);
  const [category, setCategory] = useState<PostCategory>('รีวิวทริป');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('#เด็กเลี้ยงแพะ #RoyalEnfieldTH');
  const [linkedRouteId, setLinkedRouteId] = useState<string>('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [meetingPoint, setMeetingPoint] = useState('');

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...posts]
      .filter((p) => {
        if (selectedCategory !== 'ทั้งหมด' && p.category !== selectedCategory) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.authorBike.toLowerCase().includes(q) ||
          p.hashtags.some((h) => h.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [posts, selectedCategory, searchQuery]);

  const handleOpenComposer = () => {
    if (!requireMember('ตั้งกระทู้หรือโพสต์ในคอมมูนิตี้')) return;
    setShowComposer(true);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const parsedTags = tagsInput
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    const ok = createPost({
      category,
      title,
      content,
      hashtags: parsedTags,
      routeId: linkedRouteId || undefined,
      location: location || undefined,
      eventDate: category === 'ชวนออกทริป' ? eventDate : undefined,
      meetingPoint: category === 'ชวนออกทริป' ? meetingPoint : undefined,
    });
    if (ok) {
      setShowComposer(false);
      setTitle('');
      setContent('');
      setLocation('');
      setEventDate('');
      setMeetingPoint('');
      setLinkedRouteId('');
    }
  };

  const handleSubmitComment = (postId: string) => {
    const text = commentDrafts[postId] || '';
    if (!text.trim()) return;
    const ok = addComment(postId, text);
    if (ok) {
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      setExpandedComments((prev) => ({ ...prev, [postId]: true }));
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-display uppercase tracking-widest text-[#DA291C] font-bold">
            GOATHERDER COMMUNITY • #เด็กเลี้ยงแพะ
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
            คอมมูนิตี้คนรัก Royal Enfield ประเทศไทย
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            แชร์รีวิวเส้นทาง แจ้งสภาพถนน-อากาศ อวดของแต่ง ถามช่าง และชวนเพื่อนออกทริปกลุ่ม
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenComposer}
          className="re-btn-primary px-4 py-2.5 rounded-sm text-xs sm:text-sm flex items-center justify-center gap-1.5 shrink-0"
        >
          {currentRole === 'guest' ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          สร้างโพสต์ใหม่
        </button>
      </div>

      {/* Guest Read-Only Policy Notice Banner */}
      {currentRole === 'guest' && (
        <div className="bg-[#181313] border border-[#DA291C]/45 rounded-sm p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200">
            <Lock className="w-4 h-4 text-[#DA291C] shrink-0 mt-0.5" />
            <span>
              คุณกำลังเข้าชมด้วยสิทธิ์ <strong className="text-white">Guest (View-Only)</strong> — อ่านโพสต์และคอมเมนต์ได้ทุกกระทู้
              แต่ต้องเข้าสู่ระบบเพื่อโพสต์ คอมเมนต์ กดถูกใจ หรือลงชื่อร่วมทริปกลุ่ม
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="re-btn-primary px-3.5 py-1.5 rounded-xs text-xs"
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="px-3.5 py-1.5 rounded-xs text-xs font-semibold bg-[#222222] text-white border border-[#383838] hover:border-zinc-500"
            >
              สมัครสมาชิก
            </button>
          </div>
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <div className="bg-[#141414] border border-[#282828] rounded-sm p-3 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหากระทู้, แฮชแท็ก (#เด็กเลี้ยงแพะ, #Himalayan450), รุ่นรถ หรือเส้นทาง..."
              className="w-full bg-[#0B0B0B] border border-[#2F2F2F] focus:border-[#DA291C] rounded-xs pl-9 pr-3 py-2 text-xs sm:text-sm text-white outline-none"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 text-xs font-medium rounded-xs whitespace-nowrap border transition ${
                  selectedCategory === cat
                    ? 'bg-[#DA291C] text-white border-[#DA291C]'
                    : 'bg-[#1B1B1B] text-zinc-300 border-[#2E2E2E] hover:border-zinc-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Hashtags */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] text-zinc-500 shrink-0 mr-1">แท็กยอดนิยม:</span>
          {POPULAR_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSearchQuery(searchQuery === tag ? '' : tag)}
              className={`px-2 py-0.5 text-[11px] rounded-xs border whitespace-nowrap transition ${
                searchQuery === tag
                  ? 'bg-[#C9A45C]/25 text-[#f0d592] border-[#C9A45C]'
                  : 'bg-[#101010] text-zinc-400 border-[#262626] hover:text-white'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="bg-[#141414] border border-[#282828] rounded-sm p-10 text-center text-zinc-400 text-sm">
            ไม่พบโพสต์ที่ตรงกับเงื่อนไขการค้นหา ลองเปลี่ยนหมวดหมู่หรือคำค้นหาดูครับ
          </div>
        ) : (
          filteredPosts.map((post) => {
            const isLiked = Boolean(currentUser && post.likes.includes(currentUser.id));
            const isBookmarked = Boolean(currentUser && post.bookmarks.includes(currentUser.id));
            const isRsvped = Boolean(currentUser && post.rsvpUserIds?.includes(currentUser.id));
            const canDelete = Boolean(currentUser && (currentRole === 'admin' || post.authorId === currentUser.id));
            const showComments = Boolean(expandedComments[post.id]);

            return (
              <article
                key={post.id}
                className={`bg-[#141414] border rounded-sm overflow-hidden transition ${
                  post.pinned ? 'border-[#C9A45C]/70' : 'border-[#282828]'
                }`}
              >
                {/* Pinned Header Bar */}
                {post.pinned && (
                  <div className="px-4 py-1.5 bg-[#201A10] border-b border-[#C9A45C]/30 text-[11px] font-semibold text-[#e6c57a] flex items-center gap-1.5">
                    <Pin className="w-3.5 h-3.5" />
                    ประกาศปักหมุดโดยผู้ดูแลคอมมูนิตี้ #เด็กเลี้ยงแพะ
                  </div>
                )}

                <div className="p-4 sm:p-5 space-y-3">
                  {/* Author + Category + Admin Tools */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-sm bg-[#DA291C]/20 border border-[#DA291C]/40 flex items-center justify-center font-bold text-sm text-white shrink-0">
                        {post.authorName.charAt(0)}
                      </div>
                      <div className="leading-tight">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-sm text-white">{post.authorName}</span>
                          <span
                            className={`text-[10px] font-display font-bold uppercase px-1.5 py-0.5 rounded-xs ${
                              post.authorRole === 'admin'
                                ? 'bg-[#DA291C]/25 text-[#ff6b61]'
                                : 'bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {post.authorRole}
                          </span>
                          {post.verified && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-[#C9A45C]">
                              <CheckCircle2 className="w-3 h-3" /> รับรองข้อมูล
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          {post.authorBike} • {post.createdAt}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 text-[11px] font-semibold rounded-xs bg-[#1E1E1E] text-[#ff786e] border border-[#343434]">
                        {post.category}
                      </span>

                      {currentRole === 'admin' && (
                        <>
                          <button
                            type="button"
                            onClick={() => togglePinPost(post.id)}
                            className={`p-1.5 rounded-xs border transition ${
                              post.pinned
                                ? 'bg-[#C9A45C]/25 border-[#C9A45C] text-[#e8ca85]'
                                : 'bg-[#1a1a1a] border-[#2f2f2f] text-zinc-400 hover:text-white'
                            }`}
                            title="ปักหมุด/เลิกปักหมุด (Admin)"
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleVerifyPost(post.id)}
                            className={`p-1.5 rounded-xs border transition ${
                              post.verified
                                ? 'bg-emerald-950/60 border-emerald-600/60 text-emerald-400'
                                : 'bg-[#1a1a1a] border-[#2f2f2f] text-zinc-400 hover:text-white'
                            }`}
                            title="ติด/ถอดป้ายรับรองข้อมูล (Admin)"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => deletePost(post.id)}
                          className="p-1.5 rounded-xs bg-[#241414] border border-red-900/60 text-red-400 hover:bg-red-900/40 transition"
                          title="ลบโพสต์"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Post Content */}
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white leading-snug">{post.title}</h2>
                    <p className="text-xs sm:text-sm text-zinc-300 mt-2 leading-relaxed whitespace-pre-line">
                      {post.content}
                    </p>
                  </div>

                  {/* Group Ride Info Box */}
                  {post.category === 'ชวนออกทริป' && (
                    <div className="bg-[#0D1410] border border-emerald-700/45 rounded-xs p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 text-xs">
                        {post.eventDate && (
                          <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                            <Calendar className="w-3.5 h-3.5" /> {post.eventDate}
                          </div>
                        )}
                        {post.meetingPoint && (
                          <div className="flex items-center gap-1.5 text-zinc-300">
                            <MapPin className="w-3.5 h-3.5 text-[#C9A45C]" /> จุดนัดพบ: {post.meetingPoint}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <Users className="w-3.5 h-3.5" /> ลงชื่อร่วมทริปแล้ว {post.rsvpUserIds?.length ?? 0} คัน
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleRsvpPost(post.id)}
                        className={`px-4 py-2 rounded-xs text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition ${
                          isRsvped
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 're-btn-primary'
                        }`}
                      >
                        {currentRole === 'guest' && <Lock className="w-3.5 h-3.5" />}
                        {isRsvped ? '✓ ลงชื่อร่วมทริปแล้ว (กดเพื่อยกเลิก)' : 'ลงชื่อเข้าร่วมทริป (RSVP)'}
                      </button>
                    </div>
                  )}

                  {/* Linked Route Callout */}
                  {post.routeId && post.routeName && (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0D0D0D] border border-[#262626] rounded-xs px-3 py-2">
                      <div className="flex items-center gap-2 text-xs text-zinc-300 min-w-0">
                        <Compass className="w-4 h-4 text-[#DA291C] shrink-0" />
                        <span className="truncate">เส้นทางที่เชื่อมโยง: {post.routeName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openRouteOnMap(post.routeId!)}
                        className="text-xs font-semibold text-[#C9A45C] hover:text-white whitespace-nowrap"
                      >
                        เปิดวิ่งบนแผนที่ →
                      </button>
                    </div>
                  )}

                  {/* Hashtags */}
                  <div className="flex flex-wrap gap-1.5">
                    {post.hashtags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSearchQuery(tag)}
                        className="text-[11px] text-[#C9A45C] hover:underline"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  {/* Interaction Bar */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#232323]">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className={`px-2.5 py-1.5 rounded-xs text-xs font-medium flex items-center gap-1.5 border transition ${
                          isLiked
                            ? 'bg-[#DA291C]/20 border-[#DA291C] text-[#ff786e]'
                            : 'bg-[#191919] border-[#2C2C2C] text-zinc-300 hover:text-white'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#DA291C] text-[#DA291C]' : ''}`} />
                        <span>{post.likes.length}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                        }
                        className="px-2.5 py-1.5 rounded-xs text-xs font-medium flex items-center gap-1.5 bg-[#191919] border border-[#2C2C2C] text-zinc-300 hover:text-white transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>ความคิดเห็น ({post.comments.length})</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleBookmarkPost(post.id)}
                      className={`px-2.5 py-1.5 rounded-xs text-xs font-medium flex items-center gap-1 border transition ${
                        isBookmarked
                          ? 'bg-[#C9A45C]/20 border-[#C9A45C] text-[#e8ca85]'
                          : 'bg-[#191919] border-[#2C2C2C] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#C9A45C]' : ''}`} />
                      <span className="hidden sm:inline">{isBookmarked ? 'บันทึกแล้ว' : 'บันทึกไว้'}</span>
                    </button>
                  </div>
                </div>

                {/* Expandable Comments Section */}
                {showComments && (
                  <div className="bg-[#0E0E0E] border-t border-[#232323] px-4 sm:px-5 py-3.5 space-y-3">
                    {post.comments.length === 0 ? (
                      <p className="text-xs text-zinc-500">ยังไม่มีความคิดเห็น เป็นคนแรกที่ร่วมพูดคุยได้เลยครับ</p>
                    ) : (
                      <div className="space-y-2.5">
                        {post.comments.map((cmt) => {
                          const canDelCmt = Boolean(
                            currentUser && (currentRole === 'admin' || cmt.authorId === currentUser.id)
                          );
                          return (
                            <div
                              key={cmt.id}
                              className="bg-[#161616] border border-[#262626] rounded-xs p-3 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-bold text-white">{cmt.authorName}</span>
                                  <span className="text-[10px] text-[#C9A45C]">{cmt.authorBike}</span>
                                  <span className="text-[10px] text-zinc-500">• {cmt.createdAt}</span>
                                </div>
                                {canDelCmt && (
                                  <button
                                    type="button"
                                    onClick={() => deleteComment(post.id, cmt.id)}
                                    className="text-zinc-500 hover:text-red-400"
                                    title="ลบคอมเมนต์"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              <p className="text-zinc-300 leading-relaxed">{cmt.content}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Comment Input — Guest locked cleanly */}
                    {currentRole === 'guest' ? (
                      <button
                        type="button"
                        onClick={() => requireMember('แสดงความคิดเห็นในกระทู้')}
                        className="w-full py-2 px-3 rounded-xs bg-[#161616] border border-dashed border-[#363636] text-xs text-zinc-400 hover:text-white hover:border-[#DA291C] flex items-center justify-center gap-1.5 transition"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#DA291C]" />
                        เข้าสู่ระบบเพื่อร่วมแสดงความคิดเห็น (Guest อ่านได้อย่างเดียว)
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentDrafts[post.id] ?? ''}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSubmitComment(post.id);
                          }}
                          placeholder="พิมพ์ความคิดเห็นหรือแบ่งปันประสบการณ์..."
                          className="flex-1 bg-[#161616] border border-[#303030] focus:border-[#DA291C] rounded-xs px-3 py-2 text-xs text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSubmitComment(post.id)}
                          className="re-btn-primary px-3.5 py-2 rounded-xs text-xs flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          ส่ง
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Create Post Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#141414] border border-[#2F2F2F] rounded-sm overflow-hidden shadow-2xl my-auto">
            <div className="px-5 py-4 bg-black/75 border-b border-[#262626] flex items-center justify-between">
              <h3 className="font-bold text-base text-white">สร้างโพสต์ใหม่ใน #เด็กเลี้ยงแพะ</h3>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">หมวดหมู่โพสต์</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PostCategory)}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'ทั้งหมด').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">เชื่อมโยงเส้นทางบนแผนที่ (ไม่บังคับ)</label>
                  <select
                    value={linkedRouteId}
                    onChange={(e) => setLinkedRouteId(e.target.value)}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="">-- ไม่ระบุเส้นทาง --</option>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">หัวข้อโพสต์ *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="เช่น รีวิวพารถไปนอนสะปัน / แจ้งฝนตกแถวปิล็อก / ชวนขี่ไปเขาใหญ่"
                  className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              {category === 'ชวนออกทริป' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#101813] border border-emerald-800/40 p-3 rounded-xs">
                  <div>
                    <label className="block text-xs text-emerald-300 mb-1">วัน-เวลาล้อหมุน</label>
                    <input
                      type="text"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      placeholder="เช่น อาทิตย์ 24 ม.ค. 06:30 น."
                      className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-1.5 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-emerald-300 mb-1">จุดรวมพล</label>
                    <input
                      type="text"
                      value={meetingPoint}
                      onChange={(e) => setMeetingPoint(e.target.value)}
                      placeholder="เช่น ปั๊ม ปตท. องครักษ์"
                      className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-1.5 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs text-zinc-300 mb-1">รายละเอียดเรื่องราว *</label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="เล่าสภาพเส้นทาง จุดพักรถ ร้านกาแฟ ที่พัก หรือคำถามที่อยากแชร์กับเพื่อนๆ..."
                  className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">แฮชแท็ก (เว้นวรรค)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">พิกัด / จังหวัด</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="เช่น ดอยภูคา จ.น่าน"
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <button type="submit" className="w-full re-btn-primary py-2.5 rounded-sm text-sm">
                เผยแพร่โพสต์ในคอมมูนิตี้
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
