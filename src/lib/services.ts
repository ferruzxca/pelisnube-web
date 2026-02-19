import type {
  AdminContent,
  AdminSection,
  CheckoutPayload,
  CheckoutResponse,
  ContentItem,
  FavoriteItem,
  HomeSection,
  Plan,
  PromotionHistoryItem,
  UserProfile,
} from './types';
import { apiRequest } from './api';

export const authService = {
  me: () => apiRequest<UserProfile>('/auth/me'),
  login: (body: { email: string; password: string }) =>
    apiRequest<{ user: UserProfile }>('/auth/login', { method: 'POST', body }),
  register: (body: { name: string; email: string; password: string }) =>
    apiRequest<{ user: UserProfile }>('/auth/register', { method: 'POST', body }),
  logout: () => apiRequest<{ message: string }>('/auth/logout', { method: 'POST' }),
  requestOtp: (body: { email: string }) =>
    apiRequest<{ message: string }>('/auth/password/otp/request', { method: 'POST', body }),
  verifyOtp: (body: { email: string; code: string }) =>
    apiRequest<{ resetToken: string }>('/auth/password/otp/verify', { method: 'POST', body }),
  resetPassword: (body: { token: string; newPassword: string }) =>
    apiRequest<{ message: string }>('/auth/password/reset', { method: 'POST', body }),
};

export const contentService = {
  homeSections: () => apiRequest<HomeSection[]>('/sections/home'),
  list: (params: { type?: string; section?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params.type) {
      searchParams.set('type', params.type);
    }
    if (params.section) {
      searchParams.set('section', params.section);
    }
    if (params.search) {
      searchParams.set('search', params.search);
    }

    const query = searchParams.toString();
    return apiRequest<ContentItem[]>(`/content${query ? `?${query}` : ''}`);
  },
  byIdOrSlug: (value: string) => apiRequest<ContentItem>(`/content/${value}`),
};

export const favoritesService = {
  list: () => apiRequest<FavoriteItem[]>('/favorites'),
  add: (contentId: string) => apiRequest<{ message: string }>(`/favorites/${contentId}`, { method: 'POST' }),
  remove: (contentId: string) =>
    apiRequest<{ message: string }>(`/favorites/${contentId}`, { method: 'DELETE' }),
};

export const subscriptionsService = {
  plans: () => apiRequest<Plan[]>('/subscriptions/plans'),
  me: () => apiRequest<UserProfile['subscription']>('/subscriptions/me'),
  checkout: (payload: CheckoutPayload) =>
    apiRequest<CheckoutResponse>('/subscriptions/checkout', { method: 'POST', body: payload }),
  cancel: () => apiRequest<{ message: string }>('/subscriptions/cancel', { method: 'POST' }),
};

export const adminService = {
  listContent: () => apiRequest<AdminContent[]>('/admin/content'),
  createContent: (body: Record<string, unknown>) =>
    apiRequest<ContentItem>('/admin/content', { method: 'POST', body }),
  updateContent: (id: string, body: Record<string, unknown>) =>
    apiRequest<ContentItem>(`/admin/content/${id}`, { method: 'PATCH', body }),
  deleteContent: (id: string) =>
    apiRequest<{ message: string }>(`/admin/content/${id}`, { method: 'DELETE' }),
  listSections: () => apiRequest<AdminSection[]>('/admin/sections'),
  upsertSection: (body: Record<string, unknown>) =>
    apiRequest<AdminSection>('/admin/sections', { method: 'POST', body }),
  sendPromotion: (body: { subject: string; htmlBody: string }) =>
    apiRequest<{ campaignId: string; totalRecipients: number; sentCount: number; failedCount: number }>(
      '/admin/promotions/send',
      {
        method: 'POST',
        body,
      },
    ),
  listPromotions: () => apiRequest<PromotionHistoryItem[]>('/admin/promotions'),
};
