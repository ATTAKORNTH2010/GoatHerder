export type UserRole = 'guest' | 'user' | 'admin';

export type AppTab =
  | 'home'
  | 'routes'
  | 'community'
  | 'knowledge'
  | 'garage'
  | 'admin'
  | 'journey';

export interface UserAccount {
  id: string;
  name: string;
  riderHandle: string;
  email: string;
  password: string; // Demo prototype local storage only
  role: Exclude<UserRole, 'guest'>;
  bikeModel: string;
  province: string;
  joinedDate: string;
  avatarColor: string;
  badges: string[];
  status: 'active' | 'suspended';
  totalKm: number;
}

export type WaypointType =
  | 'start'
  | 'rest_stop'
  | 'cafe'
  | 'viewpoint'
  | 'fuel'
  | 'accommodation'
  | 'finish';

export interface RouteWaypoint {
  id: string;
  name: string;
  type: WaypointType;
  lat: number;
  lng: number;
  elevationM: number;
  kmFromStart: number;
  description: string;
  highlights: string[];
  bikerAmenities: string[];
  openHours?: string;
  priceRange?: string;
  rating: number;
  verifiedByAdmin: boolean;
  addedBy?: string;
}

export interface TouringRoute {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  region: 'ภาคเหนือ' | 'ภาคตะวันตก' | 'ภาคกลาง & อีสาน';
  distanceKm: number;
  durationText: string;
  curvesCount: number;
  maxElevationM: number;
  difficulty: 'มือใหม่ขี่สบาย' | 'ปานกลาง' | 'ท้าทาย';
  surfaceType: string;
  bestSeason: string;
  recommendedBikes: string[];
  roadAlert?: string;
  summary: string;
  heroGradient: string;
  waypoints: RouteWaypoint[];
  path: [number, number][]; // Dense polyline lat/lng coordinates for smooth riding
}

export type PostCategory =
  | 'รีวิวทริป'
  | 'แจ้งสภาพถนน'
  | 'อวดรถ & ของแต่ง'
  | 'ถาม-ตอบช่าง'
  | 'ชวนออกทริป';

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: Exclude<UserRole, 'guest'>;
  authorBike: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorRole: Exclude<UserRole, 'guest'>;
  authorBike: string;
  category: PostCategory;
  title: string;
  content: string;
  hashtags: string[];
  routeId?: string;
  routeName?: string;
  location?: string;
  eventDate?: string;
  meetingPoint?: string;
  rsvpUserIds?: string[];
  likes: string[]; // user IDs
  bookmarks: string[]; // user IDs
  comments: PostComment[];
  pinned?: boolean;
  verified?: boolean;
  createdAt: string;
}

export interface RoyalEnfieldModel {
  id: string;
  name: string;
  thaiTagline: string;
  engineFamily: '450cc Sherpa' | '650cc Twin' | '350cc J-Series';
  displacement: string;
  horsepower: string;
  torque: string;
  seatHeightMm: number;
  groundClearanceMm: number;
  tankCapacityL: number;
  avgKmPerLiter: number;
  kerbWeightKg: number;
  oilSpec: string;
  tirePressurePsi: string;
  priceThb: string;
  bestFor: string[];
  accentColor: string;
  goatNickname?: string;
}

export type KBCategory =
  | 'การดูแลรักษา'
  | 'แนวทางแต่งทัวร์ริ่ง'
  | 'แก้ปัญหาเฉพาะหน้า'
  | 'เทคนิคขี่ทางเขา';

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: KBCategory;
  appliesTo: string[];
  difficulty: 'พื้นฐาน' | 'ระดับกลาง' | 'ช่าง/สายลุย';
  readMinutes: number;
  summary: string;
  steps: string[];
  proTip: string;
  authorName: string;
  updatedAt: string;
  verified: boolean;
}

export interface ServiceCenter {
  id: string;
  name: string;
  region: string;
  type: 'ศูนย์ Royal Enfield อย่างเป็นทางการ' | 'อู่นอก/ร้านแต่งแนะนำโดยสมาชิก';
  address: string;
  phone: string;
  specialties: string[];
  openHours: string;
}
