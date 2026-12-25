// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[] | null;
  timestamp: string;
}

export interface PagedResponse<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// Auth Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  phoneNumber: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
}

// Property Types
export enum PropertyType {
  Apartment = 1,
  Villa = 2,
  House = 3,
  Condo = 4,
  Townhouse = 5,
  Land = 6,
  Commercial = 7,
  Studio = 8,
  Penthouse = 9
}

export enum PropertyStatus {
  Available = 1,
  Sold = 2,
  Rented = 3,
  UnderContract = 4,
  Pending = 5
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  state: string;
  address: string;
  /** قد لا يُرجعها كل الـ APIs */
  zipCode?: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  yearBuilt: number;
  hasParking: boolean;
  hasGarden: boolean;
  hasPool: boolean;
  averageRating: number;
  totalReviews: number;
  images: string[];
  ownerName: string;
  createdAt: string;
}

export interface CreatePropertyRequest {
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  state: string;
  zipCode: string;
  address: string;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  yearBuilt: number;
  hasParking: boolean;
  hasGarden: boolean;
  hasPool: boolean;
  imageUrls?: string[];
}

/** الصور لها طلب منفصل: PUT /Properties/{id}/images. جسم PUT /Properties/{id} — camelCase كما في Swagger (يمكن للخادم تجاهل الحقول غير المعروفة). */
export interface UpdatePropertyRequest {
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  state: string;
  zipCode: string;
  address: string;
  propertyType: PropertyType;
  yearBuilt: number;
  status: PropertyStatus;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  hasParking: boolean;
  hasGarden: boolean;
  hasPool: boolean;
}

export interface PropertyFilterParams {
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  city?: string;
  propertyType?: PropertyType;
  status?: PropertyStatus;
  minBedrooms?: number;
  minBathrooms?: number;
  minSquareFeet?: number;
  hasParking?: boolean;
  hasGarden?: boolean;
  hasPool?: boolean;
  sortBy?: string;
  sortDescending?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

// Review Types
export interface Review {
  id: string;
  rating: number;
  comment: string;
  propertyId: string;
  propertyTitle: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface CreateReviewRequest {
  propertyId: string;
  rating: number;
  comment: string;
}

// Inquiry Types
export enum InquiryStatus {
  Pending = 1,
  InProgress = 2,
  Responded = 3,
  Closed = 4,
  Cancelled = 5
}

export interface Inquiry {
  id: string;
  message: string;
  contactEmail: string;
  contactPhone: string;
  preferredContactDate: string;
  status: InquiryStatus;
  propertyId: string;
  propertyTitle: string;
  userId: string;
  userName: string;
  adminResponse: string | null;
  respondedAt: string | null;
  createdAt: string;
  /** رابط واتساب للرد على صاحب الطلب — null لو رقمه غير صالح */
  replyWhatsAppUrl?: string | null;
}

/** GET/PUT /api/Whatsapp/settings */
export interface WhatsAppSettings {
  whatsAppNumber: string | null;
  enableWhatsApp: boolean;
  /** الرقم الذي يصل إليه الزوار فعلياً — null لو لا يوجد */
  activeNumber: string | null;
}

export interface CreateInquiryRequest {
  propertyId: string;
  message: string;
  contactEmail: string;
  contactPhone: string;
  preferredContactDate: string;
}

/** PATCH /api/Inquiries/{id}/status (Admin) */
export interface UpdateInquiryStatusRequest {
  status: InquiryStatus;
}

/** GET /api/Admin/dashboard */
export interface AdminDashboardStats {
  totalUsers: number;
  totalProperties: number;
  totalBrokers: number;
  activeProperties: number;
  soldProperties: number;
}

/** POST /api/Admin/create-broker */
export interface CreateBrokerRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

// Helper Types
export const PropertyTypeLabels: Record<PropertyType, string> = {
  [PropertyType.Apartment]: 'شقة',
  [PropertyType.Villa]: 'فيلا',
  [PropertyType.House]: 'منزل',
  [PropertyType.Condo]: 'شقة فندقية',
  [PropertyType.Townhouse]: 'تاون هاوس',
  [PropertyType.Land]: 'أرض',
  [PropertyType.Commercial]: 'تجاري',
  [PropertyType.Studio]: 'استوديو',
  [PropertyType.Penthouse]: 'بنتهاوس'
};

export const PropertyStatusLabels: Record<PropertyStatus, string> = {
  [PropertyStatus.Available]: 'متاح',
  [PropertyStatus.Sold]: 'مباع',
  [PropertyStatus.Rented]: 'مؤجر',
  [PropertyStatus.UnderContract]: 'تحت التعاقد',
  [PropertyStatus.Pending]: 'قيد الانتظار'
};
