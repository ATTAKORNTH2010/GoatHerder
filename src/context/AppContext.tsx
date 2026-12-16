import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppTab,
  CommunityPost,
  KBCategory,
  KnowledgeArticle,
  PostCategory,
  RouteWaypoint,
  TouringRoute,
  UserAccount,
  UserRole,
} from '../types';
import { INITIAL_POSTS, INITIAL_USERS } from '../data/community';
import { INITIAL_ROUTES } from '../data/routes';
import { INITIAL_KB_ARTICLES } from '../data/models';

const STORAGE_KEYS = {
  USERS: 'goatherder_users_v1',
  SESSION_USER_ID: 'goatherder_session_uid_v1',
  POSTS: 'goatherder_posts_v1',
  ROUTES: 'goatherder_routes_v1',
  KB: 'goatherder_kb_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface AuthModalState {
  open: boolean;
  mode: 'login' | 'register';
  reason?: string;
}

interface AppContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedRouteId: string;
  setSelectedRouteId: (id: string) => void;
  openRouteOnMap: (routeId: string) => void;

  // Auth & RBAC
  users: UserAccount[];
  currentUser: UserAccount | null;
  currentRole: UserRole;
  authModal: AuthModalState;
  openAuthModal: (mode?: 'login' | 'register', reason?: string) => void;
  closeAuthModal: () => void;
  requireMember: (actionLabel: string) => boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (payload: {
    name: string;
    riderHandle: string;
    email: string;
    password: string;
    bikeModel: string;
    province: string;
  }) => { ok: boolean; error?: string };
  loginAsDemo: (role: 'admin' | 'user') => void;
  logoutToGuest: () => void;
  updateOwnProfile: (patch: Partial<Pick<UserAccount, 'name' | 'bikeModel' | 'province' | 'riderHandle'>>) => void;

  // Community
  posts: CommunityPost[];
  createPost: (payload: {
    category: PostCategory;
    title: string;
    content: string;
    hashtags: string[];
    routeId?: string;
    location?: string;
    eventDate?: string;
    meetingPoint?: string;
  }) => boolean;
  deletePost: (postId: string) => void;
  togglePinPost: (postId: string) => void;
  toggleVerifyPost: (postId: string) => void;
  toggleLikePost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  toggleRsvpPost: (postId: string) => void;
  addComment: (postId: string, content: string) => boolean;
  deleteComment: (postId: string, commentId: string) => void;

  // Routes & Waypoints
  routes: TouringRoute[];
  addWaypointToRoute: (routeId: string, waypoint: Omit<RouteWaypoint, 'id' | 'verifiedByAdmin' | 'addedBy'>) => boolean;
  toggleVerifyWaypoint: (routeId: string, waypointId: string) => void;
  deleteWaypoint: (routeId: string, waypointId: string) => void;

  // Knowledge Base
  kbArticles: KnowledgeArticle[];
  addKBArticle: (payload: {
    title: string;
    category: KBCategory;
    appliesTo: string[];
    difficulty: KnowledgeArticle['difficulty'];
    readMinutes: number;
    summary: string;
    steps: string[];
    proTip: string;
  }) => boolean;
  deleteKBArticle: (articleId: string) => void;

  // Admin User Management
  toggleUserRole: (userId: string) => void;
  toggleUserStatus: (userId: string) => void;
  resetAllDemoData: () => void;

  // Toasts
  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(INITIAL_ROUTES[0].id);

  const [users, setUsers] = useState<UserAccount[]>(() => loadJson(STORAGE_KEYS.USERS, INITIAL_USERS));
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);
    } catch {
      return null;
    }
  });
  const [posts, setPosts] = useState<CommunityPost[]>(() => loadJson(STORAGE_KEYS.POSTS, INITIAL_POSTS));
  const [routes, setRoutes] = useState<TouringRoute[]>(() => loadJson(STORAGE_KEYS.ROUTES, INITIAL_ROUTES));
  const [kbArticles, setKbArticles] = useState<KnowledgeArticle[]>(() =>
    loadJson(STORAGE_KEYS.KB, INITIAL_KB_ARTICLES)
  );

  const [authModal, setAuthModal] = useState<AuthModalState>({ open: false, mode: 'login' });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch {
      // ignore storage quota errors
    }
  }, [users]);

  useEffect(() => {
    try {
      if (sessionUserId) localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, sessionUserId);
      else localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
    } catch {
      // ignore
    }
  }, [sessionUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch {
      // ignore
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROUTES, JSON.stringify(routes));
    } catch {
      // ignore
    }
  }, [routes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.KB, JSON.stringify(kbArticles));
    } catch {
      // ignore
    }
  }, [kbArticles]);

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    const found = users.find((u) => u.id === sessionUserId);
    if (!found || found.status === 'suspended') return null;
    return found;
  }, [sessionUserId, users]);

  const currentRole: UserRole = currentUser ? currentUser.role : 'guest';

  const pushToast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login', reason?: string) => {
    setAuthModal({ open: true, mode, reason });
  };

  const closeAuthModal = () => {
    setAuthModal((prev) => ({ ...prev, open: false, reason: undefined }));
  };

  const requireMember = (actionLabel: string): boolean => {
    if (!currentUser) {
      openAuthModal(
        'login',
        `สิทธิ์ Guest ดูข้อมูลทั่วไปได้อย่างเดียว ไม่สามารถ "${actionLabel}" ได้ — กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนครับ`
      );
      return false;
    }
    return true;
  };

  const openRouteOnMap = (routeId: string) => {
    setSelectedRouteId(routeId);
    setActiveTab('routes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const user = users.find(
      (u) =>
        (u.email.toLowerCase() === normalized || u.riderHandle.toLowerCase() === normalized) &&
        u.password === password
    );
    if (!user) {
      return { ok: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง (ลองใช้บัญชี Demo ด้านล่างได้ครับ)' };
    }
    if (user.status === 'suspended') {
      return { ok: false, error: 'บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ' };
    }
    setSessionUserId(user.id);
    closeAuthModal();
    pushToast(`ยินดีต้อนรับกลับสู่ขบวน ${user.name} (${user.role.toUpperCase()})`, 'success');
    return { ok: true };
  };

  const register: AppContextValue['register'] = (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (!normalizedEmail || !payload.password || !payload.name.trim()) {
      return { ok: false, error: 'กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบถ้วน' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' };
    }
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'อีเมลนี้มีผู้ใช้งานแล้ว กรุณาเข้าสู่ระบบ' };
    }
    const handle = payload.riderHandle.trim()
      ? payload.riderHandle.startsWith('@')
        ? payload.riderHandle.trim()
        : `@${payload.riderHandle.trim()}`
      : `@rider_${Math.floor(1000 + Math.random() * 9000)}`;

    const colors = ['#DA291C', '#C9A45C', '#2563EB', '#059669', '#D97706', '#7C3AED'];
    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: payload.name.trim(),
      riderHandle: handle,
      email: normalizedEmail,
      password: payload.password,
      role: 'user',
      bikeModel: payload.bikeModel || 'Himalayan 450',
      province: payload.province.trim() || 'กรุงเทพมหานคร',
      joinedDate: 'ธ.ค. 2026',
      avatarColor: colors[users.length % colors.length],
      badges: ['สมาชิกใหม่ #เด็กเลี้ยงแพะ', 'Royal Enfield Rider'],
      status: 'active',
      totalKm: 0,
    };

    setUsers((prev) => [...prev, newUser]);
    setSessionUserId(newUser.id);
    closeAuthModal();
    pushToast(`สมัครสมาชิกสำเร็จ! ยินดีต้อนรับ ${newUser.name} สู่ #เด็กเลี้ยงแพะ`, 'success');
    return { ok: true };
  };

  const loginAsDemo = (role: 'admin' | 'user') => {
    const target = users.find((u) => u.role === role && u.status === 'active');
    if (target) {
      setSessionUserId(target.id);
      closeAuthModal();
      pushToast(
        role === 'admin'
          ? `สลับเข้าสู่โหมด Admin: ${target.name} (จัดการระบบเต็มรูปแบบ)`
          : `สลับเข้าสู่โหมด User Rider: ${target.name} (โพสต์/คอมเมนต์/เพิ่มจุดพักได้)`,
        'success'
      );
    }
  };

  const logoutToGuest = () => {
    setSessionUserId(null);
    if (activeTab === 'admin' || activeTab === 'garage') {
      setActiveTab('home');
    }
    pushToast('สลับเป็นโหมดผู้เยี่ยมชม (Guest — ดูข้อมูลทั่วไปอย่างเดียว)', 'info');
  };

  const updateOwnProfile: AppContextValue['updateOwnProfile'] = (patch) => {
    if (!currentUser) return;
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)));
    pushToast('อัปเดตข้อมูลโปรไฟล์และรถในโรงรถเรียบร้อยแล้ว', 'success');
  };

  const createPost: AppContextValue['createPost'] = (payload) => {
    if (!requireMember('สร้างโพสต์ใหม่')) return false;
    if (!currentUser) return false;
    const matchedRoute = routes.find((r) => r.id === payload.routeId);
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorHandle: currentUser.riderHandle,
      authorRole: currentUser.role,
      authorBike: currentUser.bikeModel,
      category: payload.category,
      title: payload.title.trim(),
      content: payload.content.trim(),
      hashtags:
        payload.hashtags.length > 0
          ? payload.hashtags
          : ['#เด็กเลี้ยงแพะ', '#RoyalEnfieldTH'],
      routeId: matchedRoute?.id,
      routeName: matchedRoute?.name,
      location: payload.location?.trim() || undefined,
      eventDate: payload.category === 'ชวนออกทริป' ? payload.eventDate?.trim() : undefined,
      meetingPoint: payload.category === 'ชวนออกทริป' ? payload.meetingPoint?.trim() : undefined,
      rsvpUserIds: payload.category === 'ชวนออกทริป' ? [currentUser.id] : undefined,
      likes: [currentUser.id],
      bookmarks: [],
      comments: [],
      pinned: false,
      verified: currentUser.role === 'admin',
      createdAt: 'เมื่อสักครู่',
    };
    setPosts((prev) => [newPost, ...prev]);
    pushToast('เผยแพร่โพสต์ในคอมมูนิตี้ #เด็กเลี้ยงแพะ แล้ว!', 'success');
    return true;
  };

  const deletePost = (postId: string) => {
    if (!currentUser) return;
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    if (currentUser.role !== 'admin' && post.authorId !== currentUser.id) {
      pushToast('คุณไม่มีสิทธิ์ลบโพสต์ของสมาชิกท่านอื่น', 'warning');
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    pushToast('ลบโพสต์เรียบร้อยแล้ว', 'info');
  };

  const togglePinPost = (postId: string) => {
    if (currentRole !== 'admin') return;
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, pinned: !p.pinned } : p)));
    pushToast('อัปเดตสถานะการปักหมุดโพสต์แล้ว', 'info');
  };

  const toggleVerifyPost = (postId: string) => {
    if (currentRole !== 'admin') return;
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, verified: !p.verified } : p)));
    pushToast('อัปเดตป้ายรับรองข้อมูลโดย Admin แล้ว', 'success');
  };

  const toggleLikePost = (postId: string) => {
    if (!requireMember('กดถูกใจโพสต์')) return;
    if (!currentUser) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const has = p.likes.includes(currentUser.id);
        return {
          ...p,
          likes: has ? p.likes.filter((id) => id !== currentUser.id) : [...p.likes, currentUser.id],
        };
      })
    );
  };

  const toggleBookmarkPost = (postId: string) => {
    if (!requireMember('บันทึกโพสต์เก็บไว้')) return;
    if (!currentUser) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const has = p.bookmarks.includes(currentUser.id);
        return {
          ...p,
          bookmarks: has
            ? p.bookmarks.filter((id) => id !== currentUser.id)
            : [...p.bookmarks, currentUser.id],
        };
      })
    );
    pushToast('อัปเดตรายการที่บันทึกไว้ในโรงรถของคุณแล้ว', 'info');
  };

  const toggleRsvpPost = (postId: string) => {
    if (!requireMember('กดเข้าร่วมทริปกลุ่ม')) return;
    if (!currentUser) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const list = p.rsvpUserIds ?? [];
        const joined = list.includes(currentUser.id);
        pushToast(
          joined ? 'ยกเลิกการลงชื่อร่วมทริปแล้ว' : 'ลงชื่อร่วมทริปสำเร็จ! เจอกันที่จุดนัดพบครับ',
          joined ? 'info' : 'success'
        );
        return {
          ...p,
          rsvpUserIds: joined ? list.filter((id) => id !== currentUser.id) : [...list, currentUser.id],
        };
      })
    );
  };

  const addComment = (postId: string, content: string): boolean => {
    if (!requireMember('แสดงความคิดเห็น')) return false;
    if (!currentUser || !content.trim()) return false;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `cmt-${Date.now()}`,
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  authorRole: currentUser.role,
                  authorBike: currentUser.bikeModel,
                  content: content.trim(),
                  createdAt: 'เมื่อสักครู่',
                },
              ],
            }
          : p
      )
    );
    pushToast('เพิ่มความคิดเห็นแล้ว', 'success');
    return true;
  };

  const deleteComment = (postId: string, commentId: string) => {
    if (!currentUser) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.filter((c) => {
            if (c.id !== commentId) return true;
            return !(currentUser.role === 'admin' || c.authorId === currentUser.id);
          }),
        };
      })
    );
    pushToast('ลบความคิดเห็นแล้ว', 'info');
  };

  const addWaypointToRoute: AppContextValue['addWaypointToRoute'] = (routeId, waypoint) => {
    if (!requireMember('เพิ่มจุดพักรถ/ที่พักบนแผนที่')) return false;
    if (!currentUser) return false;
    const newWp: RouteWaypoint = {
      ...waypoint,
      id: `wp-custom-${Date.now()}`,
      verifiedByAdmin: currentUser.role === 'admin',
      addedBy: currentUser.name,
    };
    setRoutes((prev) =>
      prev.map((r) => {
        if (r.id !== routeId) return r;
        const merged = [...r.waypoints, newWp].sort((a, b) => a.kmFromStart - b.kmFromStart);
        return { ...r, waypoints: merged };
      })
    );
    pushToast(`ปักหมุด "${newWp.name}" ลงบนเส้นทางเรียบร้อยแล้ว!`, 'success');
    return true;
  };

  const toggleVerifyWaypoint = (routeId: string, waypointId: string) => {
    if (currentRole !== 'admin') return;
    setRoutes((prev) =>
      prev.map((r) =>
        r.id === routeId
          ? {
              ...r,
              waypoints: r.waypoints.map((w) =>
                w.id === waypointId ? { ...w, verifiedByAdmin: !w.verifiedByAdmin } : w
              ),
            }
          : r
      )
    );
    pushToast('อัปเดตสถานะรับรอง Waypoint แล้ว', 'success');
  };

  const deleteWaypoint = (routeId: string, waypointId: string) => {
    if (currentRole !== 'admin') return;
    setRoutes((prev) =>
      prev.map((r) =>
        r.id === routeId
          ? { ...r, waypoints: r.waypoints.filter((w) => w.id !== waypointId) }
          : r
      )
    );
    pushToast('ลบ Waypoint ออกจากเส้นทางแล้ว', 'info');
  };

  const addKBArticle: AppContextValue['addKBArticle'] = (payload) => {
    if (currentRole !== 'admin' || !currentUser) {
      pushToast('เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่เผยแพร่บทความคลังความรู้ได้', 'warning');
      return false;
    }
    const article: KnowledgeArticle = {
      id: `kb-${Date.now()}`,
      ...payload,
      authorName: currentUser.name,
      updatedAt: 'วันนี้',
      verified: true,
    };
    setKbArticles((prev) => [article, ...prev]);
    pushToast('เผยแพร่บทความในคลังความรู้ Royal Enfield เรียบร้อย!', 'success');
    return true;
  };

  const deleteKBArticle = (articleId: string) => {
    if (currentRole !== 'admin') return;
    setKbArticles((prev) => prev.filter((a) => a.id !== articleId));
    pushToast('ลบบทความออกจากคลังความรู้แล้ว', 'info');
  };

  const toggleUserRole = (userId: string) => {
    if (currentRole !== 'admin' || !currentUser) return;
    if (userId === currentUser.id) {
      pushToast('ไม่สามารถลดสิทธิ์บัญชี Admin ที่กำลังใช้งานอยู่ได้', 'warning');
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: u.role === 'admin' ? 'user' : 'admin' } : u))
    );
    pushToast('อัปเดตบทบาท (Role) สมาชิกเรียบร้อยแล้ว', 'success');
  };

  const toggleUserStatus = (userId: string) => {
    if (currentRole !== 'admin' || !currentUser) return;
    if (userId === currentUser.id) {
      pushToast('ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้', 'warning');
      return;
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
      )
    );
    pushToast('อัปเดตสถานะการใช้งานบัญชีสมาชิกแล้ว', 'info');
  };

  const resetAllDemoData = () => {
    setUsers(INITIAL_USERS);
    setPosts(INITIAL_POSTS);
    setRoutes(INITIAL_ROUTES);
    setKbArticles(INITIAL_KB_ARTICLES);
    pushToast('รีเซ็ตข้อมูล Prototype กลับเป็นค่าเริ่มต้นทั้งหมดแล้ว', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedRouteId,
        setSelectedRouteId,
        openRouteOnMap,
        users,
        currentUser,
        currentRole,
        authModal,
        openAuthModal,
        closeAuthModal,
        requireMember,
        login,
        register,
        loginAsDemo,
        logoutToGuest,
        updateOwnProfile,
        posts,
        createPost,
        deletePost,
        togglePinPost,
        toggleVerifyPost,
        toggleLikePost,
        toggleBookmarkPost,
        toggleRsvpPost,
        addComment,
        deleteComment,
        routes,
        addWaypointToRoute,
        toggleVerifyWaypoint,
        deleteWaypoint,
        kbArticles,
        addKBArticle,
        deleteKBArticle,
        toggleUserRole,
        toggleUserStatus,
        resetAllDemoData,
        toasts,
        pushToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
