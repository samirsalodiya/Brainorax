export type UserRole = "student" | "teacher" | "school" | "admin";
export type AssessmentStatus = "in_progress" | "completed";
export type ReferralStatus = "pending" | "paid";
export type PaymentStatus = "created" | "success" | "failed";
export type PayoutStatus = "requested" | "processing" | "paid" | "rejected";
export type PaymentKind = "assessment" | "retest" | "guide" | "combo";
export type Track = "junior" | "senior" | "graduate" | "jobseeker" | "workingprofessional" | "businessowner" | "parents";
export type FreeCodeKind = "assessment" | "combo" | "guide";

export type QuestionCategory =
  | "mindset"
  | "aptitude_logical"
  | "aptitude_numerical"
  | "interest"
  | "personality";

export interface User {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  classGrade: string;
  email?: string;
  marketingConsent?: boolean;
  marketingConsentAt?: string;
  marketingConsentVersion?: string;
  partnerSharingConsent?: boolean;
  partnerSharingConsentAt?: string;
  partnerSharingConsentVersion?: string;
  dataUseConsent?: boolean;
  dataUseConsentAt?: string;
  dataUseConsentVersion?: string;
  schoolName?: string;
  city?: string;
  role: UserRole;
  referralCode: string;
  referredByCode?: string;
  walletBalance: number;
  referralCount: number;
  pendingReferrals: number;
  deviceId?: string;
  trustedDevices?: string[];
  pin?: string;
  pinHash?: string;
  pinSalt?: string;
  loginPasswordHash?: string;
  loginPasswordSalt?: string;
  ip?: string;
  schoolId?: string;
  createdAt: string;
}

export interface Question {
  id: string;
  track: Track;
  questionText: string;
  questionTextHi: string;
  questionTextHinglish?: string;
  category: QuestionCategory;
  categoryGroup?: string;
  categoryGroupHi?: string;
  categoryGroupHinglish?: string;
  options: QuestionOption[];
}

export interface QuestionOption {
  id: string;
  text: string;
  textHi: string;
  textHinglish?: string;
  scores: Record<string, number>;
  mappedThemes?: string[];
  mappingType?: "question_context_only" | "option_reflection_only";
  reflectionPrompt?: string;
}


export interface Assessment {
  id: string;
  userId: string;
  track: Track;
  questionIds: string[];
  answers: Record<string, string>;
  scoresJson: Record<string, number>;
  status: AssessmentStatus;
  currentIndex: number;
  paymentId?: string;
  guideUnlocked: boolean;
  report?: CareerReport;
  createdAt: string;
  completedAt?: string;
}

export interface CareerReport {
  mindsetScore: number;
  aptitudeScore: number;
  interestScores: Record<string, number>;
  personalityScores: Record<string, number>;
  miScores: NamedScore[];
  learningStyle: NamedScore[];
  streamScores: NamedScore[];
  topCareers: CareerRec[];
  roadmap: string[];
  roadmapHi: string[];
  summary: string;
  summaryHi: string;
  strengths: string[];
  strengthsHi: string[];
  disclaimer: string;
  disclaimerHi: string;
  graduateProfile?: GraduateProfile;
  jobSeekerProfile?: JobSeekerProfile;
  workingProfessionalProfile?: WorkingProfessionalProfile;
  businessOwnerProfile?: BusinessOwnerProfile;
  parentsProfile?: ParentsProfile;
}

export interface ParentsProfile {
  modules: Array<{ id: string; title: string; answered: number; themes: Array<{ id: string; label: string; reflectionPrompt: string; answered: number }>; observations: Array<{ questionId: string; prompt: string; selectedResponse: string; themeId: string; themeLabel: string; reflectionPrompt: string }> }>;
  nextActions: string[];
  disclaimer: string;
}

export interface BusinessOwnerProfile {
  modules: Array<{
    id: string;
    title: string;
    answered: number;
    themes: Array<{ id: string; label: string; reflectionPrompt: string; answered: number }>;
    observations: Array<{ questionId: string; prompt: string; selectedResponse: string; themes: string[] }>;
  }>;
  nextActions: string[];
  disclaimer: string;
}

export interface WorkingProfessionalProfile {
  modules: Array<{
    id: string;
    title: string;
    answered: number;
    themes: Array<{ label: string; count: number }>;
    observations: Array<{ questionId: string; prompt: string; selectedResponse: string; themes: string[] }>;
  }>;
  priorities: Array<{ label: string; count: number }>;
  nextActions: string[];
  disclaimer: string;
}

export interface JobSeekerProfile {
  modules: Array<{
    id: string;
    title: string;
    answered: number;
    skipped: number;
    observations: Array<{ questionId: string; prompt: string; selectedResponse: string; themes: string[]; resourceIds: string[] }>;
  }>;
  priorities: Array<{ resourceId: string; label: string; evidenceCount: number }>;
  focusAreas: Array<{ id: string; title: string; description: string; action: string; evidenceCount: number }>;
  nextActions: string[];
  supportPrompt?: boolean;
  disclaimer: string;
}

export interface GraduateProfile {
  modules: Array<{
    id: string;
    title: string;
    answered: number;
    themes: Array<{ label: string; count: number }>;
  }>;
  priorities: string[];
  disclaimer: string;
}

export interface NamedScore {
  key: string;
  label: string;
  labelHi: string;
  value: number;
  band: "high" | "dominant" | "less" | "attention";
}

export interface CareerRec {
  title: string;
  titleHi: string;
  match: number;
  reason: string;
  reasonHi: string;
  cluster: string;
  subjects: string[];
  subjectsHi: string[];
  learn: string[];
  learnHi: string[];
  jobs: string[];
  jobsHi: string[];
  roadmap: string[];
  roadmapHi: string[];
}

export interface Referral {
  id: string;
  referrerUserId: string;
  referredUserId: string;
  status: ReferralStatus;
  amount: number;
  source?: "registration" | "book_purchase" | "legacy";
  createdAt: string;
  paidAt?: string;
  referredUserName?: string;
  referredUserPhoneLast4?: string;
  testCompleted?: boolean;
  bookPurchased?: boolean;
  bookPurchasedAt?: string;
}

export interface Payment {
  id: string;
  userId: string;
  assessmentId: string;
  amount: number;
  status: PaymentStatus;
  kind: PaymentKind;
  razorpayId?: string;
  upiId?: string;
  consumed: boolean;
  createdAt: string;
}

export interface Payout {
  id: string;
  userId: string;
  amount: number;
  upiId: string;
  status: PayoutStatus;
  requestAt: string;
  payBeforeAt: string;
}

export interface School {
  id: string;
  name: string;
  principalName: string;
  phone: string;
  email: string;
  password: string;
  passwordHash?: string;
  passwordSalt?: string;
  institutionType?: "school" | "college" | "university";
  enabledCategories?: string[];
  seatLimit?: number;
  status?: "active" | "paused";
  tenantSlug?: string;
  planCode?: string;
  planAmount?: number;
  paymentStatus?: "pending" | "paid" | "legacy";
  paymentReference?: string;
  paymentLinkId?: string;
  paymentLinkUrl?: string;
  paymentOrderId?: string;
  subscriptionStartedAt?: string;
  subscriptionEndsAt?: string;
    demoOnly?: boolean;
    demoExpiresAt?: string;
  createdAt: string;
}

export interface SchoolStudent {
  id: string;
  schoolId: string;
  name: string;
  classGrade: string;
  phone: string;
  userId?: string;
  topCareer?: string;
  mindsetScore?: number;
  aptitudeScore?: number;
}

export interface OtpRecord {
  phone: string;
  code: string;
  expiresAt: number;
}

export interface FraudFlag {
  id: string;
  type: "same_device" | "same_ip" | "self_referral" | "same_upi";
  userId: string;
  relatedUserId?: string;
  detail: string;
  createdAt: string;
}

export interface FreeCode {
  id: string;
  code: string;          // 6-char alphanumeric
  kind: FreeCodeKind;    // what it unlocks
  label: string;         // admin note e.g. "For Riya's friend"
  usedBy?: string;       // userId who used it
  usedAt?: string;
  createdAt: string;
  expiresAt?: string;    // optional expiry
  codeType?: "free" | "discount";
  discountPercent?: 40 | 50;
  isActive?: boolean;
}

export interface Review {
  id: string;
  name: string;
  city: string;
  role: string;
  product?: "assessment" | "pdf_guide";
  rating: number;
  comment: string;
  consentToPublish?: boolean;
  consentAt?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface Database {
  users: User[];
  questions: Question[];
  assessments: Assessment[];
  referrals: Referral[];
  payments: Payment[];
  payouts: Payout[];
  schools: School[];
  schoolStudents: SchoolStudent[];
  otps: OtpRecord[];
  fraudFlags: FraudFlag[];
  reviews: Review[];
  freeCodes: FreeCode[];
}
