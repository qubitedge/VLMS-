// src/lib/payment-service.ts
import { courses } from './course-data';
import { supabase } from './supabase';

export interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  currency: 'INR';
  utrNumber: string;
  screenshotData: string; // base64 or URL
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface CourseAccess {
  userId: string;
  courseId: string;
  unlockedAt: string;
  paymentId?: string;
}

export interface PaymentConfig {
  upiId: string;
  payeeName: string;
  coursePrice: number;
  supportPhone?: string;
  supportEmail?: string;
}

const STORAGE_KEY_REQUESTS = 'vlms_payment_requests_v1';
const STORAGE_KEY_ACCESS = 'vlms_course_access_v1';
const STORAGE_KEY_CONFIG = 'vlms_payment_config_v1';
const EVENT_PAYMENT_UPDATED = 'vlms_payment_updated';

// Default configuration
const DEFAULT_CONFIG: PaymentConfig = {
  upiId: 'qubitedge@upi',
  payeeName: 'VLMS Virtual Labs',
  coursePrice: 50,
  supportPhone: '+91 9390234509',
  supportEmail: 'support@qubitedge.in',
};

// ── Configuration ────────────────────────────────────────────────────────────

export function getPaymentConfig(): PaymentConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch (e) {
    return DEFAULT_CONFIG;
  }
}

export function savePaymentConfig(config: Partial<PaymentConfig>): PaymentConfig {
  const current = getPaymentConfig();
  const updated = { ...current, ...config };
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(updated));
    dispatchUpdate();
  }
  return updated;
}

// ── Event Dispatcher ─────────────────────────────────────────────────────────

function dispatchUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_PAYMENT_UPDATED));
  }
}

export function subscribeToPaymentUpdates(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(EVENT_PAYMENT_UPDATED, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(EVENT_PAYMENT_UPDATED, handler);
    window.removeEventListener('storage', handler);
  };
}

// ── Payment Requests ─────────────────────────────────────────────────────────

export function getAllPaymentRequests(): PaymentRequest[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REQUESTS);
    if (!raw) return [];
    const list: PaymentRequest[] = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    console.error('Failed to load payment requests:', e);
    return [];
  }
}

function savePaymentRequests(requests: PaymentRequest[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(requests));
    dispatchUpdate();
  }
}

export function getPaymentRequestById(id: string): PaymentRequest | null {
  const all = getAllPaymentRequests();
  return all.find(r => r.id === id) || null;
}

export function getUserPaymentRequests(userId: string): PaymentRequest[] {
  const all = getAllPaymentRequests();
  const cleanId = (userId || '').trim().toLowerCase();
  return all.filter(r => (r.userId || '').trim().toLowerCase() === cleanId);
}

export function getPendingCount(): number {
  return getAllPaymentRequests().filter(r => r.status === 'pending').length;
}

export function submitPayment(data: {
  userId: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  courseId: string;
  courseTitle?: string;
  utrNumber: string;
  screenshotData: string;
  amount?: number;
}): PaymentRequest {
  const all = getAllPaymentRequests();
  const course = courses[data.courseId];
  const config = getPaymentConfig();

  const newRequest: PaymentRequest = {
    id: `PAY-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
    userId: data.userId.trim(),
    userName: data.userName.trim(),
    userEmail: data.userEmail?.trim(),
    userPhone: data.userPhone?.trim(),
    courseId: data.courseId,
    courseTitle: data.courseTitle || course?.title || data.courseId,
    amount: data.amount ?? config.coursePrice,
    currency: 'INR',
    utrNumber: data.utrNumber.trim(),
    screenshotData: data.screenshotData,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };

  all.unshift(newRequest);
  savePaymentRequests(all);

  // Also silently attempt to record in Supabase if table exists
  try {
    supabase.from('payment_requests').insert({
      id: newRequest.id,
      user_id: newRequest.userId,
      user_name: newRequest.userName,
      course_id: newRequest.courseId,
      course_title: newRequest.courseTitle,
      amount: newRequest.amount,
      utr_number: newRequest.utrNumber,
      status: 'pending',
      submitted_at: newRequest.submittedAt,
    }).then(({ error }) => {
      if (error) console.info('Supabase sync skipped/table not configured:', error.message);
    });
  } catch (e) {
    // Ignore Supabase network/table errors
  }

  return newRequest;
}

// ── Course Access & Unlock Verification ──────────────────────────────────────

export function getAllAccessRecords(): CourseAccess[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACCESS);
    if (!raw) return [];
    const list: CourseAccess[] = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    console.error('Failed to load course access records:', e);
    return [];
  }
}

function saveAccessRecords(records: CourseAccess[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_ACCESS, JSON.stringify(records));
    dispatchUpdate();
  }
}

export function isCourseUnlocked(courseId: string, userId?: string | null): boolean {
  if (typeof window === 'undefined') return false;
  if (!courseId) return false;

  // Check 1: Global device unlocked courses set (for guest / current device access)
  try {
    const deviceUnlockedRaw = localStorage.getItem('vlms_device_unlocked_courses');
    if (deviceUnlockedRaw) {
      const list: string[] = JSON.parse(deviceUnlockedRaw);
      if (list.includes(courseId) || list.includes('*')) return true;
    }
  } catch (e) {
    // ignore
  }

  // Check 2: Access records matching courseId
  const records = getAllAccessRecords();

  // If userId is provided, check matching records
  if (userId) {
    const cleanUser = userId.trim().toLowerCase();
    const hasAccess = records.some(
      r => r.courseId === courseId && (r.userId.trim().toLowerCase() === cleanUser || r.userId === '*')
    );
    if (hasAccess) return true;
  }

  // Check 3: Also check if there's any approved payment request in this device for this course
  const myPayments = getAllPaymentRequests();
  const approved = myPayments.some(
    p => p.courseId === courseId && p.status === 'approved' &&
      (!userId || p.userId.trim().toLowerCase() === (userId || '').trim().toLowerCase())
  );
  if (approved) return true;

  // Check 4: Check if current active user ID has course access stored
  if (userId) {
    try {
      const userStoreKey = `vlms_user_access_${userId}`;
      const userCourses: string[] = JSON.parse(localStorage.getItem(userStoreKey) || '[]');
      if (userCourses.includes(courseId)) return true;
    } catch (e) {
      // ignore
    }
  }

  return false;
}

export function grantManualAccess(userId: string, courseId: string, paymentId?: string): boolean {
  const records = getAllAccessRecords();
  const cleanUser = userId.trim();
  const exists = records.some(
    r => r.courseId === courseId && r.userId.toLowerCase() === cleanUser.toLowerCase()
  );

  if (!exists) {
    records.push({
      userId: cleanUser,
      courseId,
      unlockedAt: new Date().toISOString(),
      paymentId,
    });
    saveAccessRecords(records);
  }

  // Also add to device unlocked courses so user sees immediate feedback
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('vlms_device_unlocked_courses');
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(courseId)) {
        list.push(courseId);
        localStorage.setItem('vlms_device_unlocked_courses', JSON.stringify(list));
      }

      // Also persist to user key
      const userStoreKey = `vlms_user_access_${cleanUser}`;
      const userCourses: string[] = JSON.parse(localStorage.getItem(userStoreKey) || '[]');
      if (!userCourses.includes(courseId)) {
        userCourses.push(courseId);
        localStorage.setItem(userStoreKey, JSON.stringify(userCourses));
      }
    } catch (e) {
      // ignore
    }
  }

  dispatchUpdate();
  return true;
}

export function revokeAccess(userId: string, courseId: string): boolean {
  let records = getAllAccessRecords();
  const cleanUser = userId.trim().toLowerCase();
  records = records.filter(
    r => !(r.courseId === courseId && (r.userId.toLowerCase() === cleanUser || cleanUser === '*'))
  );
  saveAccessRecords(records);

  if (typeof window !== 'undefined') {
    try {
      // Remove from device unlocked
      const raw = localStorage.getItem('vlms_device_unlocked_courses');
      if (raw) {
        let list: string[] = JSON.parse(raw);
        list = list.filter(id => id !== courseId);
        localStorage.setItem('vlms_device_unlocked_courses', JSON.stringify(list));
      }

      const userStoreKey = `vlms_user_access_${userId}`;
      let userCourses: string[] = JSON.parse(localStorage.getItem(userStoreKey) || '[]');
      userCourses = userCourses.filter(id => id !== courseId);
      localStorage.setItem(userStoreKey, JSON.stringify(userCourses));
    } catch (e) {
      // ignore
    }
  }

  dispatchUpdate();
  return true;
}

// ── Approval / Rejection Actions ─────────────────────────────────────────────

export function approvePayment(paymentId: string, reviewedBy = 'Admin'): boolean {
  const requests = getAllPaymentRequests();
  const target = requests.find(r => r.id === paymentId);
  if (!target) return false;

  target.status = 'approved';
  target.reviewedAt = new Date().toISOString();
  target.reviewedBy = reviewedBy;
  savePaymentRequests(requests);

  // Grant course access to this user
  grantManualAccess(target.userId, target.courseId, target.id);

  // Also sync with Supabase if possible
  try {
    supabase.from('payment_requests').update({
      status: 'approved',
      reviewed_at: target.reviewedAt,
      reviewed_by: reviewedBy,
    }).eq('id', paymentId).then(() => {});
  } catch (e) {
    // ignore
  }

  return true;
}

export function rejectPayment(paymentId: string, reason: string, reviewedBy = 'Admin'): boolean {
  const requests = getAllPaymentRequests();
  const target = requests.find(r => r.id === paymentId);
  if (!target) return false;

  target.status = 'rejected';
  target.reviewedAt = new Date().toISOString();
  target.reviewedBy = reviewedBy;
  target.rejectionReason = reason;
  savePaymentRequests(requests);

  // Revoke if it was accidentally granted
  revokeAccess(target.userId, target.courseId);

  try {
    supabase.from('payment_requests').update({
      status: 'rejected',
      reviewed_at: target.reviewedAt,
      reviewed_by: reviewedBy,
      rejection_reason: reason,
    }).eq('id', paymentId).then(() => {});
  } catch (e) {
    // ignore
  }

  return true;
}

