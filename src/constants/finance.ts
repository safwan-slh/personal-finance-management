import type { CategoryType, WalletType } from "@prisma/client";

export interface WalletTypeMeta {
  value: WalletType;
  label: string;
  description: string;
  defaultIcon: string;
  defaultColor: string;
}

export const WALLET_TYPES: readonly WalletTypeMeta[] = [
  {
    value: "CASH",
    label: "เงินสด",
    description: "กระเป๋าเงินสดหรือเงินสำรองติดตัว",
    defaultIcon: "banknote",
    defaultColor: "#166534",
  },
  {
    value: "BANK",
    label: "บัญชีธนาคาร",
    description: "บัญชีออมทรัพย์หรือบัญชีกระแสรายวัน",
    defaultIcon: "landmark",
    defaultColor: "#1D4ED8",
  },
  {
    value: "E_WALLET",
    label: "อีวอลเล็ต",
    description: "TrueMoney, Rabbit LINE Pay, ShopeePay ฯลฯ",
    defaultIcon: "smartphone",
    defaultColor: "#0D9488",
  },
  {
    value: "CREDIT_CARD",
    label: "บัตรเครดิต",
    description: "วงเงินและยอดใช้จ่ายบัตรเครดิต",
    defaultIcon: "credit-card",
    defaultColor: "#7C3AED",
  },
  {
    value: "OTHER",
    label: "อื่นๆ",
    description: "บัญชีหรือกระเป๋าเงินประเภทอื่น",
    defaultIcon: "wallet",
    defaultColor: "#475569",
  },
] as const;

export const WALLET_TYPE_MAP: Record<WalletType, WalletTypeMeta> =
  WALLET_TYPES.reduce(
    (acc, item) => {
      acc[item.value] = item;
      return acc;
    },
    {} as Record<WalletType, WalletTypeMeta>
  );

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  INCOME: "รายรับ",
  EXPENSE: "รายจ่าย",
};

export interface IconOption {
  value: string;
  label: string;
}

export const WALLET_ICON_OPTIONS: readonly IconOption[] = [
  { value: "wallet", label: "กระเป๋าเงิน" },
  { value: "banknote", label: "เงินสด" },
  { value: "landmark", label: "ธนาคาร" },
  { value: "smartphone", label: "อีวอลเล็ต" },
  { value: "credit-card", label: "บัตรเครดิต" },
  { value: "piggy-bank", label: "กระปุกออมสิน" },
  { value: "coins", label: "เหรียญ" },
  { value: "briefcase", label: "ธุรกิจ" },
] as const;

export const CATEGORY_ICON_OPTIONS: readonly IconOption[] = [
  // Income & general
  { value: "briefcase", label: "เงินเดือน / งาน" },
  { value: "gift", label: "โบนัส / ของขวัญ" },
  { value: "sparkles", label: "รายได้เสริม" },
  { value: "store", label: "ธุรกิจ / ร้านค้า" },
  { value: "trending-up", label: "ลงทุน / ดอกเบี้ย" },
  { value: "plus-circle", label: "รายรับอื่นๆ" },
  { value: "coins", label: "เงินปันผล" },
  { value: "piggy-bank", label: "เงินออม" },
  // Expense
  { value: "utensils", label: "อาหารและเครื่องดื่ม" },
  { value: "coffee", label: "กาแฟ / คาเฟ่" },
  { value: "car", label: "การเดินทาง" },
  { value: "home", label: "ที่อยู่อาศัย" },
  { value: "zap", label: "ค่าน้ำ-ค่าไฟ" },
  { value: "shopping-bag", label: "ช้อปปิ้ง" },
  { value: "heart-pulse", label: "สุขภาพ" },
  { value: "graduation-cap", label: "การศึกษา" },
  { value: "film", label: "ความบันเทิง" },
  { value: "shield-check", label: "ประกัน / ภาษี" },
  { value: "credit-card", label: "ผ่อนชำระ / หนี้" },
  { value: "plane", label: "ท่องเที่ยว" },
  { value: "gamepad-2", label: "เกม / งานอดิเรก" },
  { value: "book-open", label: "หนังสือ" },
  { value: "dumbbell", label: "กีฬา / ฟิตเนส" },
  { value: "paw-print", label: "สัตว์เลี้ยง" },
  { value: "wrench", label: "ซ่อมบำรุง" },
  { value: "tag", label: "แท็กทั่วไป" },
  { value: "more-horizontal", label: "อื่นๆ" },
] as const;

export interface ColorOption {
  value: string;
  label: string;
}

export const FINANCE_COLOR_PALETTE: readonly ColorOption[] = [
  { value: "#166534", label: "เขียวเข้ม (หลัก)" },
  { value: "#16A34A", label: "เขียว" },
  { value: "#0D9488", label: "เขียวน้ำทะเล" },
  { value: "#0284C7", label: "ฟ้า" },
  { value: "#1D4ED8", label: "น้ำเงิน" },
  { value: "#4F46E5", label: "คราม" },
  { value: "#7C3AED", label: "ม่วง" },
  { value: "#DB2777", label: "ชมพู" },
  { value: "#E11D48", label: "แดงกุหลาบ" },
  { value: "#DC2626", label: "แดง" },
  { value: "#EA580C", label: "ส้ม" },
  { value: "#D97706", label: "เหลืองอำพัน" },
  { value: "#CA8A04", label: "เหลืองทอง" },
  { value: "#475569", label: "เทาเข้ม" },
] as const;
