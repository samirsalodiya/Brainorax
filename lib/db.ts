import { promises as fs } from "fs";
import path from "path";
import type {
  Assessment,
  Database,
  FraudFlag,
  FreeCode,
  Payment,
  Payout,
  Referral,
  School,
  SchoolStudent,
  User,
} from "./types";

import { ALL_QUESTIONS } from "./questions";
import os from "os";
import crypto from "crypto";
import { generateReferralCode } from "./referral";

declare global {
  // eslint-disable-next-line no-var
  var __brainorax_db: Database | undefined;
}

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS ? os.tmpdir() : path.join(process.cwd(), "data");
const DATA_PATH = path.join(DATA_DIR, "brainorax_db.json");
const BUNDLED_DB_PATH = path.join(process.cwd(), "data", "db.json");

let chain: Promise<unknown> = Promise.resolve();

function uid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "id_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36);
}

function now() {
  return new Date().toISOString();
}

function emptyDb(): Database {
  return {
    users: [],
    questions: ALL_QUESTIONS,
    assessments: [],
    referrals: [],
    payments: [],
    payouts: [],
    schools: [],
    schoolStudents: [],
    otps: [],
    fraudFlags: [],
    reviews: [],
    freeCodes: [],
  };
}

function seed(db: Database): Database {
  const codes = new Set<string>();
  const mkUser = (partial: Partial<User> & Pick<User, "name" | "phone" | "classGrade" | "role">): User => {
    const referralCode = partial.referralCode || generateReferralCode(partial.name, codes);
    codes.add(referralCode);
    return {
      id: partial.id || uid(),
      name: partial.name,
      phone: partial.phone,
      classGrade: partial.classGrade,
      email: partial.email,
      role: partial.role,
      referralCode,
      referredByCode: partial.referredByCode,
      walletBalance: partial.walletBalance ?? 0,
      referralCount: partial.referralCount ?? 0,
      pendingReferrals: partial.pendingReferrals ?? 0,
      deviceId: partial.deviceId,
      ip: partial.ip,
      schoolId: partial.schoolId,
      createdAt: partial.createdAt || now(),
    };
  };

  const admin = mkUser({
    id: "user_admin",
    name: "Brainorax Admin",
    phone: "7869278692",
    classGrade: "-",
    role: "admin",
    referralCode: "BRAINORAX",
    email: "admin@brainorax.com",
    pin: "7869",
  });

  const riya = mkUser({
    id: "user_riya",
    name: "Riya Sharma",
    phone: "9876543210",
    classGrade: "10",
    role: "student",
    referralCode: "RYSH7K",
    walletBalance: 36,
    referralCount: 4,
    pendingReferrals: 1,
    email: "riya@example.com",
    deviceId: "dev_riya",
    ip: "10.0.1.4",
  });

  const arjun = mkUser({
    id: "user_arjun",
    name: "Arjun Patel",
    phone: "9876543211",
    classGrade: "12",
    role: "student",
    referralCode: "ARJUNX",
    walletBalance: 90,
    referralCount: 10,
    pendingReferrals: 0,
    email: "arjun@example.com",
    deviceId: "dev_arjun",
    ip: "10.0.2.8",
  });

  const paidKids: User[] = [];
  for (let i = 0; i < 10; i++) {
    paidKids.push(
      mkUser({
        id: `user_ref_${i}`,
        name: `Student ${i + 1}`,
        phone: `90000000${String(i).padStart(2, "0")}`,
        classGrade: String(8 + (i % 5)),
        role: "student",
        referredByCode: i < 4 ? "RYSH7K" : "ARJUNX",
        deviceId: `dev_ref_${i}`,
        ip: `103.21.4.${10 + i}`,
      })
    );
  }

  const pending = mkUser({
    id: "user_pending",
    name: "Kabir Das",
    phone: "9000000099",
    classGrade: "10",
    role: "student",
    referredByCode: "RYSH7K",
    deviceId: "dev_pending",
  });

  const school: School = {
    id: "school_greenfield",
    name: "Greenfield Public School",
    principalName: "Meera Iyer",
    phone: "9800000001",
    email: "ursula.b@example.com",
    password: "demo123",
    createdAt: now(),
  };

  const schoolStudents: SchoolStudent[] = [
    { id: uid(), schoolId: school.id, name: "Ananya Gupta", classGrade: "10", phone: "9111100001", topCareer: "Doctor / Healthcare", mindsetScore: 82, aptitudeScore: 76 },
    { id: uid(), schoolId: school.id, name: "Vivaan Shah", classGrade: "10", phone: "9111100002", topCareer: "Software Engineer", mindsetScore: 74, aptitudeScore: 88 },
    { id: uid(), schoolId: school.id, name: "Ishaan Reddy", classGrade: "11", phone: "9111100003", topCareer: "IAS / Public Policy", mindsetScore: 90, aptitudeScore: 71 },
    { id: uid(), schoolId: school.id, name: "Sara Khan", classGrade: "11", phone: "9111100004", topCareer: "Designer / Creative", mindsetScore: 77, aptitudeScore: 69 },
    { id: uid(), schoolId: school.id, name: "Dev Mishra", classGrade: "12", phone: "9111100005", topCareer: "CA / Finance Analyst", mindsetScore: 68, aptitudeScore: 91 },
    { id: uid(), schoolId: school.id, name: "Myra Nair", classGrade: "9", phone: "9111100006", topCareer: "Data Scientist", mindsetScore: 80, aptitudeScore: 85 },
    { id: uid(), schoolId: school.id, name: "Kabir Joshi", classGrade: "8", phone: "9111100007", topCareer: "Entrepreneur", mindsetScore: 73, aptitudeScore: 64 },
    { id: uid(), schoolId: school.id, name: "Zara Ali", classGrade: "12", phone: "9111100008", topCareer: "Teacher / Educationist", mindsetScore: 86, aptitudeScore: 70 },
  ];

  const referrals: Referral[] = [];
  paidKids.forEach((u, i) => {
    const referrer = i < 4 ? riya : arjun;
    referrals.push({
      id: uid(),
      referrerUserId: referrer.id,
      referredUserId: u.id,
      status: "paid",
      amount: 9,
      createdAt: now(),
      paidAt: now(),
    });
  });
  referrals.push({
    id: uid(),
    referrerUserId: riya.id,
    referredUserId: pending.id,
    status: "pending",
    amount: 9,
    createdAt: now(),
  });

  const payments: Payment[] = paidKids.map((u) => ({
    id: uid(),
    userId: u.id,
    assessmentId: "",
    amount: 29,
    status: "success",
    kind: "assessment",
    razorpayId: `pay_demo_${u.id.slice(-6)}`,
    upiId: iUpi(u.phone),
    consumed: true,
    createdAt: now(),
  }));

  const fraudFlags: FraudFlag[] = [
    {
      id: uid(),
      type: "same_device",
      userId: paidKids[0].id,
      relatedUserId: paidKids[1].id,
      detail: "Two signups attempted from similar device fingerprint pattern (demo flag).",
      createdAt: now(),
    },
  ];

  db.users = [admin, riya, arjun, pending, ...paidKids];
  db.schools = [school];
  db.schoolStudents = schoolStudents;
  db.referrals = referrals;
  db.payments = payments;
  db.payouts = [];
  db.fraudFlags = fraudFlags;
  db.questions = ALL_QUESTIONS;
  return db;
}

function iUpi(phone: string) {
  return `${phone}@paytm`;
}

async function ensure() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {
    // Ignore read-only filesystem or if folder already exists
  }

  try {
    await fs.access(DATA_PATH);
  } catch {
    let initial: Database;
    try {
      const raw = await fs.readFile(BUNDLED_DB_PATH, "utf8");
      initial = JSON.parse(raw) as Database;
    } catch {
      initial = seed(emptyDb());
    }
    try {
      await fs.writeFile(DATA_PATH, JSON.stringify(initial, null, 2), "utf8");
    } catch {
      // In case writing fails on read-only environments, initial state is kept in memory
    }
  }
}

async function read(): Promise<Database> {
  if (globalThis.__brainorax_db) {
    return globalThis.__brainorax_db;
  }

  await ensure();

  let db: Database;
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    db = JSON.parse(raw) as Database;
  } catch {
    try {
      const raw = await fs.readFile(BUNDLED_DB_PATH, "utf8");
      db = JSON.parse(raw) as Database;
    } catch {
      db = seed(emptyDb());
    }
  }

  db.questions = ALL_QUESTIONS;
  db.reviews = db.reviews || [];
  db.payments = (db.payments || []).map((p) => ({
    ...p,
    kind: p.kind || "assessment",
    consumed: p.consumed ?? p.status === "success",
  }));
  db.assessments = (db.assessments || []).map((a) => {
    const status = (a.status as string) === "paid" ? "completed" : a.status;
    return {
      ...a,
      status,
      track: a.track || (Number(db.users.find((u) => u.id === a.userId)?.classGrade) >= 11 ? "senior" : "junior"),
      guideUnlocked: Boolean(a.guideUnlocked),
    };
  });

  globalThis.__brainorax_db = db;
  return db;
}

async function write(db: Database) {
  globalThis.__brainorax_db = db;
  const copy = { ...db, questions: [] as Database["questions"] };
  try {
    await fs.writeFile(DATA_PATH, JSON.stringify(copy, null, 2), "utf8");
  } catch {
    try {
      await fs.writeFile(path.join(os.tmpdir(), "brainorax_db.json"), JSON.stringify(copy, null, 2), "utf8");
    } catch {
      // State is already safely saved in globalThis.__brainorax_db memory
    }
  }
}

export function withDb<T>(fn: (db: Database) => Promise<T> | T): Promise<T> {
  const run = chain.then(async () => {
    const db = await read();
    const result = await fn(db);
    await write(db);
    return result;
  });
  chain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export function id() {
  return uid();
}

export function iso() {
  return now();
}

export type { Assessment, User, Referral, Payment, Payout, School, SchoolStudent, FraudFlag };
