# DATABASE.md

# Database Design — Personal Finance Management SaaS

> **Document Version:** 1.0  
> **Status:** Draft  
> **Database:** PostgreSQL  
> **ORM:** Prisma  
> **Application:** Next.js + TypeScript  
> **Product:** Personal Finance Management System (SaaS)

---

## 1. Overview

เอกสารนี้กำหนดโครงสร้างฐานข้อมูลสำหรับระบบบริหารจัดการรายรับรายจ่ายส่วนบุคคล (Personal Finance Management System) ในรูปแบบ SaaS โดยออกแบบให้รองรับการขยายระบบ การรักษาความถูกต้องของข้อมูลทางการเงิน และการแยกข้อมูลระหว่างผู้ใช้งานแต่ละคน

### 1.1 Design Principles

1. **Data Isolation:** ผู้ใช้แต่ละคนเข้าถึงข้อมูลทางการเงินของตนเองเท่านั้น
2. **Financial Accuracy:** ใช้ `DECIMAL` หรือ PostgreSQL `NUMERIC` สำหรับจำนวนเงิน ห้ามใช้ `FLOAT` หรือ `DOUBLE`.
3. **Referential Integrity:** กำหนด Foreign Key เพื่อรักษาความสัมพันธ์ของข้อมูล
4. **Atomic Operations:** การโอนเงินและการบันทึกรายการทางการเงินต้องทำงานภายใน Database Transaction
5. **Auditability:** รายการทางการเงินต้องสามารถตรวจสอบย้อนหลังได้
6. **Scalability:** ออกแบบให้เพิ่มฟีเจอร์และรองรับผู้ใช้งานจำนวนมากได้
7. **Soft Deletion:** ข้อมูลทางการเงินที่มีความสำคัญไม่ควรถูกลบถาวรโดยไม่จำเป็น

### 1.2 Naming Convention

| Item | Convention | Example |
|---|---|---|
| Tables | snake_case, plural | `transactions` |
| Columns | snake_case | `created_at` |
| Primary Key | `id` | `user_id` |
| Foreign Key | `{table}_id` | `wallet_id` |
| Index | `idx_{table}_{columns}` | `idx_transactions_user_date` |
| Unique | `uq_{table}_{columns}` | `uq_users_email` |
| Check | `chk_{table}_{rule}` | `chk_transactions_amount` |

---

## 2. Database Technology

| Component        | Technology                              |
| ---------------- | --------------------------------------- |
| Database         | PostgreSQL                              |
| ORM              | Prisma ORM                              |
| Database Hosting | Supabase / Neon / Managed PostgreSQL    |
| Authentication   | Better Auth                             |
| Backend          | Next.js Server Actions / Route Handlers |
| Validation       | Zod                                     |
| Migration        | Prisma Migrate                          |

---

## 3. Database Architecture

ระบบแบ่งฐานข้อมูลออกเป็น 6 กลุ่มหลัก

| Group | Description |
|---|---|
| Authentication | ผู้ใช้ บัญชี OAuth และ Session |
| Finance Core | Wallets, Categories, Transactions, Transfers |
| Financial Planning | Budgets, Savings Goals |
| Automation | Recurring Transactions, Bills, Notifications |
| SaaS & Billing | Plans, Subscriptions, Payments |
| System & Security | Preferences, Audit Logs, App Settings |

### 3.1 Entity Relationship Overview

```mermaid
erDiagram
    users ||--o{ accounts : has
    users ||--o{ sessions : has
    users ||--o{ wallets : owns
    users ||--o{ categories : creates
    users ||--o{ transactions : records
    users ||--o{ transfers : makes
    users ||--o{ budgets : creates
    users ||--o{ savings_goals : creates
    users ||--o{ recurring_transactions : schedules
    users ||--o{ bills : manages
    users ||--o{ notifications : receives
    users ||--o{ subscriptions : subscribes
    users ||--o{ user_preferences : configures
    users ||--o{ audit_logs : generates

    wallets ||--o{ transactions : contains
    wallets ||--o{ transfers : source
    wallets ||--o{ transfers : destination
    wallets ||--o{ savings_contributions : funds

    categories ||--o{ transactions : categorizes
    categories ||--o{ budget_categories : assigned

    budgets ||--o{ budget_categories : includes
    savings_goals ||--o{ savings_contributions : receives
    recurring_transactions ||--o{ transactions : generates
    bills ||--o| transactions : paid_by

    plans ||--o{ subscriptions : offers
    subscriptions ||--o{ payments : billed_by
```

> ER Diagram นี้แสดงความสัมพันธ์หลักในระดับภาพรวม ไม่ได้แสดงทุก Foreign Key และ Unique Constraint ของระบบ

---

## 4. Database Tables

ระบบแบ่งเป็น 22 ตารางหลัก

### 4.1 Authentication

#### 4.1.1 `users`

เก็บข้อมูลผู้ใช้งานหลักของระบบ

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | User ID |
| name | VARCHAR(100) | NULL | ชื่อผู้ใช้งาน |
| email | VARCHAR(255) | UNIQUE, NOT NULL | อีเมล |
| email_verified | BOOLEAN | NOT NULL, DEFAULT FALSE | สถานะยืนยันอีเมล |
| image | TEXT | NULL | URL รูปโปรไฟล์ |
| role | ENUM | DEFAULT USER | USER / ADMIN |
| status | ENUM | DEFAULT ACTIVE | ACTIVE / SUSPENDED / DELETED |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Notes**
- ใช้ UUID เป็น Primary Key
- อีเมลต้องไม่ซ้ำกัน
- `role` ใช้กำหนดสิทธิ์ระดับระบบ ไม่ใช่สิทธิ์ในการเข้าถึงข้อมูลทางการเงิน
- การเปลี่ยน `role` ต้องทำผ่านกระบวนการที่ได้รับอนุญาตเท่านั้น
- ใช้ schema ให้ตรงกับ Better Auth Prisma Adapter และเพิ่มฟิลด์เสริม (`role`, `status`) ผ่าน `additionalFields`

#### 4.1.2 `accounts`

เก็บข้อมูลบัญชี Authentication สำหรับ Better Auth เช่น Email/Password และ Google OAuth

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Account ID |
| user_id | UUID | FK | เจ้าของบัญชี |
| account_id | VARCHAR(255) | NOT NULL | Provider account ID |
| provider_id | VARCHAR(100) | NOT NULL | Auth provider (เช่น credential, google) |
| access_token | TEXT | NULL | Access token |
| refresh_token | TEXT | NULL | Refresh token |
| id_token | TEXT | NULL | ID token |
| access_token_expires_at | TIMESTAMPTZ | NULL | วันหมดอายุ Access token |
| refresh_token_expires_at | TIMESTAMPTZ | NULL | วันหมดอายุ Refresh token |
| scope | TEXT | NULL | OAuth scope |
| password | TEXT | NULL | Password hash (สำหรับ Email/Password) |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Constraints**
- PK: `id`
- FK: `user_id → users.id`
- UNIQUE: `(provider_id, account_id)`

#### 4.1.3 `sessions`

เก็บ Session ของผู้ใช้งานสำหรับ Better Auth

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Session ID |
| token | VARCHAR(255) | UNIQUE, NOT NULL | Session token |
| user_id | UUID | FK | เจ้าของ Session |
| expires_at | TIMESTAMPTZ | NOT NULL | วันหมดอายุ |
| ip_address | VARCHAR(100) | NULL | IP Address ของผู้ใช้งาน |
| user_agent | TEXT | NULL | User Agent ของอุปกรณ์ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

#### 4.1.4 `verifications`

เก็บ Token สำหรับยืนยันอีเมล รีเซ็ตรหัสผ่าน หรือกระบวนการ Authentication ของ Better Auth

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Verification ID |
| identifier | VARCHAR(255) | NOT NULL | Email หรือ identifier |
| value | TEXT | NOT NULL | Verification token / value |
| expires_at | TIMESTAMPTZ | NOT NULL | วันหมดอายุ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Constraints**
- PK: `id`

---

### 4.2 Finance Core

#### 4.2.1 `wallets`

เก็บข้อมูลกระเป๋าเงินหรือบัญชีทางการเงินของผู้ใช้

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Wallet ID |
| user_id | UUID | FK, NOT NULL | เจ้าของ Wallet |
| name | VARCHAR(100) | NOT NULL | ชื่อ Wallet |
| type | ENUM | NOT NULL | CASH / BANK / E_WALLET / CREDIT_CARD / OTHER |
| currency | CHAR(3) | NOT NULL | Currency code เช่น THB |
| opening_balance | NUMERIC(19,4) | DEFAULT 0 | ยอดเงินเริ่มต้น |
| color | VARCHAR(20) | NULL | สีแสดงผล |
| icon | VARCHAR(50) | NULL | Icon |
| is_default | BOOLEAN | DEFAULT FALSE | Wallet หลัก |
| is_active | BOOLEAN | DEFAULT TRUE | สถานะ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |
| archived_at | TIMESTAMPTZ | NULL | วันที่ Archive |

**Business Rules**
- Wallet ต้องเป็นของผู้ใช้ที่สร้างเท่านั้น
- ผู้ใช้สามารถมีหลาย Wallet ได้
- Wallet ที่ถูก Archive จะไม่สามารถสร้างรายการใหม่ได้
- `opening_balance` คือยอดเงินตั้งต้น ไม่ใช่รายการรายรับ
- Wallet แต่ละใบมีสกุลเงินเดียวใน MVP

#### 4.2.2 `categories`

เก็บหมวดหมู่รายรับและรายจ่าย

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Category ID |
| user_id | UUID | FK, NULL | เจ้าของหมวดหมู่ |
| name | VARCHAR(100) | NOT NULL | ชื่อหมวดหมู่ |
| type | ENUM | NOT NULL | INCOME / EXPENSE |
| icon | VARCHAR(50) | NULL | Icon |
| color | VARCHAR(20) | NULL | สี |
| is_system | BOOLEAN | DEFAULT FALSE | หมวดหมู่ระบบ |
| is_active | BOOLEAN | DEFAULT TRUE | สถานะ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Business Rules**
- `user_id = NULL` ใช้สำหรับหมวดหมู่เริ่มต้นของระบบ
- หมวดหมู่ที่ผู้ใช้สร้างต้องมี `user_id`
- หมวดหมู่ INCOME ใช้กับรายการรายรับเท่านั้น
- หมวดหมู่ EXPENSE ใช้กับรายการรายจ่ายเท่านั้น
- ไม่ควรลบหมวดหมู่ที่มี Transaction อ้างอิงอยู่ แต่สามารถปิดการใช้งานได้

#### 4.2.3 `transactions`

เก็บรายการรายรับและรายจ่ายทั้งหมด

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Transaction ID |
| user_id | UUID | FK, NOT NULL | เจ้าของรายการ |
| wallet_id | UUID | FK, NOT NULL | Wallet |
| category_id | UUID | FK, NULL | Category |
| recurring_transaction_id | UUID | FK, NULL | รายการต้นทางจาก Recurring |
| type | ENUM | NOT NULL | INCOME / EXPENSE |
| amount | NUMERIC(19,4) | NOT NULL | จำนวนเงิน |
| description | VARCHAR(255) | NULL | รายละเอียด |
| note | TEXT | NULL | หมายเหตุ |
| transaction_date | TIMESTAMPTZ | NOT NULL | วันที่เกิดรายการ |
| idempotency_key | VARCHAR(128) | NULL, UNIQUE(user_id, idempotency_key) | คีย์ป้องกันการสร้างรายการซ้ำ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |
| deleted_at | TIMESTAMPTZ | NULL | วันที่ Soft Delete |

**Business Rules**
- รายรับและรายจ่ายต้องมีจำนวนเงินมากกว่า 0
- Wallet ต้องเป็นของผู้ใช้เดียวกับ Transaction
- Category ต้องเป็นหมวดหมู่ที่ตรงกับประเภท Transaction
- `transaction_date` ใช้เป็นวันที่ทางการเงินของรายการ
- รายการที่ถูก Soft Delete ต้องไม่ถูกนำไปคำนวณยอดเงินหรือรายงาน
- Transaction ที่เกิดจาก Recurring ต้องสามารถตรวจสอบต้นทางได้

#### 4.2.4 `transfers`

เก็บข้อมูลการโอนเงินระหว่าง Wallet

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Transfer ID |
| user_id | UUID | FK, NOT NULL | เจ้าของรายการ |
| from_wallet_id | UUID | FK, NOT NULL | Wallet ต้นทาง |
| to_wallet_id | UUID | FK, NOT NULL | Wallet ปลายทาง |
| amount | NUMERIC(19,4) | NOT NULL | จำนวนเงิน |
| description | VARCHAR(255) | NULL | รายละเอียด |
| transfer_date | TIMESTAMPTZ | NOT NULL | วันที่โอน |
| idempotency_key | VARCHAR(128) | NULL, UNIQUE(user_id, idempotency_key) | คีย์ป้องกันการโอนเงินซ้ำ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |
| deleted_at | TIMESTAMPTZ | NULL | วันที่ Soft Delete |

**Business Rules**
- Wallet ต้นทางและปลายทางต้องไม่ใช่ใบเดียวกัน
- Wallet ทั้งสองต้องเป็นของผู้ใช้คนเดียวกัน
- Wallet ทั้งสองต้องใช้สกุลเงินเดียวกันใน MVP
- จำนวนเงินต้องมากกว่า 0
- การโอนเงินไม่ถือเป็นรายรับหรือรายจ่าย
- ต้องตรวจสอบยอดเงินต้นทางตามนโยบายของระบบก่อนโอน
- การสร้างหรือยกเลิก Transfer ต้องทำใน Database Transaction

#### 4.2.5 `transaction_attachments`

เก็บไฟล์แนบของรายการทางการเงิน เช่น ใบเสร็จ

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Attachment ID |
| transaction_id | UUID | FK, NOT NULL | Transaction |
| file_name | VARCHAR(255) | NOT NULL | ชื่อไฟล์ |
| file_url | TEXT | NOT NULL | Storage URL หรือ Key |
| mime_type | VARCHAR(100) | NOT NULL | ประเภทไฟล์ |
| file_size | BIGINT | NOT NULL | ขนาดไฟล์ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่อัปโหลด |

**Security**
- ตรวจสอบสิทธิ์เจ้าของ Transaction ก่อนอ่านหรือดาวน์โหลดไฟล์
- จำกัดประเภทและขนาดไฟล์
- ไม่ควรเปิด Storage Bucket เป็น Public หากไฟล์มีข้อมูลส่วนบุคคล

---

### 4.3 Financial Planning

#### 4.3.1 `budgets`

เก็บข้อมูลงบประมาณของผู้ใช้งาน

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Budget ID |
| user_id | UUID | FK, NOT NULL | เจ้าของ Budget |
| name | VARCHAR(100) | NOT NULL | ชื่องบประมาณ |
| amount | NUMERIC(19,4) | NOT NULL | วงเงิน |
| period | ENUM | NOT NULL | WEEKLY / MONTHLY / YEARLY / CUSTOM |
| start_date | DATE | NOT NULL | วันที่เริ่มต้น |
| end_date | DATE | NOT NULL | วันที่สิ้นสุด |
| alert_threshold | SMALLINT | DEFAULT 80 | แจ้งเตือนเมื่อใช้ถึงเปอร์เซ็นต์ |
| is_active | BOOLEAN | DEFAULT TRUE | สถานะ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Business Rules**
- จำนวนเงินต้องมากกว่า 0
- วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น
- Budget อาจกำหนดเป็นงบรวม หรือกำหนดตาม Category ผ่าน `budget_categories`
- การคำนวณยอดใช้จ่ายต้องอ้างอิง Transaction ประเภท EXPENSE ที่อยู่ในช่วงเวลาของ Budget

#### 4.3.2 `budget_categories`

ตารางเชื่อมระหว่าง Budget และ Category

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | ID |
| budget_id | UUID | FK, NOT NULL | Budget |
| category_id | UUID | FK, NOT NULL | Category |
| limit_amount | NUMERIC(19,4) | NULL | วงเงินเฉพาะ Category |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |

**Constraints**
- UNIQUE: `(budget_id, category_id)`
- `limit_amount` หากระบุ ต้องมากกว่า 0
- Category ต้องเป็นประเภท EXPENSE

#### 4.3.3 `savings_goals`

เก็บเป้าหมายการออมเงิน

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Goal ID |
| user_id | UUID | FK, NOT NULL | เจ้าของ Goal |
| name | VARCHAR(100) | NOT NULL | ชื่อเป้าหมาย |
| target_amount | NUMERIC(19,4) | NOT NULL | จำนวนเงินเป้าหมาย |
| currency | CHAR(3) | NOT NULL | สกุลเงิน |
| target_date | DATE | NULL | วันที่ต้องการบรรลุ |
| status | ENUM | DEFAULT ACTIVE | ACTIVE / COMPLETED / CANCELLED |
| description | TEXT | NULL | รายละเอียด |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

#### 4.3.4 `savings_contributions`

เก็บประวัติการจัดสรรเงินเข้าและออกจากเป้าหมายการออม

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Contribution ID |
| savings_goal_id | UUID | FK, NOT NULL | เป้าหมายการออม |
| wallet_id | UUID | FK, NOT NULL | Wallet ต้นทาง |
| type | ENUM | NOT NULL | CONTRIBUTION / WITHDRAWAL |
| amount | NUMERIC(19,4) | NOT NULL | จำนวนเงิน |
| note | TEXT | NULL | หมายเหตุ |
| movement_date | TIMESTAMPTZ | NOT NULL | วันที่ทำรายการ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |

**Business Rules**
- การจัดสรรเงินเข้าเป้าหมายไม่ถือเป็นรายจ่ายใน Analytics
- CONTRIBUTION ลดเงินคงเหลือที่ใช้ได้ใน Wallet
- WITHDRAWAL คืนเงินกลับไปยัง Wallet
- การเพิ่มและยกเลิก Contribution ต้องปรับยอด Wallet อย่างถูกต้อง
- Wallet และ Savings Goal ต้องเป็นของผู้ใช้คนเดียวกันและใช้สกุลเงินเดียวกัน

> ใน MVP ให้ Savings Goal เป็นระบบจัดสรรเงินเชิงบัญชีภายในแอป ไม่ได้หมายความว่าเงินถูกโอนไปบัญชีธนาคารจริง

---

### 4.4 Automation

#### 4.4.1 `recurring_transactions`

เก็บรายการรายรับหรือรายจ่ายที่เกิดซ้ำ

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Recurring ID |
| user_id | UUID | FK, NOT NULL | เจ้าของรายการ |
| wallet_id | UUID | FK, NOT NULL | Wallet |
| category_id | UUID | FK, NULL | Category |
| type | ENUM | NOT NULL | INCOME / EXPENSE |
| amount | NUMERIC(19,4) | NOT NULL | จำนวนเงิน |
| description | VARCHAR(255) | NULL | รายละเอียด |
| frequency | ENUM | NOT NULL | DAILY / WEEKLY / MONTHLY / YEARLY |
| interval | SMALLINT | DEFAULT 1 | ความถี่ เช่น ทุก 2 เดือน |
| start_date | DATE | NOT NULL | วันที่เริ่ม |
| end_date | DATE | NULL | วันที่สิ้นสุด |
| next_run_at | TIMESTAMPTZ | NOT NULL | วันที่ทำงานครั้งถัดไป |
| last_run_at | TIMESTAMPTZ | NULL | วันที่ทำงานล่าสุด |
| status | ENUM | DEFAULT ACTIVE | ACTIVE / PAUSED / COMPLETED |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Important**
- ระบบต้องมี Background Job สำหรับประมวลผลรายการที่ถึงกำหนด
- การสร้าง Transaction ต้องป้องกันการทำซ้ำ (Idempotency)
- แต่ละรอบที่สร้าง Transaction ต้องระบุ `recurring_transaction_id` และรอบกำหนดการที่สร้างรายการนั้น
- แนะนำให้เพิ่ม Unique Constraint ใน `transactions` สำหรับ `(recurring_transaction_id, scheduled_for)` โดยเพิ่มคอลัมน์ `scheduled_for` แบบ nullable เพื่อป้องกันการสร้างซ้ำ
- การประมวลผลต้องรองรับการ Retry โดยไม่สร้างรายการซ้ำ

#### 4.4.2 `bills`

เก็บรายการบิลและกำหนดชำระเงิน

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Bill ID |
| user_id | UUID | FK, NOT NULL | เจ้าของ Bill |
| wallet_id | UUID | FK, NULL | Wallet ที่จะใช้จ่าย |
| category_id | UUID | FK, NULL | Category |
| title | VARCHAR(150) | NOT NULL | ชื่อบิล |
| amount | NUMERIC(19,4) | NOT NULL | จำนวนเงิน |
| due_date | DATE | NOT NULL | วันครบกำหนด |
| status | ENUM | DEFAULT PENDING | PENDING / PAID / OVERDUE / CANCELLED |
| transaction_id | UUID | FK, NULL | Transaction ที่ชำระแล้ว |
| note | TEXT | NULL | หมายเหตุ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Business Rules**
- เมื่อชำระบิล ให้สร้าง Transaction ประเภท EXPENSE และเชื่อมกับ Bill
- การชำระบิลต้องไม่สร้าง Transaction ซ้ำ
- เมื่อ Bill ถูกชำระ สถานะต้องเปลี่ยนเป็น PAID
- การยกเลิกการชำระต้องตรวจสอบผลกระทบต่อ Transaction ก่อนเสมอ

#### 4.4.3 `notifications`

เก็บการแจ้งเตือนของผู้ใช้งาน

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Notification ID |
| user_id | UUID | FK, NOT NULL | เจ้าของ Notification |
| type | ENUM | NOT NULL | ประเภทการแจ้งเตือน |
| title | VARCHAR(150) | NOT NULL | หัวข้อ |
| message | TEXT | NOT NULL | ข้อความ |
| reference_type | VARCHAR(50) | NULL | ประเภทข้อมูลอ้างอิง |
| reference_id | UUID | NULL | ID ข้อมูลอ้างอิง |
| is_read | BOOLEAN | DEFAULT FALSE | อ่านแล้วหรือยัง |
| read_at | TIMESTAMPTZ | NULL | วันที่อ่าน |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |

---

### 4.5 SaaS & Billing

#### 4.5.1 `plans`

เก็บข้อมูลแพ็กเกจของระบบ

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Plan ID |
| name | VARCHAR(100) | NOT NULL | ชื่อแพ็กเกจ |
| slug | VARCHAR(100) | UNIQUE | Package slug |
| description | TEXT | NULL | รายละเอียด |
| price | NUMERIC(19,4) | NOT NULL | ราคา |
| currency | CHAR(3) | DEFAULT THB | สกุลเงิน |
| billing_interval | ENUM | NOT NULL | MONTHLY / YEARLY / LIFETIME |
| max_wallets | INTEGER | NULL | จำนวน Wallet สูงสุด |
| max_transactions | INTEGER | NULL | จำนวน Transaction สูงสุด |
| features | JSONB | NULL | รายละเอียดฟีเจอร์ |
| is_active | BOOLEAN | DEFAULT TRUE | สถานะ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

> ค่า `NULL` ของ Limit ต้องกำหนดความหมายให้ชัดเจน เช่น ไม่จำกัด ไม่ใช่ปล่อยให้แต่ละส่วนของระบบตีความต่างกัน

#### 4.5.2 `subscriptions`

เก็บข้อมูลการสมัครสมาชิก

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Subscription ID |
| user_id | UUID | FK, NOT NULL | ผู้ใช้งาน |
| plan_id | UUID | FK, NOT NULL | Plan |
| provider | VARCHAR(50) | NULL | Payment Provider |
| provider_subscription_id | VARCHAR(255) | NULL | Provider Subscription ID |
| status | ENUM | NOT NULL | TRIALING / ACTIVE / PAST_DUE / CANCELLED / EXPIRED |
| start_date | TIMESTAMPTZ | NOT NULL | วันที่เริ่ม |
| current_period_start | TIMESTAMPTZ | NULL | เริ่มรอบปัจจุบัน |
| current_period_end | TIMESTAMPTZ | NULL | สิ้นสุดรอบปัจจุบัน |
| cancel_at_period_end | BOOLEAN | DEFAULT FALSE | ยกเลิกเมื่อสิ้นสุดรอบ |
| cancelled_at | TIMESTAMPTZ | NULL | วันที่ยกเลิก |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

#### 4.5.3 `payments`

เก็บประวัติการชำระเงิน

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Payment ID |
| subscription_id | UUID | FK, NOT NULL | Subscription |
| user_id | UUID | FK, NOT NULL | ผู้ชำระเงิน |
| provider | VARCHAR(50) | NOT NULL | Payment Provider |
| provider_payment_id | VARCHAR(255) | NULL | Payment ID จาก Provider |
| amount | NUMERIC(19,4) | NOT NULL | จำนวนเงิน |
| currency | CHAR(3) | NOT NULL | สกุลเงิน |
| status | ENUM | NOT NULL | PENDING / SUCCEEDED / FAILED / REFUNDED |
| paid_at | TIMESTAMPTZ | NULL | วันที่ชำระ |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

**Security Rules**
- ห้ามเชื่อถือสถานะชำระเงินจาก Client
- ต้องตรวจสอบ Webhook จาก Payment Provider
- ต้องตรวจสอบลายเซ็นและป้องกัน Webhook ซ้ำ
- การเปิดใช้งานสิทธิ์ Premium ต้องอ้างอิงสถานะที่ตรวจสอบแล้วจาก Server

---

### 4.6 System & Security

#### 4.6.1 `user_preferences`

เก็บการตั้งค่าของผู้ใช้งาน

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Preference ID |
| user_id | UUID | FK, UNIQUE | เจ้าของการตั้งค่า |
| language | VARCHAR(10) | DEFAULT th | ภาษา |
| currency | CHAR(3) | DEFAULT THB | สกุลเงินหลัก |
| timezone | VARCHAR(100) | DEFAULT Asia/Bangkok | Timezone |
| date_format | VARCHAR(30) | NULL | รูปแบบวันที่ |
| theme | ENUM | DEFAULT SYSTEM | LIGHT / DARK / SYSTEM |
| notification_settings | JSONB | NULL | ตั้งค่าการแจ้งเตือน |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่สร้าง |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

#### 4.6.2 `audit_logs`

เก็บประวัติการกระทำที่สำคัญในระบบ

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Audit ID |
| user_id | UUID | FK, NULL | ผู้กระทำ |
| action | VARCHAR(100) | NOT NULL | Action |
| entity_type | VARCHAR(100) | NOT NULL | ประเภทข้อมูล |
| entity_id | UUID | NULL | ID ข้อมูล |
| metadata | JSONB | NULL | รายละเอียด |
| ip_address | INET | NULL | IP Address |
| user_agent | TEXT | NULL | Browser / Device |
| created_at | TIMESTAMPTZ | NOT NULL | วันที่กระทำ |

**Examples**
- USER_LOGIN
- USER_LOGOUT
- TRANSACTION_CREATED
- TRANSACTION_UPDATED
- TRANSACTION_DELETED
- TRANSFER_CREATED
- SUBSCRIPTION_UPDATED
- ADMIN_ACTION

ไม่ควรบันทึกรหัสผ่าน Access Token, Refresh Token หรือข้อมูลบัตรชำระเงินลงใน Audit Log

#### 4.6.3 `app_settings`

เก็บการตั้งค่าระดับระบบ

| Column | Type | Constraint | Description |
|---|---|---|---|
| id | UUID | PK | Setting ID |
| key | VARCHAR(100) | UNIQUE | Setting Key |
| value | JSONB | NOT NULL | Setting Value |
| description | TEXT | NULL | รายละเอียด |
| updated_at | TIMESTAMPTZ | NOT NULL | วันที่แก้ไข |

ตัวอย่าง:
- `maintenance_mode`
- `default_currency`
- `default_language`
- `registration_enabled`
- `free_plan_limits`

ห้ามเก็บ Secret Key หรือข้อมูลสำคัญที่ควรอยู่ใน Environment Variables ไว้ในตารางนี้

---

## 5. Enum Definitions

รายการ Enum ที่ใช้ในระบบ

| Enum | Values |
|---|---|
| user_role | USER, ADMIN |
| user_status | ACTIVE, SUSPENDED, DELETED |
| wallet_type | CASH, BANK, E_WALLET, CREDIT_CARD, OTHER |
| transaction_type | INCOME, EXPENSE |
| category_type | INCOME, EXPENSE |
| budget_period | WEEKLY, MONTHLY, YEARLY, CUSTOM |
| savings_goal_status | ACTIVE, COMPLETED, CANCELLED |
| savings_movement_type | CONTRIBUTION, WITHDRAWAL |
| recurring_frequency | DAILY, WEEKLY, MONTHLY, YEARLY |
| recurring_status | ACTIVE, PAUSED, COMPLETED |
| bill_status | PENDING, PAID, OVERDUE, CANCELLED |
| notification_type | BUDGET_ALERT, BILL_REMINDER, SAVINGS_UPDATE, SYSTEM |
| plan_interval | MONTHLY, YEARLY, LIFETIME |
| subscription_status | TRIALING, ACTIVE, PAST_DUE, CANCELLED, EXPIRED |
| payment_status | PENDING, SUCCEEDED, FAILED, REFUNDED |
| theme | LIGHT, DARK, SYSTEM |

---

## 6. Financial Calculation Rules

ส่วนนี้เป็นกฎสำคัญที่สุดของฐานข้อมูล เพราะยอดเงินต้องถูกต้องและตรงกันทุกหน้าของระบบ

### 6.1 Wallet Balance

ยอดคงเหลือใน Wallet คำนวณจาก

```text
Wallet Balance =
Opening Balance
+ Total Income
- Total Expense
+ Transfer In
- Transfer Out
- Savings Contributions
+ Savings Withdrawals
```

โดย:
- Income มาจาก `transactions.type = INCOME`
- Expense มาจาก `transactions.type = EXPENSE`
- Transfer In/Out มาจาก `transfers`
- Savings Contributions/Withdrawals มาจาก `savings_contributions`

ต้องไม่นำ Transaction ที่ถูก Soft Delete หรือ Transfer ที่ถูกยกเลิกมาคำนวณ

### 6.2 Total Income

```text
Total Income = SUM(transactions.amount)
WHERE type = 'INCOME'
AND deleted_at IS NULL
```

### 6.3 Total Expense

```text
Total Expense = SUM(transactions.amount)
WHERE type = 'EXPENSE'
AND deleted_at IS NULL
```

### 6.4 Net Income

```text
Net Income = Total Income - Total Expense
```

ไม่รวม Transfer และ Savings Allocation ในรายรับหรือรายจ่าย

### 6.5 Savings Progress

```text
Savings Progress (%) =
(Total Contributions - Total Withdrawals)
/ Target Amount * 100
```

ต้องกำหนดการป้องกันการหารด้วยศูนย์และไม่แสดงเปอร์เซ็นต์ติดลบผิดพลาด

### 6.6 Budget Usage

```text
Budget Usage (%) =
Total Expense in Budget Period
/ Budget Amount * 100
```

หากเป็น Budget แยก Category ต้องคำนวณจาก Category ที่กำหนดไว้เท่านั้น

### 6.7 Currency Rules

- ห้ามนำยอดเงินต่างสกุลมาบวกกันโดยตรง
- ทุก Wallet มี Currency ของตนเอง
- Dashboard ที่แสดงยอดรวมต้องเลือกสกุลเงินหลักและใช้อัตราแลกเปลี่ยนที่ระบุแหล่งที่มาและเวลา
- MVP รองรับ THB เป็นหลัก และยังไม่รองรับการโอนข้ามสกุลเงิน

---

## 7. Critical Database Constraints

ข้อกำหนดเหล่านี้ต้องบังคับใช้ในฐานข้อมูลหรือผ่าน Transaction ที่ตรวจสอบฝั่ง Server อย่างเคร่งครัด

### 7.1 Amount Validation

```sql
CHECK (amount > 0)
```

ใช้กับ:
- transactions
- transfers
- budgets
- savings_goals
- savings_contributions
- payments

### 7.2 Transfer Validation

```text
from_wallet_id != to_wallet_id
```

ต้องตรวจสอบเพิ่มเติมว่า:
- Wallet ทั้งสองเป็นของ user เดียวกัน
- Currency ตรงกัน
- ยอดเงินเพียงพอตามนโยบายของระบบ

### 7.3 Ownership Validation

ทุกการอ่านหรือแก้ไขข้อมูลทางการเงินต้องตรวจสอบ `user_id` จาก Session ฝั่ง Server

ตัวอย่างแนวคิด:

```sql
SELECT *
FROM transactions
WHERE id = :transaction_id
AND user_id = :authenticated_user_id
AND deleted_at IS NULL;
```

ห้ามใช้ `user_id` ที่ส่งมาจาก Client เป็นหลักฐานยืนยันเจ้าของข้อมูล

### 7.4 Referential Integrity

- Transaction ต้องอ้างอิง Wallet ที่มีอยู่จริง
- Category ต้องเป็นของผู้ใช้หรือเป็น System Category
- Budget Category ต้องเป็น Category ของเจ้าของ Budget
- Savings Contribution ต้องเชื่อมกับ Goal และ Wallet ของผู้ใช้เดียวกัน
- Bill และ Transaction ที่เชื่อมกันต้องเป็นของผู้ใช้เดียวกัน

> Foreign Key ปกติไม่ได้รับประกันว่า Foreign Key หลายตัวจะมีเจ้าของคนเดียวกัน ต้องเพิ่ม Composite Foreign Key, Database Constraint หรือ Server-side validation ตามความเหมาะสม

---

## 8. Index Strategy

เพิ่ม Index สำหรับข้อมูลที่ถูกเรียกใช้งานบ่อย

| Table | Index | Purpose |
|---|---|---|
| users | email | Login |
| accounts | provider_id, account_id | Auth Provider Lookup |
| sessions | token | Session Lookup |
| wallets | user_id, is_active | Wallet List |
| categories | user_id, type | Category Filter |
| transactions | user_id, transaction_date | Transaction History |
| transactions | user_id, wallet_id, transaction_date | Wallet History |
| transactions | user_id, category_id, transaction_date | Category Analytics |
| transfers | user_id, transfer_date | Transfer History |
| budgets | user_id, start_date, end_date | Budget Lookup |
| savings_contributions | savings_goal_id, movement_date | Savings History |
| recurring_transactions | status, next_run_at | Background Job |
| bills | user_id, due_date, status | Bill Reminder |
| notifications | user_id, is_read, created_at | Notification List |
| subscriptions | user_id, status | Subscription Lookup |
| payments | subscription_id, created_at | Payment History |
| audit_logs | user_id, created_at | Audit Lookup |

ควรตรวจสอบ Query ด้วย `EXPLAIN ANALYZE` ก่อนเพิ่ม Index จำนวนมากเกินความจำเป็น

---

## 9. Transaction Management

การดำเนินการที่เกี่ยวข้องกับยอดเงินต้องใช้ Database Transaction เพื่อป้องกันข้อมูลไม่ตรงกัน

### 9.1 Create Transaction

ตัวอย่างกระบวนการเพิ่มรายจ่าย

```text
BEGIN

1. Validate authenticated user
2. Verify wallet ownership
3. Verify category ownership and type
4. Insert transaction
5. Commit

ROLLBACK if any step fails
```

### 9.2 Create Transfer

```text
BEGIN

1. Validate authenticated user
2. Verify source wallet ownership
3. Verify destination wallet ownership
4. Verify source != destination
5. Verify currency is the same
6. Verify sufficient available balance
7. Insert transfer
8. Commit

ROLLBACK if any step fails
```

### 9.3 Pay Bill

```text
BEGIN

1. Verify bill ownership
2. Verify bill status is PENDING or OVERDUE
3. Verify wallet ownership
4. Create expense transaction
5. Update bill status to PAID
6. Link transaction_id to bill
7. Commit

ROLLBACK if any step fails
```

### 9.4 Cancel or Delete Financial Records

- การแก้ไขหรือลบ Transaction ต้องคำนวณยอดเงินใหม่
- การยกเลิก Transfer ต้องตรวจสอบผลกระทบต่อ Wallet ทั้งสอง
- การลบข้อมูลต้องตรวจสอบ Foreign Key ที่เกี่ยวข้อง
- ห้ามลบข้อมูลทางการเงินถาวรโดยไม่มีกระบวนการรองรับ
- การแก้ไขรายการที่มีผลต่อยอดเงินต้องบันทึก Audit Log

---

## 10. Data Security

### 10.1 User Data Isolation

ผู้ใช้สามารถเข้าถึงข้อมูลของตนเองเท่านั้น

ตัวอย่าง:
- User A ไม่สามารถอ่าน Transaction ของ User B
- User A ไม่สามารถแก้ไข Wallet ของ User B
- User A ไม่สามารถเข้าถึงไฟล์แนบของ User B
- User A ไม่สามารถแก้ไข Subscription ของ User B

### 10.2 Server-side Authorization

การตรวจสอบสิทธิ์ต้องทำใน Server Actions, Route Handlers หรือ Service Layer ทุกครั้ง

อย่าพึ่งพา:
- การซ่อนปุ่มใน Frontend
- การตรวจสอบ Role ด้วย Client-side state
- ID ที่ส่งมาจาก Browser
- Middleware เพียงจุดเดียวสำหรับป้องกันการเข้าถึงข้อมูลทั้งหมด

### 10.3 Admin Access

Admin สามารถจัดการ:
- ผู้ใช้งาน
- แพ็กเกจ
- Subscription
- Payment status ที่ผ่านการตรวจสอบ
- System Settings
- Audit Logs ตามสิทธิ์

Admin ไม่ควรเข้าถึงรายละเอียดธุรกรรมส่วนบุคคลโดยอัตโนมัติ

### 10.4 Sensitive Data

- Password ต้อง Hash ก่อนจัดเก็บ หากใช้ระบบ Password Authentication
- OAuth Token ต้องจัดเก็บอย่างปลอดภัย
- Payment Secret ต้องอยู่ใน Environment Variables
- ห้ามบันทึก Password หรือ Token ลง Audit Logs
- จำกัดสิทธิ์ Database User ตามหลัก Least Privilege

---

## 11. Data Lifecycle

### 11.1 Soft Delete

ข้อมูลที่ควรพิจารณาใช้ Soft Delete:
- Transactions
- Transfers
- Wallets
- Categories

การ Soft Delete ต้องมีผลต่อการคำนวณยอดเงินและรายงานอย่างถูกต้อง

### 11.2 Archive

ใช้สำหรับข้อมูลที่ไม่ต้องการให้แสดงในรายการปกติ แต่ยังต้องเก็บประวัติไว้ เช่น Wallet และ Category

### 11.3 Permanent Delete

การลบถาวรควรจำกัดเฉพาะข้อมูลที่:
- ไม่มีข้อมูลทางการเงินอ้างอิง
- ไม่ขัดต่อข้อกำหนดด้านการเก็บรักษาข้อมูล
- ผ่านกระบวนการตรวจสอบและอนุญาตแล้ว

---

## 12. Recommended Seed Data

เมื่อเริ่มระบบควรมีข้อมูลเริ่มต้นดังนี้

### 12.1 Default Income Categories

| Name | Icon |
|---|---|
| เงินเดือน | wallet |
| รายได้เสริม | briefcase |
| ธุรกิจ | building |
| ดอกเบี้ย | trending-up |
| อื่น ๆ | circle-dollar-sign |

### 12.2 Default Expense Categories

| Name | Icon |
|---|---|
| อาหาร | utensils |
| เดินทาง | car |
| ช้อปปิ้ง | shopping-bag |
| ที่อยู่อาศัย | house |
| สุขภาพ | heart-pulse |
| การศึกษา | graduation-cap |
| บันเทิง | gamepad-2 |
| บิลและค่าสาธารณูปโภค | receipt |
| อื่น ๆ | circle-ellipsis |

### 12.3 Default Plans

| Plan | Price | Description |
|---|---:|---|
| Free | 0 THB | ฟังก์ชันพื้นฐาน |
| Pro | กำหนดภายหลัง | ฟังก์ชันขั้นสูง |

ราคาและข้อจำกัดจริงควรกำหนดผ่าน Admin หรือ Seed Configuration ไม่ควร Hardcode กระจายไว้ใน Application

---

## 13. Prisma Implementation Notes

### 13.1 General Rules

- ใช้ `String @db.Uuid` สำหรับ UUID
- ใช้ `Decimal @db.Decimal(19, 4)` สำหรับจำนวนเงิน
- ใช้ `DateTime @db.Timestamptz(6)` สำหรับวันเวลา
- ใช้ `DateTime @db.Date` สำหรับวันที่ที่ไม่มีเวลา
- ใช้ `Json` สำหรับ JSONB
- กำหนด `@relation` ให้ครบทุก Foreign Key
- กำหนด `@@index` สำหรับ Query ที่ใช้งานบ่อย
- ใช้ Prisma Migration แทนการแก้ไข Production Database ด้วยมือ

### 13.2 Example Prisma Model

ตัวอย่าง Model สำหรับ Wallet:

```prisma
model Wallet {
  id             String    @id @default(uuid()) @db.Uuid
  userId         String    @map("user_id") @db.Uuid
  name           String    @db.VarChar(100)
  type           WalletType
  currency       String    @default("THB") @db.Char(3)
  openingBalance Decimal   @default(0) @map("opening_balance") @db.Decimal(19, 4)
  color          String?   @db.VarChar(20)
  icon           String?   @db.VarChar(50)
  isDefault      Boolean   @default(false) @map("is_default")
  isActive       Boolean   @default(true) @map("is_active")
  createdAt      DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt      DateTime  @updatedAt @map("updated_at") @db.Timestamptz(6)
  archivedAt     DateTime? @map("archived_at") @db.Timestamptz(6)

  user         User          @relation(fields: [userId], references: [id])
  transactions Transaction[]

  @@index([userId, isActive])
  @@map("wallets")
}
```

> ตัวอย่างนี้เป็นแนวทางเริ่มต้น ไม่ใช่ Prisma Schema ฉบับสมบูรณ์ของทั้ง 22 ตาราง ต้องสร้าง Model, Enum, Relation และ Constraint ให้ครบก่อน Migration

### 13.3 Money Handling

เมื่อใช้ Prisma Decimal:

```ts
import { Prisma } from "@prisma/client";

const amount = new Prisma.Decimal("1500.50");

const total = new Prisma.Decimal("1000.00").plus(amount);
```

หลีกเลี่ยงการแปลงจำนวนเงินเป็น JavaScript `number` เพื่อคำนวณยอดทางการเงิน เพราะอาจเกิดปัญหา Floating-point precision

---

## 14. Migration Strategy

แนะนำให้แบ่ง Migration ตาม Module

| Migration | Description |
|---|---|
| 001 | Authentication |
| 002 | Finance Core |
| 003 | Financial Planning |
| 004 | Automation |
| 005 | SaaS & Billing |
| 006 | System & Security |
| 007 | Indexes & Constraints |
| 008 | Seed Data |

### Migration Rules

1. ตรวจสอบ Schema ก่อนสร้าง Migration
2. ทดสอบ Migration บน Development Database
3. ตรวจสอบ Foreign Key และ Constraint
4. ทดสอบการ Rollback หรือเตรียม Recovery Plan
5. สำรองข้อมูลก่อน Migration ใน Production
6. ห้ามแก้ไข Migration เก่าที่ถูกนำไปใช้แล้วโดยไม่มีแผนจัดการ

---

## 15. Database Testing Checklist

### Authentication

- [ ] สมัครสมาชิกด้วยอีเมลที่ไม่ซ้ำกันได้
- [ ] ป้องกันอีเมลซ้ำ
- [ ] เชื่อม OAuth Account ได้
- [ ] Session หมดอายุได้ถูกต้อง

### Wallets

- [ ] สร้าง Wallet ได้
- [ ] แก้ไข Wallet ได้
- [ ] Archive Wallet ได้
- [ ] ไม่สามารถเข้าถึง Wallet ของ User อื่นได้

### Transactions

- [ ] สร้างรายรับได้
- [ ] สร้างรายจ่ายได้
- [ ] ปฏิเสธจำนวนเงินที่เป็นศูนย์หรือติดลบ
- [ ] ป้องกันการใช้ Category ผิดประเภท
- [ ] คำนวณยอดเงินถูกต้อง
- [ ] Soft Delete แล้วไม่รวมยอด

### Transfers

- [ ] โอนเงินระหว่าง Wallet ได้
- [ ] ไม่สามารถโอนเข้ากระเป๋าตัวเองได้
- [ ] ไม่สามารถโอนข้ามเจ้าของได้
- [ ] ไม่สามารถโอนข้ามสกุลเงินใน MVP ได้
- [ ] ป้องกันยอดเงินต้นทางไม่เพียงพอ
- [ ] Rollback ได้เมื่อเกิดข้อผิดพลาด

### Budgets & Savings

- [ ] สร้าง Budget ได้
- [ ] คำนวณ Budget Usage ได้
- [ ] สร้าง Savings Goal ได้
- [ ] Contribution เพิ่มยอดเป้าหมายได้
- [ ] Withdrawal ลดความคืบหน้าได้
- [ ] Savings Allocation ไม่ถูกนับเป็น Expense

### Automation

- [ ] Recurring Job ไม่สร้าง Transaction ซ้ำ
- [ ] Bill ชำระแล้วเชื่อม Transaction ได้
- [ ] Bill ไม่สามารถชำระซ้ำโดยไม่ตั้งใจ
- [ ] Notification แสดงเฉพาะของผู้ใช้ที่เป็นเจ้าของ

### SaaS

- [ ] Subscription เชื่อมกับ User และ Plan ถูกต้อง
- [ ] Payment Webhook ตรวจสอบความถูกต้องได้
- [ ] Webhook ซ้ำไม่ทำให้เกิดการชำระเงินซ้ำ
- [ ] สิทธิ์ Premium ตรวจสอบจาก Server

---

## 16. MVP Database Scope

แม้จะออกแบบรองรับ 22 ตาราง แต่ไม่จำเป็นต้องสร้างทุกตารางพร้อมกัน

### Phase 1 — Core Finance

- [ ] users
- [ ] accounts
- [ ] sessions
- [ ] verifications
- [ ] wallets
- [ ] categories
- [ ] transactions
- [ ] transfers
- [ ] user_preferences

### Phase 2 — Financial Planning

- [ ] budgets
- [ ] budget_categories
- [ ] savings_goals
- [ ] savings_contributions
- [ ] transaction_attachments

### Phase 3 — Automation

- [ ] recurring_transactions
- [ ] bills
- [ ] notifications

### Phase 4 — SaaS

- [ ] plans
- [ ] subscriptions
- [ ] payments

### Phase 5 — Administration & Security

- [ ] audit_logs
- [ ] app_settings

---

## 17. Important Design Decisions

| Decision | Selected Approach | Reason |
|---|---|---|
| Database | PostgreSQL | รองรับ Relational Data และ JSONB |
| Primary Key | UUID | เหมาะกับระบบ SaaS |
| Money Type | NUMERIC(19,4) | ป้องกันปัญหาความแม่นยำ |
| Transaction Type | INCOME / EXPENSE | แยกจาก Transfer |
| Transfer | Dedicated Table | ป้องกันการนับเป็นรายรับ/รายจ่าย |
| Wallet Balance | Ledger Calculation | ใช้ข้อมูลรายการเป็นแหล่งอ้างอิง |
| User Isolation | Server-side Ownership Validation | ป้องกันการเข้าถึงข้อมูลข้ามบัญชี |
| Delete Strategy | Soft Delete / Archive | รักษาประวัติทางการเงิน |
| Timezone | UTC Storage | รองรับผู้ใช้หลายพื้นที่ |
| ORM | Prisma | จัดการ Schema และ Migration |

---

## 18. Open Decisions Before Production

รายการต่อไปนี้ต้องตัดสินใจก่อนเปิดใช้งานจริง

1. **Negative Balance:** อนุญาตให้ Wallet มียอดติดลบหรือไม่
2. **Credit Card:** จะจัดการยอดหนี้บัตรเครดิตและการชำระบัตรอย่างไร
3. **Multi-currency:** จะรองรับการแปลงสกุลเงินและเก็บอัตราแลกเปลี่ยนอย่างไร
4. **Savings Model:** เงินออมเป็นเพียงการจัดสรรในแอป หรือเชื่อมกับบัญชีเงินจริง
5. **Transaction Editing:** อนุญาตให้แก้ไขรายการย้อนหลังได้แค่ไหน
6. **Data Retention:** ต้องเก็บข้อมูลทางการเงินไว้นานเท่าใด
7. **Subscription Provider:** เลือก Payment Provider สำหรับประเทศไทย
8. **Recurring Schedule:** กำหนดพฤติกรรมวันที่ไม่มีในเดือน เช่น วันที่ 31 ของเดือนอย่างไร

---

## 19. Definition of Done

ถือว่า Database Design พร้อมสำหรับการพัฒนาเมื่อ:

- [ ] ตารางหลักทั้งหมดมี Schema ชัดเจน
- [ ] Primary Key และ Foreign Key ครบถ้วน
- [ ] Unique และ Check Constraints สำคัญถูกกำหนด
- [ ] User Data Isolation ผ่านการทดสอบ
- [ ] Money Calculation ถูกต้อง
- [ ] Transfer ทำงานแบบ Atomic
- [ ] Recurring Job ป้องกันการสร้างข้อมูลซ้ำ
- [ ] Prisma Schema ผ่าน Validation
- [ ] Migration ทำงานบน Development Database ได้
- [ ] Seed Data พร้อมใช้งาน
- [ ] มีแผน Backup และ Recovery

---

**Document Status:** DATABASE.md v1.0 — Draft

**Next Document:** `USER-FLOW.md`

เอกสารถัดไปจะอธิบายขั้นตอนการใช้งานของ Guest, User และ Admin ตั้งแต่เข้าสู่ระบบจนถึงการจัดการข้อมูลทางการเงิน