export type UserRole = 'USER' | 'ADMIN';
export type ContentType = 'MOVIE' | 'SERIES';
export type PlanCode = 'BASIC' | 'STANDARD' | 'PREMIUM';
export type SubscriptionStatus = 'ACTIVE' | 'CANCELED' | 'EXPIRED';

export type SectionRef = {
  id: string;
  key: string;
  name: string;
  sortOrder?: number;
};

export type ContentItem = {
  id: string;
  title: string;
  slug: string;
  type: ContentType;
  synopsis: string;
  year: number;
  duration: number;
  rating: number;
  posterUrl: string;
  bannerUrl: string;
  trailerUrl: string;
  sections?: SectionRef[];
};

export type HomeSection = {
  id: string;
  key: string;
  name: string;
  description: string;
  sortOrder: number;
  items: ContentItem[];
};

export type Plan = {
  id: string;
  code: PlanCode;
  name: string;
  priceMonthly: number;
  quality: string;
  screens: number;
};

export type Subscription = {
  id: string;
  status: SubscriptionStatus;
  startedAt: string;
  renewalAt: string;
  endedAt: string | null;
  plan: Plan;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  subscription: Subscription | null;
};

export type FavoriteItem = ContentItem & {
  addedAt: string;
};

export type CheckoutPayload = {
  planCode: PlanCode;
  cardNumber: string;
  cardHolder: string;
  expiryMonth: number;
  expiryYear: number;
  cvv: string;
};

export type CheckoutResponse = {
  status: 'SUCCESS' | 'FAILED';
  message: string;
  paymentAttempt: {
    id: string;
    status: 'SUCCESS' | 'FAILED';
    amount: number;
    last4: string;
    cardBrand: string;
    reason: string | null;
    createdAt: string;
  };
  subscription?: Subscription;
};

export type AdminContent = {
  id: string;
  title: string;
  slug: string;
  type: ContentType;
  synopsis: string;
  year: number;
  duration: number;
  rating: number;
  isActive: boolean;
  posterUrl: string;
  bannerUrl: string;
  trailerUrl: string;
  sections: Array<{
    section: SectionRef;
  }>;
};

export type AdminSection = {
  id: string;
  key: string;
  name: string;
  description: string;
  isHomeVisible: boolean;
  sortOrder: number;
  contents: Array<{
    contentId: string;
  }>;
};

export type PromotionHistoryItem = {
  id: string;
  subject: string;
  createdAt: string;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
};
