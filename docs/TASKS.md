# TASKS.md

# Personal Finance Management SaaS — Development Tasks

**Version:** 1.0  
**Status:** Draft  
**Last Updated:** 2026-12-25  
**Project Type:** SaaS — Personal Finance Management  
**Frontend:** Next.js App Router + TypeScript + Tailwind CSS  
**UI:** shadcn/ui + Lucide React  
**Backend:** Next.js Route Handlers  
**Database:** PostgreSQL + Prisma ORM  
**Authentication:** Better Auth 
**Validation:** Zod  
**Testing:** Vitest + Playwright  
**Deployment:** Vercel

---

# 1. Project Overview

เอกสารนี้ใช้กำหนดลำดับงานสำหรับพัฒนาระบบ Personal Finance Management SaaS ตั้งแต่เริ่มต้นโปรเจกต์จนถึง Production

วัตถุประสงค์:
- แบ่งงานพัฒนาออกเป็น Phase ที่ชัดเจน
- ลดความซับซ้อนในการพัฒนา
- กำหนด Dependencies ระหว่างงาน
- กำหนด Acceptance Criteria สำหรับแต่ละ Task
- ใช้ติดตามความคืบหน้าของโครงการ
- ช่วยให้ AI Coding Agent ทำงานได้อย่างเป็นระบบ
- ป้องกันการพัฒนา Feature ที่ยังไม่พร้อมหรือไม่เกี่ยวข้องกับ MVP

## 1.1 Task Status

ใช้สถานะต่อไปนี้ในการติดตามงาน

| Status | Meaning |
|---|---|
| [ ] TODO | ยังไม่เริ่ม |
| [x] DONE | เสร็จสมบูรณ์และผ่านเกณฑ์ตรวจรับ |
| [~] IN PROGRESS | กำลังดำเนินการ |
| [-] BLOCKED | ติดปัญหาหรือรอ Dependency |

**Important:** ห้ามเปลี่ยน Task เป็น DONE จนกว่าจะผ่าน Acceptance Criteria และการทดสอบที่เกี่ยวข้อง

## 1.2 Priority

| Priority | Meaning |
|---|---|
| P0 — Critical | จำเป็นต่อการทำงานของระบบ |
| P1 — High | สำคัญต่อ MVP |
| P2 — Medium | เพิ่มความสมบูรณ์ของระบบ |
| P3 — Low | ปรับปรุงเพิ่มเติมในอนาคต |

---

# 2. Development Roadmap

แบ่งการพัฒนาออกเป็น 10 Phases

| Phase | Name | Priority | Estimated Duration |
|---|---|---|---|
| 0 | Project Setup | P0 | 1–2 Days |
| 1 | Database & Architecture | P0 | 2–3 Days |
| 2 | Authentication & User | P0 | 2–3 Days |
| 3 | Core UI & Layout | P0 | 2–3 Days |
| 4 | Wallets & Categories | P0 | 3–4 Days |
| 5 | Transactions & Transfers | P0 | 4–6 Days |
| 6 | Dashboard | P1 | 2–3 Days |
| 7 | Budgets & Savings Goals | P1 | 3–4 Days |
| 8 | Analytics & Reports | P2 | 2–4 Days |
| 9 | Recurring, Bills & Notifications | P2 | 3–5 Days |
| 10 | SaaS, Admin & Production | P1 | 5–7 Days |

ระยะเวลาเป็นเพียงประมาณการสำหรับการวางแผน ไม่ใช่กำหนดส่งที่ตายตัว

---

# 3. Phase 0 — Project Setup

**Goal:** เตรียม Development Environment และโครงสร้างโปรเจกต์

**Priority:** P0

**Dependencies:** None

## 3.1 Initialize Project

- [x] TASK-001 สร้าง Next.js Project
  - ใช้ Next.js App Router
  - ใช้ TypeScript
  - ใช้ Tailwind CSS
  - ใช้ ESLint
  - ใช้ `src/` directory
  - ใช้ `@/*` import alias

- [x] TASK-002 ติดตั้ง UI Dependencies
  - shadcn/ui
  - Lucide React
  - Recharts
  - React Hook Form
  - Zod
  - date-fns

- [x] TASK-003 ติดตั้ง Backend Dependencies
  - Prisma ORM
  - Better Auth
  - PostgreSQL Driver
  - Decimal Library หากจำเป็น

- [x] TASK-004 ติดตั้ง Development Tools
  - Prettier
  - ESLint
  - TypeScript
  - Vitest
  - Testing Library
  - Playwright

## 3.2 Environment Configuration

- [x] TASK-005 สร้าง `.env.example`
- [x] TASK-006 ตั้งค่า Database Environment
- [x] TASK-007 ตั้งค่า Auth Environment
- [x] TASK-008 ตั้งค่า Application Environment
- [x] TASK-009 ตั้งค่า Environment Validation

ตัวอย่าง:

```env
DATABASE_URL=

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

NEXT_PUBLIC_APP_URL=http://localhost:3000

RESEND_API_KEY=
```

ข้อกำหนด:
- ห้าม Commit `.env`
- ห้ามเปิดเผย Secret ใน Client
- ต้องมี `.env.example`
- ตรวจสอบ Environment Variables ก่อนเริ่ม Server

## 3.3 Project Structure

- [x] TASK-010 สร้างโครงสร้าง Folder
- [x] TASK-011 ตั้งค่า Global CSS
- [x] TASK-012 ตั้งค่า Font
- [x] TASK-013 ตั้งค่า Tailwind Theme
- [x] TASK-014 ตั้งค่า Path Alias
- [x] TASK-015 สร้าง Root Layout
- [x] TASK-016 สร้าง Not Found Page
- [x] TASK-017 สร้าง Global Error Page
- [x] TASK-018 สร้าง Loading UI

### Suggested Structure

```text
src/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   ├── admin/
│   ├── api/
│   ├── error.tsx
│   ├── global-error.tsx
│   ├── loading.tsx
│   ├── not-found.tsx
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   ├── budgets/
│   └── shared/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   ├── categories/
│   ├── budgets/
│   └── savings/
│
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── utils.ts
│   └── validations/
│
├── server/
│   ├── services/
│   ├── repositories/
│   └── middleware/
│
├── hooks/
├── types/
└── constants/

prisma/
├── schema.prisma
└── migrations/

tests/
├── unit/
├── integration/
└── e2e/
```

### Acceptance Criteria

- [x] Project รันด้วย `npm run dev` ได้
- [x] TypeScript ไม่มี Error
- [x] ESLint ผ่าน
- [x] Tailwind CSS ทำงาน
- [x] shadcn/ui ทำงาน
- [x] Environment Validation ทำงาน
- [x] Git Repository พร้อมใช้งาน

---

# 4. Phase 1 — Database & Architecture

**Goal:** สร้าง Database Schema และ Backend Architecture

**Priority:** P0

**Dependencies:** Phase 0

## 4.1 Database Design

- [ ] TASK-019 ออกแบบ Prisma Schema
- [ ] TASK-020 สร้าง User Model
- [ ] TASK-021 สร้าง Auth Models
- [ ] TASK-022 สร้าง Wallet Model
- [ ] TASK-023 สร้าง Category Model
- [ ] TASK-024 สร้าง Transaction Model
- [ ] TASK-025 สร้าง Transfer Model หรือโครงสร้าง Transfer ที่เลือกใช้
- [ ] TASK-026 สร้าง Transaction Attachment Model
- [ ] TASK-027 สร้าง Budget Model
- [ ] TASK-028 สร้าง Budget Category Model
- [ ] TASK-029 สร้าง Savings Goal Model
- [ ] TASK-030 สร้าง Savings Contribution Model
- [ ] TASK-031 สร้าง Recurring Transaction Model
- [ ] TASK-032 สร้าง Bill Model
- [ ] TASK-033 สร้าง Notification Model
- [ ] TASK-034 สร้าง Plan Model
- [ ] TASK-035 สร้าง Subscription Model
- [ ] TASK-036 สร้าง Payment Model
- [ ] TASK-037 สร้าง User Preferences Model
- [ ] TASK-038 สร้าง Audit Log Model
- [ ] TASK-039 สร้าง App Settings Model

## 4.2 Database Configuration

- [ ] TASK-040 เชื่อมต่อ PostgreSQL
- [ ] TASK-041 ตั้งค่า Prisma Client
- [ ] TASK-042 สร้าง Initial Migration
- [ ] TASK-043 ตรวจสอบ Foreign Keys
- [ ] TASK-044 ตรวจสอบ Unique Constraints
- [ ] TASK-045 เพิ่ม Indexes ที่จำเป็น
- [ ] TASK-046 ตั้งค่า Decimal สำหรับข้อมูลการเงิน
- [ ] TASK-047 สร้าง Seed Script
- [ ] TASK-048 สร้าง Development Seed Data

## 4.3 Backend Foundation

- [ ] TASK-049 สร้าง API Response Helper
- [ ] TASK-050 สร้าง API Error Handler
- [ ] TASK-051 สร้าง Zod Validation Utilities
- [ ] TASK-052 สร้าง Authentication Guard
- [ ] TASK-053 สร้าง Role Authorization Guard
- [ ] TASK-054 สร้าง Ownership Validation
- [ ] TASK-055 สร้าง Database Transaction Utility
- [ ] TASK-056 สร้าง Decimal Utility
- [ ] TASK-057 สร้าง Pagination Utility
- [ ] TASK-058 สร้าง Centralized Logging

### Important Database Rules

- [ ] ใช้ Decimal สำหรับจำนวนเงิน
- [ ] กำหนด Relation และ Referential Actions ให้ชัดเจน
- [ ] User Data ต้องแยกตามเจ้าของข้อมูล
- [ ] Transfer ต้องมีโครงสร้างที่ป้องกันการนับเป็น Income/Expense
- [ ] Recurring Transaction ต้องป้องกันการสร้างซ้ำ
- [ ] Payment ต้องเก็บ External Transaction Reference
- [ ] Audit Log ต้องเก็บข้อมูลผู้ดำเนินการ
- [ ] ห้าม Hard Delete ข้อมูลการเงินที่ต้องเก็บเป็นประวัติ

### Acceptance Criteria

- [ ] Prisma Migration ทำงานสำเร็จ
- [ ] Database สร้าง Tables ได้ครบ
- [ ] Foreign Keys ทำงานถูกต้อง
- [ ] Decimal รองรับจำนวนเงินและทศนิยม
- [ ] Seed Data ทำงาน
- [ ] Prisma Client เชื่อมต่อ Database ได้
- [ ] มีการทดสอบความสัมพันธ์ของข้อมูล
- [ ] ไม่มีการเข้าถึงข้อมูลข้าม User

---

# 5. Phase 2 — Authentication & User Management

**Goal:** สร้างระบบสมัครสมาชิก เข้าสู่ระบบ และจัดการบัญชี

**Priority:** P0

**Dependencies:** Phase 1

## 5.1 Authentication

- [ ] TASK-059 ตั้งค่า Better Auth
- [ ] TASK-060 กำหนด Authentication Provider
- [ ] TASK-061 สร้าง Sign Up Flow
- [ ] TASK-062 สร้าง Sign In Flow
- [ ] TASK-063 สร้าง Sign Out Flow
- [ ] TASK-064 สร้าง Session Management
- [ ] TASK-065 สร้าง Password Hashing หากใช้ Credentials
- [ ] TASK-066 สร้าง Forgot Password Flow
- [ ] TASK-067 สร้าง Reset Password Flow
- [ ] TASK-068 สร้าง Email Verification หาก Product Policy กำหนด

## 5.2 User Profile

- [ ] TASK-069 สร้าง GET `/api/v1/users/me`
- [ ] TASK-070 สร้าง PATCH `/api/v1/users/me`
- [ ] TASK-071 สร้าง GET `/api/v1/users/me/preferences`
- [ ] TASK-072 สร้าง PATCH `/api/v1/users/me/preferences`
- [ ] TASK-073 สร้าง Account Settings UI
- [ ] TASK-074 สร้าง Profile Settings UI
- [ ] TASK-075 สร้าง Change Password UI
- [ ] TASK-076 สร้าง Account Deletion Flow

## 5.3 Authorization

- [ ] TASK-077 สร้าง Guest Route Protection
- [ ] TASK-078 สร้าง User Route Protection
- [ ] TASK-079 สร้าง Admin Route Protection
- [ ] TASK-080 ตรวจสอบ Resource Ownership
- [ ] TASK-081 ป้องกัน Privilege Escalation
- [ ] TASK-082 ป้องกัน IDOR

### Acceptance Criteria

- [ ] User สมัครสมาชิกได้
- [ ] User เข้าสู่ระบบได้
- [ ] User ออกจากระบบได้
- [ ] Session ทำงานถูกต้อง
- [ ] Password ถูก Hash ก่อนบันทึก
- [ ] Guest ไม่สามารถเข้าหน้า Private ได้
- [ ] User เข้าถึงข้อมูลของตนเองเท่านั้น
- [ ] User ไม่สามารถเปลี่ยน Role ตัวเอง
- [ ] Admin Route มีการตรวจสอบสิทธิ์ฝั่ง Server

---

# 6. Phase 3 — Core UI & Layout

**Goal:** สร้างโครงสร้าง UI หลักให้ตรงกับ DESIGN.md

**Priority:** P0

**Dependencies:** Phase 0

## 6.1 Design System

- [ ] TASK-083 ตั้งค่า Color Tokens
- [ ] TASK-084 ตั้งค่า Typography
- [ ] TASK-085 ตั้งค่า Spacing
- [ ] TASK-086 ตั้งค่า Border Radius
- [ ] TASK-087 ตั้งค่า Shadow
- [ ] TASK-088 ตั้งค่า Responsive Breakpoints
- [ ] TASK-089 ตั้งค่า Dark Mode (หากรวมใน MVP)

## 6.2 Shared Components

- [ ] TASK-090 สร้าง Button
- [ ] TASK-091 สร้าง Input
- [ ] TASK-092 สร้าง Select
- [ ] TASK-093 สร้าง Textarea
- [ ] TASK-094 สร้าง Dialog
- [ ] TASK-095 สร้าง Dropdown Menu
- [ ] TASK-096 สร้าง Badge
- [ ] TASK-097 สร้าง Card
- [ ] TASK-098 สร้าง Table
- [ ] TASK-099 สร้าง Tabs
- [ ] TASK-100 สร้าง Toast
- [ ] TASK-101 สร้าง Confirmation Dialog
- [ ] TASK-102 สร้าง Empty State
- [ ] TASK-103 สร้าง Loading Skeleton
- [ ] TASK-104 สร้าง Error State

## 6.3 Application Layout

- [ ] TASK-105 สร้าง Sidebar
- [ ] TASK-106 สร้าง Header
- [ ] TASK-107 สร้าง User Menu
- [ ] TASK-108 สร้าง Mobile Navigation
- [ ] TASK-109 สร้าง Breadcrumb
- [ ] TASK-110 สร้าง Main Content Layout
- [ ] TASK-111 สร้าง Dashboard Layout
- [ ] TASK-112 สร้าง Auth Layout

## 6.4 Main Pages

- [ ] TASK-113 สร้าง Landing Page
- [ ] TASK-114 สร้าง Sign In Page
- [ ] TASK-115 สร้าง Sign Up Page
- [ ] TASK-116 สร้าง Forgot Password Page
- [ ] TASK-117 สร้าง Dashboard Page
- [ ] TASK-118 สร้าง Transactions Page
- [ ] TASK-119 สร้าง Wallets Page
- [ ] TASK-120 สร้าง Categories Page
- [ ] TASK-121 สร้าง Budgets Page
- [ ] TASK-122 สร้าง Savings Goals Page
- [ ] TASK-123 สร้าง Analytics Page
- [ ] TASK-124 สร้าง Settings Page

### Acceptance Criteria

- [ ] UI ตรงกับ Design Tokens
- [ ] Layout รองรับ Desktop
- [ ] Layout รองรับ Tablet
- [ ] Layout รองรับ Mobile
- [ ] Navigation ทำงานถูกต้อง
- [ ] Shared Components สามารถนำกลับมาใช้ได้
- [ ] มี Loading, Empty และ Error States
- [ ] ไม่มี Horizontal Overflow ที่ไม่ตั้งใจ
- [ ] Keyboard Navigation ใช้งานได้

---

# 7. Phase 4 — Wallets & Categories

**Goal:** สร้างระบบ Wallet และ Category

**Priority:** P0

**Dependencies:** Phase 1, Phase 2, Phase 3

## 7.1 Wallet API

- [ ] TASK-125 สร้าง GET `/api/v1/wallets`
- [ ] TASK-126 สร้าง GET `/api/v1/wallets/{id}`
- [ ] TASK-127 สร้าง POST `/api/v1/wallets`
- [ ] TASK-128 สร้าง PATCH `/api/v1/wallets/{id}`
- [ ] TASK-129 สร้าง DELETE `/api/v1/wallets/{id}`
- [ ] TASK-130 สร้าง GET `/api/v1/wallets/{id}/balance`
- [ ] TASK-131 สร้าง GET `/api/v1/wallets/{id}/transactions`

## 7.2 Wallet UI

- [ ] TASK-132 สร้าง Wallet Overview
- [ ] TASK-133 สร้าง Wallet Card
- [ ] TASK-134 สร้าง Add Wallet Dialog
- [ ] TASK-135 สร้าง Edit Wallet Dialog
- [ ] TASK-136 สร้าง Wallet Details Page
- [ ] TASK-137 สร้าง Wallet Balance Display
- [ ] TASK-138 สร้าง Wallet Archive / Delete Confirmation

## 7.3 Category API

- [ ] TASK-139 สร้าง GET `/api/v1/categories`
- [ ] TASK-140 สร้าง GET `/api/v1/categories/{id}`
- [ ] TASK-141 สร้าง POST `/api/v1/categories`
- [ ] TASK-142 สร้าง PATCH `/api/v1/categories/{id}`
- [ ] TASK-143 สร้าง DELETE `/api/v1/categories/{id}`

## 7.4 Category UI

- [ ] TASK-144 สร้าง Category List
- [ ] TASK-145 สร้าง Add Category Dialog
- [ ] TASK-146 สร้าง Edit Category Dialog
- [ ] TASK-147 สร้าง Category Icon Picker
- [ ] TASK-148 สร้าง Category Color Picker
- [ ] TASK-149 แยก Income และ Expense Categories

### Acceptance Criteria

- [ ] User สร้าง Wallet ได้
- [ ] User แก้ไข Wallet ได้
- [ ] User ปิดใช้งาน Wallet ได้
- [ ] Wallet แสดงยอดคงเหลือถูกต้อง
- [ ] User สร้าง Category ได้
- [ ] User แก้ไข Category ได้
- [ ] Category มีประเภทถูกต้อง
- [ ] ไม่สามารถเข้าถึง Wallet หรือ Category ของ User คนอื่น
- [ ] Category ที่ถูกใช้งานแล้วไม่ทำให้ประวัติธุรกรรมเสียหาย

---

# 8. Phase 5 — Transactions & Transfers

**Goal:** พัฒนาระบบบันทึกรายรับ รายจ่าย และโอนเงิน ซึ่งเป็น Core Feature หลัก

**Priority:** P0

**Dependencies:** Phase 2, Phase 4

## 8.1 Transaction API

- [ ] TASK-150 สร้าง GET `/api/v1/transactions`
- [ ] TASK-151 สร้าง GET `/api/v1/transactions/{id}`
- [ ] TASK-152 สร้าง POST `/api/v1/transactions`
- [ ] TASK-153 สร้าง PATCH `/api/v1/transactions/{id}`
- [ ] TASK-154 สร้าง DELETE `/api/v1/transactions/{id}`
- [ ] TASK-155 สร้าง Transaction Validation Schema
- [ ] TASK-156 สร้าง Transaction Service
- [ ] TASK-157 สร้าง Transaction Filtering
- [ ] TASK-158 สร้าง Transaction Pagination
- [ ] TASK-159 สร้าง Transaction Sorting
- [ ] TASK-160 สร้าง Transaction Search
- [ ] TASK-161 สร้าง Balance Calculation
- [ ] TASK-162 สร้าง Transaction Idempotency สำหรับการสร้างรายการ

## 8.2 Transaction UI

- [ ] TASK-163 สร้าง Transaction List
- [ ] TASK-164 สร้าง Transaction Table
- [ ] TASK-165 สร้าง Transaction Card สำหรับ Mobile
- [ ] TASK-166 สร้าง Add Transaction Dialog
- [ ] TASK-167 สร้าง Edit Transaction Dialog
- [ ] TASK-168 สร้าง Delete Transaction Confirmation
- [ ] TASK-169 สร้าง Income Form
- [ ] TASK-170 สร้าง Expense Form
- [ ] TASK-171 สร้าง Transaction Type Selector
- [ ] TASK-172 สร้าง Amount Input
- [ ] TASK-173 สร้าง Wallet Selector
- [ ] TASK-174 สร้าง Category Selector
- [ ] TASK-175 สร้าง Date Picker
- [ ] TASK-176 สร้าง Transaction Filters
- [ ] TASK-177 สร้าง Transaction Search UI

## 8.3 Transfer API

- [ ] TASK-178 สร้าง GET `/api/v1/transfers`
- [ ] TASK-179 สร้าง GET `/api/v1/transfers/{id}`
- [ ] TASK-180 สร้าง POST `/api/v1/transfers`
- [ ] TASK-181 สร้าง DELETE `/api/v1/transfers/{id}`
- [ ] TASK-182 สร้าง Transfer Validation Schema
- [ ] TASK-183 สร้าง Transfer Service
- [ ] TASK-184 ใช้ Prisma Transaction สำหรับการโอน
- [ ] TASK-185 สร้าง Idempotency Handling
- [ ] TASK-186 ตรวจสอบ Source และ Destination Wallet
- [ ] TASK-187 ตรวจสอบ Currency Compatibility

## 8.4 Transfer UI

- [ ] TASK-188 สร้าง Transfer Form
- [ ] TASK-189 สร้าง Source Wallet Selector
- [ ] TASK-190 สร้าง Destination Wallet Selector
- [ ] TASK-191 สร้าง Transfer Summary
- [ ] TASK-192 สร้าง Transfer History
- [ ] TASK-193 สร้าง Transfer Confirmation

## 8.5 Transaction Attachments

- [ ] TASK-194 สร้าง Attachment Upload API
- [ ] TASK-195 สร้าง Attachment List API
- [ ] TASK-196 สร้าง Attachment Delete API
- [ ] TASK-197 ตั้งค่า S3-compatible Storage
- [ ] TASK-198 สร้าง Attachment Upload UI
- [ ] TASK-199 สร้าง Attachment Preview UI

### Acceptance Criteria

- [ ] สร้าง Income ได้
- [ ] สร้าง Expense ได้
- [ ] แก้ไข Transaction ได้
- [ ] ลบ Transaction ได้ตามนโยบาย
- [ ] Filter ตามวันที่ได้
- [ ] Filter ตาม Wallet ได้
- [ ] Filter ตาม Category ได้
- [ ] Search Transaction ได้
- [ ] Pagination ทำงาน
- [ ] Balance คำนวณถูกต้อง
- [ ] Transfer ทำงานแบบ Atomic
- [ ] Transfer ไม่ถูกนับเป็น Income หรือ Expense
- [ ] Transfer ไม่สามารถโอนเข้า Wallet ของ User คนอื่น
- [ ] Request ซ้ำไม่สร้างรายการทางการเงินซ้ำ
- [ ] Attachment เข้าถึงได้เฉพาะเจ้าของรายการ

**Critical Test Cases**

```text
Initial Wallet Balance = 10,000

Create Income = 5,000
Expected Balance = 15,000

Create Expense = 2,000
Expected Balance = 13,000

Transfer Out = 3,000
Expected Source Balance = 10,000

Transfer In = 3,000
Expected Destination Balance increases by 3,000

Delete Expense = 2,000
Expected Source Balance = 12,000
```

---

# 9. Phase 6 — Dashboard

**Goal:** แสดงภาพรวมทางการเงินของผู้ใช้

**Priority:** P1

**Dependencies:** Phase 5

## 9.1 Dashboard API

- [ ] TASK-200 สร้าง GET `/api/v1/dashboard/summary`
- [ ] TASK-201 สร้าง GET `/api/v1/dashboard/cash-flow`
- [ ] TASK-202 สร้าง GET `/api/v1/dashboard/recent-transactions`
- [ ] TASK-203 สร้าง GET `/api/v1/dashboard/expense-breakdown`
- [ ] TASK-204 สร้าง GET `/api/v1/dashboard/budget-overview`
- [ ] TASK-205 สร้าง GET `/api/v1/dashboard/savings-overview`

## 9.2 Dashboard UI

- [ ] TASK-206 สร้าง Total Balance Card
- [ ] TASK-207 สร้าง Income Summary Card
- [ ] TASK-208 สร้าง Expense Summary Card
- [ ] TASK-209 สร้าง Net Cash Flow Card
- [ ] TASK-210 สร้าง Income vs Expense Chart
- [ ] TASK-211 สร้าง Expense Category Chart
- [ ] TASK-212 สร้าง Recent Transactions
- [ ] TASK-213 สร้าง Wallet Overview
- [ ] TASK-214 สร้าง Budget Overview Widget
- [ ] TASK-215 สร้าง Savings Overview Widget
- [ ] TASK-216 สร้าง Date Range Filter

### Acceptance Criteria

- [ ] Dashboard แสดงยอดเงินถูกต้อง
- [ ] รายรับและรายจ่ายแยกกันชัดเจน
- [ ] Transfer ไม่กระทบยอดรายรับ/รายจ่าย
- [ ] Chart แสดงข้อมูลถูกต้อง
- [ ] Recent Transactions เรียงตามวันที่
- [ ] Date Filter ทำงาน
- [ ] Dashboard ไม่แสดงข้อมูลของ User คนอื่น
- [ ] Dashboard รองรับ Responsive

---

# 10. Phase 7 — Budgets & Savings Goals

**Goal:** เพิ่มระบบวางแผนงบประมาณและเป้าหมายการออม

**Priority:** P1

**Dependencies:** Phase 5

## 10.1 Budgets API

- [ ] TASK-217 สร้าง GET `/api/v1/budgets`
- [ ] TASK-218 สร้าง GET `/api/v1/budgets/{id}`
- [ ] TASK-219 สร้าง POST `/api/v1/budgets`
- [ ] TASK-220 สร้าง PATCH `/api/v1/budgets/{id}`
- [ ] TASK-221 สร้าง DELETE `/api/v1/budgets/{id}`
- [ ] TASK-222 สร้าง GET `/api/v1/budgets/{id}/summary`
- [ ] TASK-223 สร้าง Budget Calculation Service
- [ ] TASK-224 สร้าง Budget Alert Logic

## 10.2 Budgets UI

- [ ] TASK-225 สร้าง Budget Overview
- [ ] TASK-226 สร้าง Budget Card
- [ ] TASK-227 สร้าง Budget Progress Bar
- [ ] TASK-228 สร้าง Add Budget Form
- [ ] TASK-229 สร้าง Edit Budget Form
- [ ] TASK-230 สร้าง Budget Category Selector
- [ ] TASK-231 สร้าง Budget Details Page
- [ ] TASK-232 สร้าง Budget Alert Display

## 10.3 Savings Goals API

- [ ] TASK-233 สร้าง GET `/api/v1/savings-goals`
- [ ] TASK-234 สร้าง GET `/api/v1/savings-goals/{id}`
- [ ] TASK-235 สร้าง POST `/api/v1/savings-goals`
- [ ] TASK-236 สร้าง PATCH `/api/v1/savings-goals/{id}`
- [ ] TASK-237 สร้าง DELETE `/api/v1/savings-goals/{id}`
- [ ] TASK-238 สร้าง GET `/api/v1/savings-goals/{id}/contributions`
- [ ] TASK-239 สร้าง POST `/api/v1/savings-goals/{id}/contributions`
- [ ] TASK-240 สร้าง DELETE `/api/v1/savings-goals/{id}/contributions/{contributionId}`
- [ ] TASK-241 สร้าง Savings Contribution Service
- [ ] TASK-242 สร้าง Savings Progress Calculation

## 10.4 Savings UI

- [ ] TASK-243 สร้าง Savings Goals Overview
- [ ] TASK-244 สร้าง Savings Goal Card
- [ ] TASK-245 สร้าง Add Savings Goal Form
- [ ] TASK-246 สร้าง Edit Savings Goal Form
- [ ] TASK-247 สร้าง Add Contribution Dialog
- [ ] TASK-248 สร้าง Contribution History
- [ ] TASK-249 สร้าง Savings Progress Bar
- [ ] TASK-250 สร้าง Goal Details Page

### Acceptance Criteria

- [ ] User สร้าง Budget ได้
- [ ] User แก้ไขและลบ Budget ได้
- [ ] Budget คำนวณ Expense ถูกต้อง
- [ ] Budget ไม่รวม Transfer
- [ ] Budget Alert ทำงานตาม Threshold
- [ ] User สร้าง Savings Goal ได้
- [ ] User เพิ่ม Contribution ได้
- [ ] Contribution History ถูกต้อง
- [ ] Savings Contribution ไม่ถูกนับเป็น Expense โดยอัตโนมัติ
- [ ] การย้อน Contribution ปรับยอดที่เกี่ยวข้องถูกต้อง

---

# 11. Phase 8 — Analytics & Reports

**Goal:** วิเคราะห์ข้อมูลการเงินและสร้างรายงาน

**Priority:** P2

**Dependencies:** Phase 5, Phase 6

## 11.1 Analytics API

- [ ] TASK-251 สร้าง GET `/api/v1/analytics/overview`
- [ ] TASK-252 สร้าง GET `/api/v1/analytics/income-expense`
- [ ] TASK-253 สร้าง GET `/api/v1/analytics/expenses-by-category`
- [ ] TASK-254 สร้าง GET `/api/v1/analytics/income-by-category`
- [ ] TASK-255 สร้าง GET `/api/v1/analytics/cash-flow`
- [ ] TASK-256 สร้าง GET `/api/v1/analytics/trends`

## 11.2 Analytics UI

- [ ] TASK-257 สร้าง Analytics Overview
- [ ] TASK-258 สร้าง Monthly Income Chart
- [ ] TASK-259 สร้าง Monthly Expense Chart
- [ ] TASK-260 สร้าง Category Breakdown Chart
- [ ] TASK-261 สร้าง Cash Flow Chart
- [ ] TASK-262 สร้าง Trend Comparison
- [ ] TASK-263 สร้าง Period Selector
- [ ] TASK-264 สร้าง Category Filter

## 11.3 Reports

- [ ] TASK-265 ออกแบบ Report Data Structure
- [ ] TASK-266 สร้าง CSV Export
- [ ] TASK-267 สร้าง Excel Export (ถ้ารวมใน MVP)
- [ ] TASK-268 สร้าง PDF Export (ถ้ารวมใน MVP)
- [ ] TASK-269 สร้าง Report Download UI

### Acceptance Criteria

- [ ] Analytics คำนวณจากข้อมูลจริง
- [ ] Chart แสดงข้อมูลถูกต้อง
- [ ] เปรียบเทียบช่วงเวลาได้
- [ ] Filter ตาม Category ได้
- [ ] Transfer ไม่ถูกนับเป็น Income หรือ Expense
- [ ] รองรับ Timezone
- [ ] Export ตรงกับข้อมูลที่แสดงบนหน้าจอ
- [ ] User Export ได้เฉพาะข้อมูลของตนเอง

---

# 12. Phase 9 — Recurring Transactions, Bills & Notifications

**Goal:** สร้างระบบอัตโนมัติและแจ้งเตือน

**Priority:** P2

**Dependencies:** Phase 5, Phase 7

## 12.1 Recurring Transactions

- [ ] TASK-270 สร้าง GET `/api/v1/recurring-transactions`
- [ ] TASK-271 สร้าง GET `/api/v1/recurring-transactions/{id}`
- [ ] TASK-272 สร้าง POST `/api/v1/recurring-transactions`
- [ ] TASK-273 สร้าง PATCH `/api/v1/recurring-transactions/{id}`
- [ ] TASK-274 สร้าง DELETE `/api/v1/recurring-transactions/{id}`
- [ ] TASK-275 สร้าง Recurring Transaction Service
- [ ] TASK-276 ตั้งค่า Inngest Background Jobs
- [ ] TASK-277 สร้าง Recurring Scheduler
- [ ] TASK-278 สร้าง Duplicate Prevention
- [ ] TASK-279 สร้าง Recurring History
- [ ] TASK-280 สร้าง Recurring UI

## 12.2 Bills

- [ ] TASK-281 สร้าง GET `/api/v1/bills`
- [ ] TASK-282 สร้าง GET `/api/v1/bills/{id}`
- [ ] TASK-283 สร้าง POST `/api/v1/bills`
- [ ] TASK-284 สร้าง PATCH `/api/v1/bills/{id}`
- [ ] TASK-285 สร้าง DELETE `/api/v1/bills/{id}`
- [ ] TASK-286 สร้าง POST `/api/v1/bills/{id}/pay`
- [ ] TASK-287 สร้าง Bill Payment Service
- [ ] TASK-288 สร้าง Bill Status Calculation
- [ ] TASK-289 สร้าง Bills UI
- [ ] TASK-290 สร้าง Bill Payment Dialog

## 12.3 Notifications

- [ ] TASK-291 สร้าง GET `/api/v1/notifications`
- [ ] TASK-292 สร้าง GET `/api/v1/notifications/unread-count`
- [ ] TASK-293 สร้าง PATCH `/api/v1/notifications/{id}/read`
- [ ] TASK-294 สร้าง PATCH `/api/v1/notifications/read-all`
- [ ] TASK-295 สร้าง DELETE `/api/v1/notifications/{id}`
- [ ] TASK-296 สร้าง Notification Service
- [ ] TASK-297 สร้าง In-App Notification UI
- [ ] TASK-298 สร้าง Notification Preferences
- [ ] TASK-299 ตั้งค่า Email Notification
- [ ] TASK-300 สร้าง Email Templates

### Acceptance Criteria

- [ ] Recurring Transaction ทำงานตามกำหนด
- [ ] Background Job ป้องกันรายการซ้ำ
- [ ] User ปิด Recurring Rule ได้
- [ ] Bill สร้างได้
- [ ] การจ่าย Bill สร้าง Expense ได้ถูกต้อง
- [ ] ป้องกันการจ่าย Bill ซ้ำ
- [ ] Notification แสดงผลถูกต้อง
- [ ] User เข้าถึง Notification ของตนเองเท่านั้น
- [ ] Email Notification ทำงานตาม Preferences

---

# 13. Phase 10 — SaaS, Admin & Production

**Goal:** เตรียมระบบสำหรับเปิดใช้งานเชิงพาณิชย์

**Priority:** P1

**Dependencies:** Phase 1–9 ตาม Feature ที่เกี่ยวข้อง

## 13.1 Subscription & Plans

- [ ] TASK-301 สร้าง GET `/api/v1/plans`
- [ ] TASK-302 สร้าง GET `/api/v1/subscriptions/me`
- [ ] TASK-303 สร้าง POST `/api/v1/subscriptions/checkout`
- [ ] TASK-304 สร้าง POST `/api/v1/subscriptions/cancel`
- [ ] TASK-305 สร้าง POST `/api/v1/subscriptions/portal`
- [ ] TASK-306 สร้าง GET `/api/v1/payments/history`
- [ ] TASK-307 สร้าง Subscription Service
- [ ] TASK-308 สร้าง Entitlement Service
- [ ] TASK-309 สร้าง Plan Management UI
- [ ] TASK-310 สร้าง Subscription Settings UI
- [ ] TASK-311 สร้าง Pricing Page

## 13.2 Payment Integration

- [ ] TASK-312 เลือก Payment Provider
- [ ] TASK-313 ตั้งค่า Payment Provider SDK
- [ ] TASK-314 สร้าง Checkout Flow
- [ ] TASK-315 สร้าง Payment Webhook
- [ ] TASK-316 ตรวจสอบ Webhook Signature
- [ ] TASK-317 สร้าง Payment Event Idempotency
- [ ] TASK-318 สร้าง Payment History
- [ ] TASK-319 ทดสอบ Payment Sandbox
- [ ] TASK-320 สร้าง Payment Failure Handling
- [ ] TASK-321 สร้าง Subscription Renewal Flow

## 13.3 Admin Dashboard

- [ ] TASK-322 สร้าง Admin Dashboard API
- [ ] TASK-323 สร้าง Admin Users API
- [ ] TASK-324 สร้าง Admin Plans API
- [ ] TASK-325 สร้าง Admin Subscriptions API
- [ ] TASK-326 สร้าง Admin Payments API
- [ ] TASK-327 สร้าง Admin Audit Logs API
- [ ] TASK-328 สร้าง Admin Settings API
- [ ] TASK-329 สร้าง Admin Layout
- [ ] TASK-330 สร้าง Admin Dashboard UI
- [ ] TASK-331 สร้าง User Management UI
- [ ] TASK-332 สร้าง Plan Management UI
- [ ] TASK-333 สร้าง Subscription Management UI
- [ ] TASK-334 สร้าง Audit Log Viewer
- [ ] TASK-335 สร้าง System Settings UI

## 13.4 Production Readiness

- [ ] TASK-336 ตั้งค่า Production Environment
- [ ] TASK-337 ตั้งค่า Production Database
- [ ] TASK-338 ตั้งค่า Database Backup
- [ ] TASK-339 ตั้งค่า Error Monitoring
- [ ] TASK-340 ตั้งค่า Application Logging
- [ ] TASK-341 ตั้งค่า Rate Limiting
- [ ] TASK-342 ตั้งค่า Security Headers
- [ ] TASK-343 ตรวจสอบ CORS / CSRF ตามรูปแบบ Authentication
- [ ] TASK-344 ตรวจสอบ File Upload Security
- [ ] TASK-345 ตรวจสอบ Database Indexes
- [ ] TASK-346 ตรวจสอบ Performance
- [ ] TASK-347 ตรวจสอบ Accessibility
- [ ] TASK-348 ทดสอบ Responsive ทุกหน้า
- [ ] TASK-349 ทดสอบ Production Build
- [ ] TASK-350 ทดสอบ Deployment
- [ ] TASK-351 จัดทำ Deployment Documentation
- [ ] TASK-352 จัดทำ User Documentation

### Acceptance Criteria

- [ ] Subscription ทำงานถูกต้อง
- [ ] Payment Sandbox ผ่าน
- [ ] Webhook Signature Validation ผ่าน
- [ ] Webhook Duplicate Prevention ผ่าน
- [ ] Entitlement ตรวจสอบฝั่ง Server
- [ ] Admin API ตรวจสอบ Role
- [ ] Admin ไม่สามารถอ่านข้อมูลส่วนตัวเกินสิทธิ์
- [ ] Audit Log บันทึกการดำเนินการสำคัญ
- [ ] Production Build ผ่าน
- [ ] Database Backup พร้อมใช้งาน
- [ ] Error Monitoring ทำงาน
- [ ] Security Checklist ผ่าน
- [ ] Deployment สำเร็จ
- [ ] Smoke Test ผ่าน

---

# 14. Testing Strategy

การทดสอบแบ่งออกเป็น 3 ระดับหลัก

## 14.1 Unit Testing

ใช้ Vitest

- [ ] ทดสอบ Decimal Utilities
- [ ] ทดสอบ Balance Calculation
- [ ] ทดสอบ Transaction Validation
- [ ] ทดสอบ Transfer Validation
- [ ] ทดสอบ Budget Calculation
- [ ] ทดสอบ Savings Calculation
- [ ] ทดสอบ Entitlement Logic
- [ ] ทดสอบ Date Range และ Timezone Logic

## 14.2 Integration Testing

- [ ] ทดสอบ Authentication API
- [ ] ทดสอบ Transaction API
- [ ] ทดสอบ Wallet API
- [ ] ทดสอบ Category API
- [ ] ทดสอบ Transfer API
- [ ] ทดสอบ Budget API
- [ ] ทดสอบ Savings API
- [ ] ทดสอบ Bill Payment API
- [ ] ทดสอบ Subscription API
- [ ] ทดสอบ Ownership Validation

## 14.3 End-to-End Testing

ใช้ Playwright

- [ ] User สมัครสมาชิก
- [ ] User เข้าสู่ระบบ
- [ ] User สร้าง Wallet
- [ ] User สร้าง Category
- [ ] User บันทึกรายรับ
- [ ] User บันทึกรายจ่าย
- [ ] User โอนเงิน
- [ ] User ตรวจสอบ Dashboard
- [ ] User สร้าง Budget
- [ ] User สร้าง Savings Goal
- [ ] User แก้ไข Profile
- [ ] User ออกจากระบบ
- [ ] Guest เข้าถึง Private Page ไม่ได้

---

# 15. Global Definition of Done

ทุก Task ต้องผ่านเงื่อนไขต่อไปนี้ก่อนเปลี่ยนสถานะเป็น DONE

## Code Quality

- [ ] TypeScript ไม่มี Error
- [ ] ESLint ผ่าน
- [ ] Prettier ผ่าน
- [ ] ไม่มี Unnecessary Code
- [ ] ไม่มี Duplicate Logic โดยไม่จำเป็น
- [ ] ใช้ Component และ Service ซ้ำได้อย่างเหมาะสม

## Functionality

- [ ] Feature ทำงานตาม Requirement
- [ ] Validation ทำงาน
- [ ] Error Handling ทำงาน
- [ ] Loading State ทำงาน
- [ ] Empty State ทำงาน
- [ ] Responsive ทำงาน

## Security

- [ ] Authentication ถูกต้อง
- [ ] Authorization ถูกต้อง
- [ ] Ownership Validation ถูกต้อง
- [ ] ไม่มี Secret ใน Client
- [ ] ไม่มี Sensitive Data รั่วไหล

## Testing

- [ ] Unit Test ผ่านตามความเหมาะสม
- [ ] Integration Test ผ่านตามความเหมาะสม
- [ ] E2E Test ผ่านสำหรับ User Flow สำคัญ
- [ ] ไม่มี Regression จาก Feature เดิม

## Documentation

- [ ] API Contract อัปเดต
- [ ] Database Schema อัปเดต
- [ ] Environment Variables อัปเดต
- [ ] มีคำอธิบายการใช้งานที่จำเป็น

---

# 16. AI Coding Agent Workflow

ส่วนนี้เป็นกฎสำคัญสำหรับการใช้ AI Coding Agent ในการพัฒนาโปรเจกต์

## 16.1 Before Starting

ก่อนเริ่ม Task ทุกครั้ง:

1. อ่าน `PRD.md`
2. อ่าน `DATABASE.md`
3. อ่าน `USER-FLOW.md`
4. อ่าน `DESIGN.md`
5. อ่าน `API-SPEC.md`
6. อ่าน `TASKS.md`
7. ตรวจสอบ Source Code ปัจจุบัน
8. ตรวจสอบ Task Dependencies

ห้ามสมมติว่าโครงสร้างโปรเจกต์ยังเหมือนเดิมโดยไม่ตรวจสอบ

## 16.2 During Development

- ทำงานทีละ Task หรือกลุ่ม Task ที่เกี่ยวข้องกัน
- ไม่ข้าม Dependency
- ไม่สร้าง Feature นอก Scope โดยไม่จำเป็น
- ใช้ Existing Components ก่อนสร้าง Component ใหม่
- ใช้ Existing Utilities ก่อนเขียน Logic ซ้ำ
- ตรวจสอบ Ownership ทุกครั้งที่เข้าถึงข้อมูล
- ใช้ Database Transaction สำหรับ Financial Operations
- ใช้ Decimal สำหรับข้อมูลการเงิน
- เขียน Test สำหรับ Business Logic สำคัญ
- ห้ามแก้ไขไฟล์ที่ไม่เกี่ยวข้องโดยไม่มีเหตุผล

## 16.3 After Completing Each Task

Agent ต้อง:

1. สรุปไฟล์ที่สร้างหรือแก้ไข
2. อธิบายสิ่งที่พัฒนา
3. รัน TypeScript Check
4. รัน ESLint
5. รัน Unit / Integration Tests ที่เกี่ยวข้อง
6. ตรวจสอบผลกระทบต่อ Feature เดิม
7. ระบุปัญหาที่ยังเหลือ
8. อัปเดตสถานะ Task ใน `TASKS.md` เฉพาะงานที่ผ่านเกณฑ์แล้ว

## 16.4 Task Execution Rules

**ห้าม:**
- ทำหลาย Phase พร้อมกันโดยไม่มีเหตุผล
- ข้าม Database Migration
- ใช้ Mock Data แทน Database จริงใน Feature ที่ถือว่าเสร็จแล้ว
- ปิด Error ด้วยการใช้ `any` โดยไม่จำเป็น
- Hardcode User ID
- เชื่อถือ Role จาก Client
- คำนวณเงินด้วย Float
- ข้าม Validation
- Mark Task เป็น DONE ทั้งที่ยังไม่ผ่าน Test

---

# 17. MVP Scope

เพื่อให้สามารถเปิดใช้งานระบบเวอร์ชันแรกได้เร็ว แนะนำให้แยก MVP ออกจาก Feature ระยะถัดไป

## MVP — Must Have

- [ ] Authentication
- [ ] User Profile
- [ ] Wallet Management
- [ ] Category Management
- [ ] Income Transactions
- [ ] Expense Transactions
- [ ] Transfer
- [ ] Transaction History
- [ ] Dashboard Summary
- [ ] Basic Charts
- [ ] Responsive UI
- [ ] Data Isolation
- [ ] Basic Testing
- [ ] Production Deployment

## Version 1.1 — Should Have

- [ ] Budgets
- [ ] Savings Goals
- [ ] Advanced Analytics
- [ ] CSV Export
- [ ] Recurring Transactions
- [ ] Bills
- [ ] Notifications

## Version 1.2 — SaaS Expansion

- [ ] Subscription Plans
- [ ] Payment Integration
- [ ] Entitlement Management
- [ ] Admin Dashboard
- [ ] Audit Logs
- [ ] Email Notifications

## Future Enhancements

- [ ] AI Financial Assistant
- [ ] Bank Integration
- [ ] Multi-Currency
- [ ] Shared Wallets
- [ ] Family Finance
- [ ] Investment Tracking
- [ ] Mobile Application

---

# 18. Progress Tracking

ใช้ตารางนี้ติดตามความคืบหน้าในระดับ Phase

| Phase | Status | Completed Tasks | Notes |
|---|---|---:|---|
| Phase 0 | TODO | 0/18 | Project Setup |
| Phase 1 | TODO | 0/40 | Database & Architecture |
| Phase 2 | TODO | 0/24 | Authentication |
| Phase 3 | TODO | 0/42 | Core UI |
| Phase 4 | TODO | 0/25 | Wallets & Categories |
| Phase 5 | TODO | 0/50 | Transactions |
| Phase 6 | TODO | 0/17 | Dashboard |
| Phase 7 | TODO | 0/34 | Budgets & Savings |
| Phase 8 | TODO | 0/19 | Analytics |
| Phase 9 | TODO | 0/31 | Automation |
| Phase 10 | TODO | 0/52 | SaaS & Production |

หมายเหตุ: ตัวเลขในตารางเป็นจำนวน Task ตามรายการหลักและอาจปรับเปลี่ยนเมื่อมีการเพิ่มหรือรวม Task

---

# 19. Recommended First Sprint

เริ่มต้นด้วยงานต่อไปนี้ก่อน เพื่อให้ได้ Foundation ที่พร้อมสำหรับการพัฒนา Feature จริง

| Order | Task | Expected Result |
|---|---|---|
| 1 | TASK-001 | Next.js Project |
| 2 | TASK-002 | UI Dependencies |
| 3 | TASK-003 | Backend Dependencies |
| 4 | TASK-005 | Environment Configuration |
| 5 | TASK-010 | Project Structure |
| 6 | TASK-011 | Global CSS |
| 7 | TASK-012 | Font Configuration |
| 8 | TASK-015 | Root Layout |
| 9 | TASK-019 | Prisma Schema |
| 10 | TASK-040 | PostgreSQL Connection |
| 11 | TASK-041 | Prisma Client |
| 12 | TASK-042 | Initial Migration |

**Sprint Goal:** สามารถรัน Next.js ได้ เชื่อมต่อ PostgreSQL ได้ และมี Prisma Schema เบื้องต้นพร้อมสำหรับเริ่ม Authentication

---

# 20. Project Completion Criteria

ระบบจะถือว่าพร้อมเปิดให้ผู้ใช้ทั่วไปใช้งานเมื่อ:

- [ ] Core MVP Features ทำงานครบ
- [ ] User สามารถสมัครสมาชิกและเข้าสู่ระบบได้
- [ ] User สามารถจัดการ Wallet ได้
- [ ] User สามารถบันทึกรายรับและรายจ่ายได้
- [ ] User สามารถโอนเงินระหว่าง Wallet ได้
- [ ] Dashboard แสดงข้อมูลถูกต้อง
- [ ] Financial Calculations ผ่าน Test
- [ ] Data Isolation ผ่าน Security Test
- [ ] Responsive UI ผ่านการตรวจสอบ
- [ ] ไม่มี Critical Bugs
- [ ] Production Deployment สำเร็จ
- [ ] Database Backup พร้อมใช้งาน
- [ ] Monitoring และ Logging พร้อมใช้งาน
- [ ] มีเอกสารสำหรับการดูแลระบบ

---

**Document Status:** Draft v1.0  
**Next Step:** เริ่ม TASK-001 — Initialize Next.js Project  
**Related Documents:** `PRD.md`, `DATABASE.md`, `USER-FLOW.md`, `DESIGN.md`, `API-SPEC.md`

