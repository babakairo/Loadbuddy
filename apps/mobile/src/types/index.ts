export type Role = 'SHIPPER' | 'TRANSPORTER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';
export type LoadStatus = 'OPEN' | 'BIDDING' | 'ASSIGNED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
export type BidStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
export type VehicleType = 'FLATBED' | 'CURTAINSIDER' | 'TIPPER' | 'REFRIGERATED' | 'TANKER' | 'CONTAINER' | 'LOWBED' | 'GENERAL';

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
  _count: { bids: number };
}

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
  load?: Pick<Load, 'id' | 'pickupCity' | 'deliveryCity' | 'tonnage' | 'cargoType' | 'budget' | 'status'>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface DashboardStats {
  totals: { users: number; loads: number; bids: number; activeTransporters: number };
  loadsByStatus: Partial<Record<LoadStatus, number>>;
  topRoutes: Array<{ route: string; count: number; totalBudget: number }>;
  recentLoads: Load[];
}
