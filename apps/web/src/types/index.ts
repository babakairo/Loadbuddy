// ─────────────────────────────────────────────────────────────
// ENUMS  (mirrors Prisma enums — keep in sync)
// ─────────────────────────────────────────────────────────────

export type Role = 'SHIPPER' | 'TRANSPORTER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export type LoadStatus =
  | 'OPEN'
  | 'BIDDING'
  | 'ASSIGNED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export type BidStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export type VehicleType =
  | 'FLATBED'
  | 'CURTAINSIDER'
  | 'TIPPER'
  | 'REFRIGERATED'
  | 'TANKER'
  | 'CONTAINER'
  | 'LOWBED'
  | 'GENERAL';

// ─────────────────────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
  transporterProfile?: TransporterProfile | null;
}

export interface TransporterProfile {
  id: string;
  userId: string;
  companyName?: string;
  vehicleType: VehicleType;
  vehicleCapacity: number;
  licenseNumber: string;
  isVerified: boolean;
  rating: number;
  ratingCount: number;
  totalDeliveries: number;
  bio?: string;
}

// ─────────────────────────────────────────────────────────────
// LOAD
// ─────────────────────────────────────────────────────────────

export interface Load {
  id: string;
  pickupCity: string;
  deliveryCity: string;
  tonnage: number;
  description: string;
  cargoType: string;
  budget: number;
  pickupDate: string;
  deliveryDeadline: string;
  status: LoadStatus;
  assignedBidId?: string | null;
  contactPhone?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  shipper: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'phone'>;
  bids?: Bid[];
  statusHistory?: StatusHistoryEntry[];
  _count: { bids: number };
}

export interface StatusHistoryEntry {
  id: string;
  fromStatus?: LoadStatus;
  toStatus: LoadStatus;
  notes?: string;
  createdAt: string;
  changedBy: Pick<User, 'id' | 'firstName' | 'lastName' | 'role'>;
}

// ─────────────────────────────────────────────────────────────
// BID
// ─────────────────────────────────────────────────────────────

export interface Bid {
  id: string;
  loadId: string;
  proposedPrice: number;
  proposedPickupDate: string;
  note?: string;
  status: BidStatus;
  createdAt: string;
  transporter: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'phone'> & {
    transporterProfile?: TransporterProfile | null;
  };
  load?: Pick<Load, 'id' | 'pickupCity' | 'deliveryCity' | 'tonnage' | 'cargoType' | 'budget' | 'pickupDate' | 'deliveryDeadline' | 'status'>;
}

// ─────────────────────────────────────────────────────────────
// API RESPONSES
// ─────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items?: T[];
    loads?: T[];
    bids?: T[];
    users?: T[];
    transporters?: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ─────────────────────────────────────────────────────────────
// FORM TYPES
// ─────────────────────────────────────────────────────────────

export interface CreateLoadForm {
  pickupCity: string;
  deliveryCity: string;
  tonnage: number;
  description: string;
  cargoType: string;
  budget: number;
  pickupDate: string;
  deliveryDeadline: string;
  contactPhone?: string;
  notes?: string;
}

export interface CreateBidForm {
  proposedPrice: number;
  proposedPickupDate: string;
  note?: string;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  password: string;
  role: Role;
}

// ─────────────────────────────────────────────────────────────
// ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────

export interface DashboardStats {
  totals: {
    users: number;
    loads: number;
    bids: number;
    activeTransporters: number;
  };
  usersByRole: Partial<Record<Role, number>>;
  loadsByStatus: Partial<Record<LoadStatus, number>>;
  topRoutes: Array<{ route: string; count: number; totalBudget: number }>;
  recentLoads: Load[];
}
