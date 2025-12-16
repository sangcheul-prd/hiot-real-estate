export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  tenantId: string;
  tenant?: Tenant;
}

export interface Tenant {
  id: string;
  name: string;
  businessName?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  businessRegistrationNumber?: string;
  address?: string;
  addressDetail?: string;
}

export interface Listing {
  id: string;
  tenantId: string;
  title: string;
  description?: string;
  propertyType: PropertyType;
  transactionType: TransactionType;
  salePrice?: number;
  deposit?: number;
  monthlyRent?: number;
  maintenanceFee?: number;
  areaSqm: number;
  areaPyeong: number;
  supplyAreaSqm?: number;
  floor: number;
  totalFloors?: number;
  address: string;
  addressDetail?: string;
  latitude?: number;
  longitude?: number;
  mediaType: MediaType;
  mediaUrl?: string;
  thumbnailUrl?: string;
  additionalImages?: string[];
  options: Record<string, boolean>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  displayOrder?: number;
}

export type PropertyType =
  | 'APARTMENT'
  | 'OFFICETEL'
  | 'VILLA'
  | 'ONE_ROOM'
  | 'TWO_ROOM'
  | 'HOUSE'
  | 'COMMERCIAL'
  | 'OFFICE'
  | 'LAND'
  | 'FACTORY';

export type TransactionType = 'SALE' | 'JEONSE' | 'MONTHLY_RENT' | 'SHORT_RENT';

export type MediaType = 'IMAGE' | 'VIDEO';

export interface DisplaySetting {
  id: string;
  tenantId: string;
  gridCols: number;
  gridRows: number;
  fullscreenMode: boolean;
  theme: 'LIGHT' | 'DARK' | 'AUTO';
  primaryColor: string;
  backgroundColor: string;
  cardStyle: string;
  autoRotateInterval: number;
  videoPriority: boolean;
  animationEnabled: boolean;
  showPrice: boolean;
  showArea: boolean;
  showFloor: boolean;
  showAddress: boolean;
  showOptions: boolean;
  headerText?: string;
  contactPhone?: string;
}

export interface AdminContent {
  images: Array<{ id: string; imageUrl: string; displayOrder: number }> | null;
  video: { id: string; youtubeUrl: string } | null;
}

export interface DisplayData {
  tenant: Tenant;
  settings: DisplaySetting;
  listings: Listing[];
  adminContent?: AdminContent | null;
}
