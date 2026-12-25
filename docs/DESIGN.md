# DESIGN.md

# Design System — Personal Finance Management SaaS

> **Document Version:** 2.0  
> **Status:** Active  
> **Product:** Personal Finance Management System  
> **Design Direction:** Pure shadcn/ui Minimalist Finance SaaS  
> **Preset:** `npx shadcn@latest init --preset b27GcrRo --base radix --template next`  
> **Style:** `radix-rhea` (`baseColor: neutral`, `cssVariables: true`, OKLCH)  
> **Frontend:** Next.js App Router + TypeScript + Tailwind CSS v4  
> **Component Library:** shadcn/ui (Radix UI primitives)  
> **Icons:** Lucide React  
> **Charts:** Recharts

---

# 1. Design Philosophy & Single Source of Truth

ระบบใช้ **shadcn/ui Design Tokens เท่านั้น** จาก preset `b27GcrRo` (`radix-rhea` / `neutral`) ใน [src/app/globals.css](file:///Users/macbook/Developer/WEB/personal-finance-management/src/app/globals.css) และ [components.json](file:///Users/macbook/Developer/WEB/personal-finance-management/components.json)

### Core Principles

1. **Pure shadcn Tokens Only:** ห้ามสร้าง custom CSS variables นอกชุดมาตรฐานของ shadcn/ui (เช่น `--surface`, `--primary-light`, `--income`, `--expense`) เพื่อความสม่ำเสมอและอัปเกรด theme ได้ทันที
2. **Minimalism & Clarity:** พื้นหลังสะอาดตา โครงสร้างชัดเจน ใช้ `border-border` แบ่งพื้นที่แทนเงาหนัก
3. **Financial Readability:** ตัวเลขทางการเงินทั้งหมดใช้ `tabular-nums` และสื่อความหมายร่วมกับไอคอน/เครื่องหมาย (`+`/`-`) และข้อความเสมอ ไม่พึ่งสีเพียงอย่างเดียว
4. **Accessible Light & Dark Mode:** รองรับ `light`, `dark`, และ `system` ผ่าน `next-themes` โดยใช้ OKLCH tokens ของ shadcn/ui ทั้งหมด

---

# 2. shadcn/ui Design Tokens (`src/app/globals.css`)

กำหนดผ่าน `:root`, `.dark`, และ `@theme inline` ใน Tailwind CSS v4

## 2.1 Core Surface, Text & Action Tokens

| Token | Light (`:root`) | Dark (`.dark`) | Usage |
|---|---|---|---|
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | พื้นหลังหลักของหน้า |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | ข้อความหลัก |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | พื้นผิว Card / Header / Surface |
| `--card-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | ข้อความบน Card |
| `--popover` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | พื้นผิว Popover / Dropdown / Dialog |
| `--popover-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | ข้อความบน Popover |
| `--primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` | ปุ่มหลัก / Brand Primary |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` | ข้อความบน Primary |
| `--secondary` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | ปุ่มรอง / Badge / Avatar fallback |
| `--secondary-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | ข้อความบน Secondary |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | พื้นหลังรอง / Empty icon container |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` | ข้อความรอง / Metadata / Placeholder |
| `--accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Hover / Active highlight |
| `--accent-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | ข้อความบน Accent |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` | Error / Validation / Delete / Expense emphasis |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | เส้นขอบและ Divider |
| `--input` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 15%)` | เส้นขอบ Input |
| `--ring` | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` | Focus ring |

## 2.2 Sidebar Tokens

| Token | Light (`:root`) | Dark (`.dark`) | Usage |
|---|---|---|---|
| `--sidebar` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` | พื้นหลัง Sidebar |
| `--sidebar-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | ข้อความบน Sidebar |
| `--sidebar-primary` | `oklch(0.205 0 0)` | `oklch(0.488 0.243 264.376)` | Primary element ใน Sidebar |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.985 0 0)` | ข้อความบน Sidebar Primary |
| `--sidebar-accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Active/Hover item ใน Sidebar |
| `--sidebar-accent-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` | ข้อความ Active item ใน Sidebar |
| `--sidebar-border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | เส้นขอบ Sidebar |
| `--sidebar-ring` | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` | Focus ring ใน Sidebar |

## 2.3 Chart Tokens

| Token | Value | Usage |
|---|---|---|
| `--chart-1` | `oklch(0.87 0 0)` | Series 1 |
| `--chart-2` | `oklch(0.556 0 0)` | Series 2 |
| `--chart-3` | `oklch(0.439 0 0)` | Series 3 |
| `--chart-4` | `oklch(0.371 0 0)` | Series 4 |
| `--chart-5` | `oklch(0.269 0 0)` | Series 5 |

## 2.4 Financial Semantic Styling (No Custom CSS Tokens)

เพื่อความชัดเจนทางบัญชีโดยไม่เพิ่ม CSS token นอก shadcn/ui:

- **Error / Destructive / Expense:** ใช้ `text-destructive`, `border-destructive/30`, `bg-destructive/10`
- **Income (ตัวเลข/ไอคอนรายรับ):** ใช้ Tailwind utility `text-emerald-600 dark:text-emerald-400` คู่กับเครื่องหมาย `+` หรือไอคอน `ArrowDownLeft`
- **Transfer (ตัวเลข/ไอคอนโอนเงิน):** ใช้ Tailwind utility `text-blue-600 dark:text-blue-400` คู่กับไอคอน `ArrowLeftRight`
- **ห้ามใช้สีเพียงอย่างเดียว** ในการสื่อประเภทธุรกรรม ต้องมีข้อความ เครื่องหมาย หรือไอคอนประกอบเสมอ

---

# 3. Radius & Typography

## 3.1 Border Radius

อ้างอิงจาก `--radius: 0.625rem` (`10px`) ตาม preset `b27GcrRo`:

- `--radius-sm`: `calc(var(--radius) - 4px)`
- `--radius-md`: `calc(var(--radius) - 2px)`
- `--radius-lg`: `var(--radius)`
- `--radius-xl`: `calc(var(--radius) + 4px)`
- `--radius-2xl`: `calc(var(--radius) * 1.8)`
- `--radius-3xl`: `calc(var(--radius) * 2.2)`
- `--radius-4xl`: `calc(var(--radius) * 2.6)`

## 3.2 Typography

- **Primary Font Stack:** `Inter` (`--font-sans` จาก preset) ร่วมกับ `IBM Plex Sans Thai` (`--font-ibm-plex-sans-thai`) สำหรับภาษาไทย
- **Financial Numbers:** ใช้คลาส `tabular-nums` สำหรับยอดเงินและตัวเลขในตารางทั้งหมด
- **Currency Formatting:** จัดรูปแบบผ่าน `Intl.NumberFormat("th-TH", { style: "currency", currency })` ใน [src/lib/decimal.ts](file:///Users/macbook/Developer/WEB/personal-finance-management/src/lib/decimal.ts)

---

# 4. Layout, Components & Accessibility

## 4.1 Dashboard Structure

- **Sidebar (`AppSidebar`):** ความกว้าง `w-64` บน Desktop (`lg:flex`) ใช้ `bg-sidebar text-sidebar-foreground border-sidebar-border` และสลับเป็น `Sheet` (`MobileNav`) บน Mobile/Tablet
- **Header (`AppHeader`):** ความสูง `h-16` sticky top ใช้ `bg-card border-border` พร้อม `AppBreadcrumb`, `ThemeToggle`, `UserMenu`
- **Content Area:** `max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:py-8`

## 4.2 Installed shadcn/ui Components (`src/components/ui/`)

`alert`, `alert-dialog`, `avatar`, `badge`, `button`, `card`, `checkbox`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `separator`, `sheet`, `skeleton`, `sonner`, `table`, `tabs`, `textarea`, `tooltip`

## 4.3 Shared Pattern Components (`src/components/shared/`)

- `PageHeader` — หัวหน้าเพจ + คำอธิบาย + ปุ่ม Action
- `EmptyState` — สถานะไม่มีข้อมูล (`bg-card`, `bg-muted`)
- `ErrorState` — สถานะข้อผิดพลาด (`border-destructive/30`, `bg-destructive/10 text-destructive`)
- `LoadingSkeleton` — `StatCardsSkeleton`, `TableSkeleton`, `PageSkeleton`
- `ConfirmationDialog` — ยืนยันการลบ/ปิดใช้งานบน `AlertDialog`
- `FinanceIcon` — แสดงไอคอน Lucide สำหรับ Wallet และ Category

## 4.4 Accessibility (WCAG 2.2 AA)

- รองรับ keyboard navigation และ `focus-visible:ring-ring` ทุก interactive element
- ใส่ `aria-label`, `aria-current="page"`, `aria-busy`, `role="alert"` ในจุดที่เหมาะสม
- ใช้ Radix UI Dialog/AlertDialog/Select/Tabs ที่จัดการ focus trap และ ARIA attributes อัตโนมัติ
