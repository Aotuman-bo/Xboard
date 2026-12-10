import { get, post } from './http'

export interface AuthPayload {
  token: string
  auth_data: string
  is_admin: boolean
}

export interface GuestConfig {
  tos_url: string | null
  is_email_verify: 0 | 1
  is_invite_force: 0 | 1
  email_whitelist_suffix: string[] | 0
  is_captcha: 0 | 1
  captcha_type: 'recaptcha' | 'recaptcha-v3' | 'turnstile'
  recaptcha_site_key: string | null
  recaptcha_v3_site_key: string | null
  recaptcha_v3_score_threshold: number
  turnstile_site_key: string | null
  app_description: string | null
  app_url: string | null
  logo: string | null
  is_recaptcha: 0 | 1
}

export interface UserConfig {
  is_telegram: 0 | 1
  telegram_discuss_link: string | null
  stripe_pk: string | null
  withdraw_methods: string[]
  withdraw_close: 0 | 1
  currency: string
  currency_symbol: string
  commission_distribution_enable: 0 | 1
  commission_distribution_l1: number | null
  commission_distribution_l2: number | null
  commission_distribution_l3: number | null
}

export interface UserInfo {
  email: string
  transfer_enable: number
  last_login_at: number | null
  created_at: number
  banned: boolean
  remind_expire: boolean
  remind_traffic: boolean
  expired_at: number | null
  balance: number
  commission_balance: number
  plan_id: number | null
  discount: number | null
  commission_rate: number | null
  telegram_id: number | null
  uuid: string
  avatar_url: string
}

export interface SubscribeInfo {
  plan_id: number | null
  token: string
  expired_at: number | null
  u: number
  d: number
  transfer_enable: number
  email: string
  uuid: string
  device_limit: number | null
  speed_limit: number | null
  next_reset_at: number | null
  plan: Record<string, any> | null
  subscribe_url: string
  reset_day: number | null
}

export interface Plan {
  id: number
  group_id: number
  name: string
  tags: string[] | null
  content: string | null
  month_price: number | null
  quarter_price: number | null
  half_year_price: number | null
  year_price: number | null
  two_year_price: number | null
  three_year_price: number | null
  onetime_price: number | null
  reset_price: number | null
  capacity_limit: number | string | null
  transfer_enable: number
  speed_limit: number | null
  device_limit: number | null
  show: boolean
  sell: boolean
  renew: boolean
  reset_traffic_method: number | null
  sort: number
  created_at: number
  updated_at: number
}

export interface Order {
  id: number
  user_id: number
  plan_id: number
  payment_id: number | null
  period: string
  trade_no: string
  total_amount: number
  handling_amount: number | null
  balance_amount: number | null
  surplus_amount: number | null
  type: number
  status: number
  coupon_id: number | null
  commission_status: number
  commission_balance: number
  discount_amount: number | null
  paid_at: number | null
  created_at: number
  updated_at: number
  plan: Plan | null
  payment?: { id: number; name: string; payment: string; icon: string | null } | null
  surplus_orders?: any[]
}

export interface PaymentMethod {
  id: number
  name: string
  payment: string
  icon: string | null
  handling_fee_fixed: number
  handling_fee_percent: number
}

export interface Ticket {
  id: number
  level: 0 | 1 | 2
  reply_status: 0 | 1
  status: 0 | 1
  subject: string
  message: TicketMessage[] | null
  created_at: number
  updated_at: number
  user_id: number
}

export interface TicketMessage {
  id: number
  ticket_id: number
  is_me: boolean
  message: string
  created_at: number
  updated_at: number
}

export interface Notice {
  id: number
  title: string
  content: string
  show: boolean
  img_url: string | null
  tags: string[] | null
  created_at: number
  updated_at: number
}

export interface Knowledge {
  id: number
  category: string
  title: string
  body: string
  updated_at: number
}

export interface NodeItem {
  id: number
  type: string
  version: number | null
  name: string
  rate: number
  tags: string[] | null
  is_online: 0 | 1 | 2
  cache_key: string
  last_check_at: number | null
}

export interface InviteCode {
  user_id: number
  code: string
  pv: number
  status: 0 | 1
  created_at: number
  updated_at: number
}

export interface ActiveSession {
  id: number
  name: string
  last_used_at: string | null
  created_at: string
  expires_at: string | null
}

/* ---------- guest ---------- */
export const guestApi = {
  config: () => get<GuestConfig>('/guest/comm/config'),
  plans: () => get<Plan[]>('/guest/plan/fetch')
}

/* ---------- passport ---------- */
export const passportApi = {
  login: (email: string, password: string) =>
    post<AuthPayload>('/passport/auth/login', { email, password }),
  register: (data: Record<string, any>) => post<AuthPayload>('/passport/auth/register', data),
  forget: (data: { email: string; password: string; email_code: string }) =>
    post<boolean>('/passport/auth/forget', data),
  sendEmailVerify: (data: Record<string, any>) => post<boolean>('/passport/comm/sendEmailVerify', data),
  loginWithMailLink: (email: string, redirect?: string) =>
    post<boolean>('/passport/auth/loginWithMailLink', { email, redirect }),
  token2Login: (verify: string) =>
    get<{ data: AuthPayload }>('/passport/auth/token2Login', { verify }),
  pv: (invite_code?: string) => post<boolean>('/passport/comm/pv', { invite_code })
}

/* ---------- user ---------- */
export const userApi = {
  info: () => get<UserInfo>('/user/info'),
  getSubscribe: () => get<SubscribeInfo>('/user/getSubscribe'),
  getStat: () => get<number[]>('/user/getStat'),
  resetSecurity: () => get<string>('/user/resetSecurity'),
  changePassword: (old_password: string, new_password: string) =>
    post<boolean>('/user/changePassword', { old_password, new_password }),
  update: (data: { remind_expire?: 0 | 1; remind_traffic?: 0 | 1 }) => post<boolean>('/user/update', data),
  transfer: (transfer_amount: number) => post<boolean>('/user/transfer', { transfer_amount }),
  checkLogin: () => get<{ is_login: boolean; is_admin?: boolean }>('/user/checkLogin'),
  getActiveSession: () => get<ActiveSession[]>('/user/getActiveSession'),
  removeActiveSession: (session_id: number) => post<boolean>('/user/removeActiveSession', { session_id }),
  getQuickLoginUrl: (redirect?: string) => post<string>('/user/getQuickLoginUrl', { redirect }),
  commConfig: () => get<UserConfig>('/user/comm/config'),

  plans: (id?: number) => get<Plan[] | Plan>('/user/plan/fetch', id ? { id } : undefined),

  orderFetch: (status?: number) =>
    get<Order[]>('/user/order/fetch', status !== undefined ? { status } : undefined),
  orderDetail: (trade_no: string) => get<Order>('/user/order/detail', { trade_no }),
  orderSave: (data: { plan_id: number; period: string; coupon_code?: string }) =>
    post<string>('/user/order/save', data),
  orderCheckout: (trade_no: string, method: number, token?: string) =>
    post<{ type: number; data: string | boolean }>('/user/order/checkout', { trade_no, method, token }),
  orderCheck: (trade_no: string) => get<number>('/user/order/check', { trade_no }),
  paymentMethods: () => get<PaymentMethod[]>('/user/order/getPaymentMethod'),
  orderCancel: (trade_no: string) => post<boolean>('/user/order/cancel', { trade_no }),

  inviteFetch: () => get<{ codes: InviteCode[]; stat: number[] }>('/user/invite/fetch'),
  inviteSave: () => get<boolean>('/user/invite/save'),
  inviteDetails: (current = 1, page_size = 10) =>
    get<{ data: any[]; total: number }>('/user/invite/details', { current, page_size }),

  noticeFetch: (current = 1) => get<{ data: Notice[]; total: number }>('/user/notice/fetch', { current }),
  knowledgeFetch: (params: { language?: string; keyword?: string }) =>
    get<Record<string, Knowledge[]>>('/user/knowledge/fetch', params),
  knowledgeGet: (id: number) => get<Knowledge>('/user/knowledge/fetch', { id }),

  ticketFetch: () => get<Ticket[]>('/user/ticket/fetch'),
  ticketGet: (id: number) => get<Ticket>('/user/ticket/fetch', { id }),
  ticketSave: (data: { subject: string; level: number; message: string }) =>
    post<boolean>('/user/ticket/save', data),
  ticketReply: (id: number, message: string) => post<boolean>('/user/ticket/reply', { id, message }),
  ticketClose: (id: number) => post<boolean>('/user/ticket/close', { id }),
  ticketWithdraw: (withdraw_method: string, withdraw_account: string) =>
    post<boolean>('/user/ticket/withdraw', { withdraw_method, withdraw_account }),

  couponCheck: (code: string, plan_id?: number, period?: string) =>
    post<any>('/user/coupon/check', { code, plan_id, period }),

  giftCardCheck: (code: string) => post<any>('/user/gift-card/check', { code }),
  giftCardRedeem: (code: string) => post<any>('/user/gift-card/redeem', { code }),
  giftCardHistory: (page = 1, per_page = 15) =>
    get<{ data: any[]; pagination: any }>('/user/gift-card/history', { page, per_page }),

  serverFetch: () => get<{ data: NodeItem[] }>('/user/server/fetch'),
  trafficLog: () => get<{ d: number; u: number; record_at: number; server_rate: number }[]>('/user/stat/getTrafficLog'),

  telegramBotInfo: () => get<{ username: string }>('/user/telegram/getBotInfo')
}