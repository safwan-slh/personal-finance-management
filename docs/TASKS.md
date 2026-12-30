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

- [x] TASK-019 ออกแบบ Prisma Schema
- [x] TASK-020 สร้าง User Model
- [x] TASK-021 สร้าง Auth Models
- [x] TASK-022 สร้าง Wallet Model
- [x] TASK-023 สร้าง Category Model
- [x] TASK-024 สร้าง Transaction Model
- [x] TASK-025 สร้าง Transfer Model หรือโครงสร้าง Transfer ที่เลือกใช้
- [x] TASK-026 สร้าง Transaction Attachment Model
- [x] TASK-027 สร้าง Budget Model
- [x] TASK-028 สร้าง Budget Category Model
- [x] TASK-029 สร้าง Savings Goal Model
- [x] TASK-030 สร้าง Savings Contribution Model
- [x] TASK-031 สร้าง Recurring Transaction Model
- [x] TASK-032 สร้าง Bill Model
- [x] TASK-033 สร้าง Notification Model
- [x] TASK-034 สร้าง Plan Model
- [x] TASK-035 สร้าง Subscription Model
- [x] TASK-036 สร้าง Payment Model
- [x] TASK-037 สร้าง User Preferences Model
- [x] TASK-038 สร้าง Audit Log Model
- [x] TASK-039 สร้าง App Settings Model

## 4.2 Database Configuration

- [x] TASK-040 เชื่อมต่อ PostgreSQL
- [x] TASK-041 ตั้งค่า Prisma Client
- [x] TASK-042 สร้าง Initial Migration
- [x] TASK-043 ตรวจสอบ Foreign Keys
- [x] TASK-044 ตรวจสอบ Unique Constraints
- [x] TASK-045 เพิ่ม Indexes ที่จำเป็น
- [x] TASK-046 ตั้งค่า Decimal สำหรับข้อมูลการเงิน
- [x] TASK-047 สร้าง Seed Script
- [x] TASK-048 สร้าง Development Seed Data

## 4.3 Backend Foundation

- [x] TASK-049 สร้าง API Response Helper
- [x] TASK-050 สร้าง API Error Handler
- [x] TASK-051 สร้าง Zod Validation Utilities
- [x] TASK-052 สร้าง Authentication Guard
- [x] TASK-053 สร้าง Role Authorization Guard
- [x] TASK-054 สร้าง Ownership Validation
- [x] TASK-055 สร้าง Database Transaction Utility
- [x] TASK-056 สร้าง Decimal Utility
- [x] TASK-057 สร้าง Pagination Utility
- [x] TASK-058 สร้าง Centralized Logging

### Important Database Rules

- [x] ใช้ Decimal สำหรับจำนวนเงิน
- [x] กำหนด Relation และ Referential Actions ให้ชัดเจน
- [x] User Data ต้องแยกตามเจ้าของข้อมูล
- [x] Transfer ต้องมีโครงสร้างที่ป้องกันการนับเป็น Income/Expense
- [x] Recurring Transaction ต้องป้องกันการสร้างซ้ำ
- [x] Payment ต้องเก็บ External Transaction Reference
- [x] Audit Log ต้องเก็บข้อมูลผู้ดำเนินการ
- [x] ห้าม Hard Delete ข้อมูลการเงินที่ต้องเก็บเป็นประวัติ

### Acceptance Criteria

- [x] Prisma Migration ทำงานสำเร็จ
- [x] Database สร้าง Tables ได้ครบ
- [x] Foreign Keys ทำงานถูกต้อง
- [x] Decimal รองรับจำนวนเงินและทศนิยม
- [x] Seed Data ทำงาน
- [x] Prisma Client เชื่อมต่อ Database ได้
- [x] มีการทดสอบความสัมพันธ์ของข้อมูล
- [x] ไม่มีการเข้าถึงข้อมูลข้าม User

---

# 5. Phase 2 — Authentication & User Management

**Goal:** สร้างระบบสมัครสมาชิก เข้าสู่ระบบ และจัดการบัญชี

**Priority:** P0

**Dependencies:** Phase 1

## 5.1 Authentication

- [x] TASK-059 ตั้งค่า Better Auth
- [x] TASK-060 กำหนด Authentication Provider
- [x] TASK-061 สร้าง Sign Up Flow
- [x] TASK-062 สร้าง Sign In Flow
- [x] TASK-063 สร้าง Sign Out Flow
- [x] TASK-064 สร้าง Session Management
- [x] TASK-065 สร้าง Password Hashing หากใช้ Credentials
- [x] TASK-066 สร้าง Forgot Password Flow
- [x] TASK-067 สร้าง Reset Password Flow
- [x] TASK-068 สร้าง Email Verification หาก Product Policy กำหนด

## 5.2 User Profile

- [x] TASK-069 สร้าง GET `/api/v1/users/me`
- [x] TASK-070 สร้าง PATCH `/api/v1/users/me`
- [x] TASK-071 สร้าง GET `/api/v1/users/me/preferences`
- [x] TASK-072 สร้าง PATCH `/api/v1/users/me/preferences`
- [x] TASK-073 สร้าง Account Settings UI
- [x] TASK-074 สร้าง Profile Settings UI
- [x] TASK-075 สร้าง Change Password UI
- [x] TASK-076 สร้าง Account Deletion Flow

## 5.3 Authorization

- [x] TASK-077 สร้าง Guest Route Protection
- [x] TASK-078 สร้าง User Route Protection
- [x] TASK-079 สร้าง Admin Route Protection
- [x] TASK-080 ตรวจสอบ Resource Ownership
- [x] TASK-081 ป้องกัน Privilege Escalation
- [x] TASK-082 ป้องกัน IDOR

### Acceptance Criteria

- [x] User สมัครสมาชิกได้
- [x] User เข้าสู่ระบบได้
- [x] User ออกจากระบบได้
- [x] Session ทำงานถูกต้อง
- [x] Password ถูก Hash ก่อนบันทึก
- [x] Guest ไม่สามารถเข้าหน้า Private ได้
- [x] User เข้าถึงข้อมูลของตนเองเท่านั้น
- [x] User ไม่สามารถเปลี่ยน Role ตัวเอง
- [x] Admin Route มีการตรวจสอบสิทธิ์ฝั่ง Server

---

# 6. Phase 3 — Core UI & Layout

**Goal:** สร้างโครงสร้าง UI หลักให้ตรงกับ DESIGN.md

**Priority:** P0

**Dependencies:** Phase 0

## 6.1 Design System

- [x] TASK-083 ตั้งค่า Color Tokens
- [x] TASK-084 ตั้งค่า Typography
- [x] TASK-085 ตั้งค่า Spacing
- [x] TASK-086 ตั้งค่า Border Radius
- [x] TASK-087 ตั้งค่า Shadow
- [x] TASK-088 ตั้งค่า Responsive Breakpoints
- [x] TASK-089 ตั้งค่า Dark Mode (หากรวมใน MVP)

## 6.2 Shared Components

- [x] TASK-090 สร้าง Button
- [x] TASK-091 สร้าง Input
- [x] TASK-092 สร้าง Select
- [x] TASK-093 สร้าง Textarea
- [x] TASK-094 สร้าง Dialog
- [x] TASK-095 สร้าง Dropdown Menu
- [x] TASK-096 สร้าง Badge
- [x] TASK-097 สร้าง Card
- [x] TASK-098 สร้าง Table
- [x] TASK-099 สร้าง Tabs
- [x] TASK-100 สร้าง Toast
- [x] TASK-101 สร้าง Confirmation Dialog
- [x] TASK-102 สร้าง Empty State
- [x] TASK-103 สร้าง Loading Skeleton
- [x] TASK-104 สร้าง Error State

## 6.3 Application Layout

- [x] TASK-105 สร้าง Sidebar
- [x] TASK-106 สร้าง Header
- [x] TASK-107 สร้าง User Menu
- [x] TASK-108 สร้าง Mobile Navigation
- [x] TASK-109 สร้าง Breadcrumb
- [x] TASK-110 สร้าง Main Content Layout
- [x] TASK-111 สร้าง Dashboard Layout
- [x] TASK-112 สร้าง Auth Layout

## 6.4 Main Pages

- [x] TASK-113 สร้าง Landing Page
- [x] TASK-114 สร้าง Sign In Page
- [x] TASK-115 สร้าง Sign Up Page
- [x] TASK-116 สร้าง Forgot Password Page
- [x] TASK-117 สร้าง Dashboard Page
- [x] TASK-118 สร้าง Transactions Page
- [x] TASK-119 สร้าง Wallets Page
- [x] TASK-120 สร้าง Categories Page
- [x] TASK-121 สร้าง Budgets Page
- [x] TASK-122 สร้าง Savings Goals Page
- [x] TASK-123 สร้าง Analytics Page
- [x] TASK-124 สร้าง Settings Page

### Acceptance Criteria

- [x] UI ตรงกับ Design Tokens
- [x] Layout รองรับ Desktop
- [x] Layout รองรับ Tablet
- [x] Layout รองรับ Mobile
- [x] Navigation ทำงานถูกต้อง
- [x] Shared Components สามารถนำกลับมาใช้ได้
- [x] มี Loading, Empty และ Error States
- [x] ไม่มี Horizontal Overflow ที่ไม่ตั้งใจ
- [x] Keyboard Navigation ใช้งานได้

---

# 7. Phase 4 — Wallets & Categories

**Goal:** สร้างระบบ Wallet และ Category

**Priority:** P0

**Dependencies:** Phase 1, Phase 2, Phase 3

## 7.1 Wallet API

- [x] TASK-125 สร้าง GET `/api/v1/wallets`
- [x] TASK-126 สร้าง GET `/api/v1/wallets/{id}`
- [x] TASK-127 สร้าง POST `/api/v1/wallets`
- [x] TASK-128 สร้าง PATCH `/api/v1/wallets/{id}`
- [x] TASK-129 สร้าง DELETE `/api/v1/wallets/{id}`
- [x] TASK-130 สร้าง GET `/api/v1/wallets/{id}/balance`
- [x] TASK-131 สร้าง GET `/api/v1/wallets/{id}/transactions`

## 7.2 Wallet UI

- [x] TASK-132 สร้าง Wallet Overview
- [x] TASK-133 สร้าง Wallet Card
- [x] TASK-134 สร้าง Add Wallet Dialog
- [x] TASK-135 สร้าง Edit Wallet Dialog
- [x] TASK-136 สร้าง Wallet Details Page
- [x] TASK-137 สร้าง Wallet Balance Display
- [x] TASK-138 สร้าง Wallet Archive / Delete Confirmation

## 7.3 Category API

- [x] TASK-139 สร้าง GET `/api/v1/categories`
- [x] TASK-140 สร้าง GET `/api/v1/categories/{id}`
- [x] TASK-141 สร้าง POST `/api/v1/categories`
- [x] TASK-142 สร้าง PATCH `/api/v1/categories/{id}`
- [x] TASK-143 สร้าง DELETE `/api/v1/categories/{id}`

## 7.4 Category UI

- [x] TASK-144 สร้าง Category List
- [x] TASK-145 สร้าง Add Category Dialog
- [x] TASK-146 สร้าง Edit Category Dialog
- [x] TASK-147 สร้าง Category Icon Picker
- [x] TASK-148 สร้าง Category Color Picker
- [x] TASK-149 แยก Income และ Expense Categories

### Acceptance Criteria

- [x] User สร้าง Wallet ได้
- [x] User แก้ไข Wallet ได้
- [x] User ปิดใช้งาน Wallet ได้
- [x] Wallet แสดงยอดคงเหลือถูกต้อง
- [x] User สร้าง Category ได้
- [x] User แก้ไข Category ได้
- [x] Category มีประเภทถูกต้อง
- [x] ไม่สามารถเข้าถึง Wallet หรือ Category ของ User คนอื่น
- [x] Category ที่ถูกใช้งานแล้วไม่ทำให้ประวัติธุรกรรมเสียหาย

---

# 8. Phase 5 — Transactions & Transfers

**Goal:** พัฒนาระบบบันทึกรายรับ รายจ่าย และโอนเงิน ซึ่งเป็น Core Feature หลัก

**Priority:** P0

**Dependencies:** Phase 2, Phase 4

## 8.1 Transaction API

- [x] TASK-150 สร้าง GET `/api/v1/transactions`
- [x] TASK-151 สร้าง GET `/api/v1/transactions/{id}`
- [x] TASK-152 สร้าง POST `/api/v1/transactions`
- [x] TASK-153 สร้าง PATCH `/api/v1/transactions/{id}`
- [x] TASK-154 สร้าง DELETE `/api/v1/transactions/{id}`
- [x] TASK-155 สร้าง Transaction Validation Schema
- [x] TASK-156 สร้าง Transaction Service
- [x] TASK-157 สร้าง Transaction Filtering
- [x] TASK-158 สร้าง Transaction Pagination
- [x] TASK-159 สร้าง Transaction Sorting
- [x] TASK-160 สร้าง Transaction Search
- [x] TASK-161 สร้าง Balance Calculation
- [x] TASK-162 สร้าง Transaction Idempotency สำหรับการสร้างรายการ

## 8.2 Transaction UI

- [x] TASK-163 สร้าง Transaction List
- [x] TASK-164 สร้าง Transaction Table
- [x] TASK-165 สร้าง Transaction Card สำหรับ Mobile
- [x] TASK-166 สร้าง Add Transaction Dialog
- [x] TASK-167 สร้าง Edit Transaction Dialog
- [x] TASK-168 สร้าง Delete Transaction Confirmation
- [x] TASK-169 สร้าง Income Form
- [x] TASK-170 สร้าง Expense Form
- [x] TASK-171 สร้าง Transaction Type Selector
- [x] TASK-172 สร้าง Amount Input
- [x] TASK-173 สร้าง Wallet Selector
- [x] TASK-174 สร้าง Category Selector
- [x] TASK-175 สร้าง Date Picker
- [x] TASK-176 สร้าง Transaction Filters
- [x] TASK-177 สร้าง Transaction Search UI

## 8.3 Transfer API

- [x] TASK-178 สร้าง GET `/api/v1/transfers`
- [x] TASK-179 สร้าง GET `/api/v1/transfers/{id}`
- [x] TASK-180 สร้าง POST `/api/v1/transfers`
- [x] TASK-181 สร้าง DELETE `/api/v1/transfers/{id}`
- [x] TASK-182 สร้าง Transfer Validation Schema
- [x] TASK-183 สร้าง Transfer Service
- [x] TASK-184 ใช้ Prisma Transaction สำหรับการโอน
- [x] TASK-185 สร้าง Idempotency Handling
- [x] TASK-186 ตรวจสอบ Source และ Destination Wallet
- [x] TASK-187 ตรวจสอบ Currency Compatibility

## 8.4 Transfer UI

- [x] TASK-188 สร้าง Transfer Form
- [x] TASK-189 สร้าง Source Wallet Selector
- [x] TASK-190 สร้าง Destination Wallet Selector
- [x] TASK-191 สร้าง Transfer Summary
- [x] TASK-192 สร้าง Transfer History
- [x] TASK-193 สร้าง Transfer Confirmation

## 8.5 Transaction Attachments *(Deferred until S3/Blob storage is configured)*

- [ ] TASK-194 สร้าง Attachment Upload API
- [ ] TASK-195 สร้าง Attachment List API
- [ ] TASK-196 สร้าง Attachment Delete API
- [ ] TASK-197 ตั้งค่า S3-compatible Storage
- [ ] TASK-198 สร้าง Attachment Upload UI
- [ ] TASK-199 สร้าง Attachment Preview UI

### Acceptance Criteria

- [x] สร้าง Income ได้
- [x] สร้าง Expense ได้
- [x] แก้ไข Transaction ได้
- [x] ลบ Transaction ได้ตามนโยบาย
- [x] Filter ตามวันที่ได้
- [x] Filter ตาม Wallet ได้
- [x] Filter ตาม Category ได้
- [x] Search Transaction ได้
- [x] Pagination ทำงาน
- [x] Balance คำนวณถูกต้อง
- [x] Transfer ทำงานแบบ Atomic
- [x] Transfer ไม่ถูกนับเป็น Income หรือ Expense
- [x] Transfer ไม่สามารถโอนเข้า Wallet ของ User คนอื่น
- [x] Request ซ้ำไม่สร้างรายการทางการเงินซ้ำ
- [ ] Attachment เข้าถึงได้เฉพาะเจ้าของรายการ *(Deferred with Section 8.5)*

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

- [x] TASK-200 สร้าง GET `/api/v1/dashboard/summary`
- [x] TASK-201 สร้าง GET `/api/v1/dashboard/cash-flow`
- [x] TASK-202 สร้าง GET `/api/v1/dashboard/recent-transactions`
- [x] TASK-203 สร้าง GET `/api/v1/dashboard/expense-breakdown`
- [x] TASK-204 สร้าง GET `/api/v1/dashboard/budget-overview`
- [x] TASK-205 สร้าง GET `/api/v1/dashboard/savings-overview`

## 9.2 Dashboard UI

- [x] TASK-206 สร้าง Total Balance Card
- [x] TASK-207 สร้าง Income Summary Card
- [x] TASK-208 สร้าง Expense Summary Card
- [x] TASK-209 สร้าง Net Cash Flow Card
- [x] TASK-210 สร้าง Income vs Expense Chart
- [x] TASK-211 สร้าง Expense Category Chart
- [x] TASK-212 สร้าง Recent Transactions
- [x] TASK-213 สร้าง Wallet Overview
- [x] TASK-214 สร้าง Budget Overview Widget
- [x] TASK-215 สร้าง Savings Overview Widget
- [x] TASK-216 สร้าง Date Range Filter

### Acceptance Criteria

- [x] Dashboard แสดงยอดเงินถูกต้อง
- [x] รายรับและรายจ่ายแยกกันชัดเจน
- [x] Transfer ไม่กระทบยอดรายรับ/รายจ่าย
- [x] Chart แสดงข้อมูลถูกต้อง
- [x] Recent Transactions เรียงตามวันที่
- [x] Date Filter ทำงาน
- [x] Dashboard ไม่แสดงข้อมูลของ User คนอื่น
- [x] Dashboard รองรับ Responsive

---

# 10. Phase 7 — Budgets & Savings Goals

**Goal:** เพิ่มระบบวางแผนงบประมาณและเป้าหมายการออม

**Priority:** P1

**Dependencies:** Phase 5

## 10.1 Budgets API

- [x] TASK-217 สร้าง GET `/api/v1/budgets`
- [x] TASK-218 สร้าง GET `/api/v1/budgets/{id}`
- [x] TASK-219 สร้าง POST `/api/v1/budgets`
- [x] TASK-220 สร้าง PATCH `/api/v1/budgets/{id}`
- [x] TASK-221 สร้าง DELETE `/api/v1/budgets/{id}`
- [x] TASK-222 สร้าง GET `/api/v1/budgets/{id}/summary`
- [x] TASK-223 สร้าง Budget Calculation Service
- [x] TASK-224 สร้าง Budget Alert Logic

## 10.2 Budgets UI

- [x] TASK-225 สร้าง Budget Overview
- [x] TASK-226 สร้าง Budget Card
- [x] TASK-227 สร้าง Budget Progress Bar
- [x] TASK-228 สร้าง Add Budget Form
- [x] TASK-229 สร้าง Edit Budget Form
- [x] TASK-230 สร้าง Budget Category Selector
- [x] TASK-231 สร้าง Budget Details Page
- [x] TASK-232 สร้าง Budget Alert Display

## 10.3 Savings Goals API

- [x] TASK-233 สร้าง GET `/api/v1/savings-goals`
- [x] TASK-234 สร้าง GET `/api/v1/savings-goals/{id}`
- [x] TASK-235 สร้าง POST `/api/v1/savings-goals`
- [x] TASK-236 สร้าง PATCH `/api/v1/savings-goals/{id}`
- [x] TASK-237 สร้าง DELETE `/api/v1/savings-goals/{id}`
- [x] TASK-238 สร้าง GET `/api/v1/savings-goals/{id}/contributions`
- [x] TASK-239 สร้าง POST `/api/v1/savings-goals/{id}/contributions`
- [x] TASK-240 สร้าง DELETE `/api/v1/savings-goals/{id}/contributions/{contributionId}`
- [x] TASK-241 สร้าง Savings Contribution Service
- [x] TASK-242 สร้าง Savings Progress Calculation

## 10.4 Savings UI

- [x] TASK-243 สร้าง Savings Goals Overview
- [x] TASK-244 สร้าง Savings Goal Card
- [x] TASK-245 สร้าง Add Savings Goal Form
- [x] TASK-246 สร้าง Edit Savings Goal Form
- [x] TASK-247 สร้าง Add Contribution Dialog
- [x] TASK-248 สร้าง Contribution History
- [x] TASK-249 สร้าง Savings Progress Bar
- [x] TASK-250 สร้าง Goal Details Page

### Acceptance Criteria

- [x] User สร้าง Budget ได้
- [x] User แก้ไขและลบ Budget ได้
- [x] Budget คำนวณ Expense ถูกต้อง
- [x] Budget ไม่รวม Transfer
- [x] Budget Alert ทำงานตาม Threshold
- [x] User สร้าง Savings Goal ได้
- [x] User เพิ่ม Contribution ได้
- [x] Contribution History ถูกต้อง
- [x] Savings Contribution ไม่ถูกนับเป็น Expense โดยอัตโนมัติ
- [x] การย้อน Contribution ปรับยอดที่เกี่ยวข้องถูกต้อง

---

# 11. Phase 8 — Analytics & Reports

**Goal:** วิเคราะห์ข้อมูลการเงินและสร้างรายงาน

**Priority:** P2

**Dependencies:** Phase 5, Phase 6

## 11.1 Analytics API

- [x] TASK-251 สร้าง GET `/api/v1/analytics/overview`
- [x] TASK-252 สร้าง GET `/api/v1/analytics/income-expense`
- [x] TASK-253 สร้าง GET `/api/v1/analytics/expenses-by-category`
- [x] TASK-254 สร้าง GET `/api/v1/analytics/income-by-category`
- [x] TASK-255 สร้าง GET `/api/v1/analytics/cash-flow`
- [x] TASK-256 สร้าง GET `/api/v1/analytics/trends`

## 11.2 Analytics UI

- [x] TASK-257 สร้าง Analytics Overview
- [x] TASK-258 สร้าง Monthly Income Chart
- [x] TASK-259 สร้าง Monthly Expense Chart
- [x] TASK-260 สร้าง Category Breakdown Chart
- [x] TASK-261 สร้าง Cash Flow Chart
- [x] TASK-262 สร้าง Trend Comparison
- [x] TASK-263 สร้าง Period Selector
- [x] TASK-264 สร้าง Category Filter

## 11.3 Reports

- [x] TASK-265 ออกแบบ Report Data Structure
- [x] TASK-266 สร้าง CSV Export
- [ ] TASK-267 สร้าง Excel Export *(Deferred — CSV is MVP per USER-FLOW.md)*
- [ ] TASK-268 สร้าง PDF Export *(Deferred — Future Enhancement per USER-FLOW.md)*
- [x] TASK-269 สร้าง Report Download UI

### Acceptance Criteria

- [x] Analytics คำนวณจากข้อมูลจริง
- [x] Chart แสดงข้อมูลถูกต้อง
- [x] เปรียบเทียบช่วงเวลาได้
- [x] Filter ตาม Category ได้
- [x] Transfer ไม่ถูกนับเป็น Income หรือ Expense
- [x] รองรับ Timezone
- [x] Export ตรงกับข้อมูลที่แสดงบนหน้าจอ
- [x] User Export ได้เฉพาะข้อมูลของตนเอง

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

