# API-SPEC.md

# Personal Finance Management SaaS — API Specification

**Version:** 1.0  
**Status:** Draft  
**Last Updated:** 2026-12-25  
**API Style:** REST API  
**Base Path:** `/api/v1`  
**Primary Language:** TypeScript  
**Database:** PostgreSQL + Prisma ORM  
**Authentication:** Better Auth  
**Validation:** Zod  
**Currency:** THB (Default)  
**Timezone:** Asia/Bangkok (Default)

---

## 1. Overview

เอกสารนี้กำหนดมาตรฐาน API สำหรับ Personal Finance Management System ซึ่งเป็นระบบบริหารจัดการการเงินส่วนบุคคลในรูปแบบ SaaS

API ทำหน้าที่เป็นตัวกลางระหว่าง Frontend และ Database โดยต้องรองรับการจัดการข้อมูลทางการเงิน การตรวจสอบสิทธิ์ การวิเคราะห์ข้อมูล และระบบสมาชิกแบบ Subscription

### 1.1 Architecture

```text
Client (Browser)
      |
      v
Next.js App Router
      |
      v
API Routes (/api/v1)
      |
      v
Authentication & Authorization
      |
      v
Zod Validation
      |
      v
Business Logic / Service Layer
      |
      v
Prisma ORM
      |
      v
PostgreSQL
```

### 1.2 API Design Principles

- ใช้ RESTful API conventions
- ใช้ JSON เป็นรูปแบบข้อมูลหลัก
- ใช้ HTTP Status Codes ให้ถูกต้อง
- ใช้ Zod ตรวจสอบ Request ทุกครั้ง
- ตรวจสอบ Authentication และ Authorization ฝั่ง Server
- ใช้ User ID จาก Session เท่านั้น ไม่เชื่อถือ User ID จาก Client
- จำกัดการเข้าถึงข้อมูลตามเจ้าของข้อมูล
- ใช้ Database Transaction กับการดำเนินการทางการเงินที่เกี่ยวข้องหลายตาราง
- ใช้ Decimal สำหรับจำนวนเงิน
- ใช้ Pagination กับรายการข้อมูลที่มีจำนวนมาก
- รองรับ Idempotency สำหรับการสร้างรายการที่มีความเสี่ยงต่อการทำซ้ำ

---

## 2. API Conventions

### 2.1 Base URL

Development:

```text
http://localhost:3000/api/v1
```

Production:

```text
https://your-domain.com/api/v1
```

### 2.2 HTTP Methods

| Method | Purpose |
|---|---|
| GET | อ่านข้อมูล |
| POST | สร้างข้อมูล |
| PATCH | แก้ไขข้อมูลบางส่วน |
| PUT | แทนที่ข้อมูลทั้งหมด |
| DELETE | ลบข้อมูล |

### 2.3 Resource Naming

- ใช้ชื่อ Resource แบบพหูพจน์
- ใช้ kebab-case สำหรับชื่อที่มีหลายคำ
- ใช้ Path Parameter สำหรับ Resource ID
- ใช้ Query Parameter สำหรับการค้นหา กรอง และแบ่งหน้า

ตัวอย่าง:

```text
GET    /api/v1/transactions
GET    /api/v1/transactions/{id}
POST   /api/v1/transactions
PATCH  /api/v1/transactions/{id}
DELETE /api/v1/transactions/{id}
```

### 2.4 Response Format

**Success Response**

```json
{
  "success": true,
  "data": {
    "id": "transaction_123",
    "type": "EXPENSE",
    "amount": "250.00",
    "currency": "THB"
  },
  "meta": null
}
```

**List Response**

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

**Error Response**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "ข้อมูลไม่ถูกต้อง",
    "details": [
      {
        "field": "amount",
        "message": "จำนวนเงินต้องมากกว่า 0"
      }
    ]
  }
}
```

### 2.5 HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

### 2.6 Data Format

| Field | Format | Example |
|---|---|---|
| ID | String / CUID | `cm123abc...` |
| Amount | Decimal String | `"1500.50"` |
| Currency | ISO 4217 | `THB` |
| Date | ISO 8601 | `2026-12-25T10:00:00.000Z` |
| Date only | `YYYY-MM-DD` | `2026-12-25` |
| Boolean | Boolean | `true` |
| Enum | UPPER_SNAKE_CASE | `EXPENSE` |

**ข้อกำหนดสำคัญ:** จำนวนเงินต้องส่งและรับเป็น Decimal String เพื่อหลีกเลี่ยงความคลาดเคลื่อนจาก JavaScript floating-point arithmetic

---

## 3. Authentication & Authorization

### 3.1 Authentication Strategy

ใช้ Better Auth จัดการ Authentication และ Session

API ต้องตรวจสอบ Session ฝั่ง Server ก่อนดำเนินการกับข้อมูลส่วนบุคคล

### 3.2 Authentication Endpoints

ใช้ Route ที่ Better Auth จัดเตรียมไว้ผ่าน `/api/auth/[...all]` สำหรับ Sign up, Sign in, Sign out และ Session แทนการสร้างระบบ Authentication ซ้ำซ้อน

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/auth/get-session` | ตรวจสอบ Session | Public |
| POST | `/api/auth/sign-up/email` | สมัครสมาชิกด้วยอีเมล | Public |
| POST | `/api/auth/sign-in/email` | เข้าสู่ระบบด้วยอีเมล | Public |
| POST | `/api/auth/sign-in/social` | เข้าสู่ระบบด้วย OAuth Provider | Public |
| POST | `/api/auth/sign-out` | ออกจากระบบ | Authenticated |

### 3.3 User Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/users/me` | ดูข้อมูลผู้ใช้ปัจจุบัน | User |
| PATCH | `/users/me` | แก้ไขข้อมูลส่วนตัว | User |
| DELETE | `/users/me` | ขอปิดบัญชี/ลบบัญชี | User |

### 3.4 Authorization Rules

| Role | Permission |
|---|---|
| Guest | อ่านข้อมูล Public และสมัครสมาชิก |
| User | จัดการข้อมูลทางการเงินของตนเอง |
| Admin | จัดการข้อมูลระบบและผู้ใช้งานตามสิทธิ์ |
| Super Admin | จัดการ Admin และการตั้งค่าระดับสูง (ถ้ามี) |

**Security Rules**

1. ทุก Endpoint ที่เข้าถึงข้อมูลส่วนบุคคลต้องตรวจสอบ Session
2. ใช้ `session.user.id` เป็นเจ้าของข้อมูล
3. ห้ามเชื่อถือ `userId` ที่ส่งมาจาก Client
4. ทุก Query ที่อ่านหรือแก้ไขข้อมูลส่วนบุคคลต้องมีเงื่อนไขเจ้าของข้อมูล
5. Admin ไม่สามารถอ่านรายละเอียดธุรกรรมส่วนตัวของ User โดยอัตโนมัติ
6. การเปลี่ยน Role ต้องเป็นการดำเนินการฝั่ง Server ที่มีสิทธิ์เฉพาะ
7. การลบบัญชีต้องมีขั้นตอนยืนยันและจัดการข้อมูลที่เกี่ยวข้องอย่างปลอดภัย

---

## 4. API Modules

### 4.1 User Profile API

จัดการข้อมูลบัญชีและการตั้งค่าของผู้ใช้งาน

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me` | ดู Profile |
| PATCH | `/users/me` | แก้ไข Profile |
| GET | `/users/me/preferences` | ดู Preferences |
| PATCH | `/users/me/preferences` | แก้ไข Preferences |

**GET `/users/me`**

Response:

```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "Example User",
    "email": "user@example.com",
    "image": null,
    "role": "USER",
    "createdAt": "2026-12-25T10:00:00.000Z"
  }
}
```

**PATCH `/users/me`**

Request:

```json
{
  "name": "New Name",
  "image": "https://example.com/avatar.png"
}
```

ข้อกำหนด:
- Email และ Role ไม่สามารถแก้ไขผ่าน Endpoint นี้
- ต้องตรวจสอบความถูกต้องของ URL รูปภาพ
- ไม่เปิดเผยข้อมูลภายในหรือข้อมูลลับของผู้ใช้

---

### 4.2 Dashboard API

รวบรวมข้อมูลภาพรวมทางการเงินเพื่อแสดงบน Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/summary` | สรุปยอดเงิน |
| GET | `/dashboard/cash-flow` | กระแสเงินสด |
| GET | `/dashboard/recent-transactions` | รายการล่าสุด |
| GET | `/dashboard/expense-breakdown` | สัดส่วนรายจ่าย |
| GET | `/dashboard/budget-overview` | ภาพรวมงบประมาณ |
| GET | `/dashboard/savings-overview` | ภาพรวมเงินออม |

**GET `/dashboard/summary`**

Query Parameters:

| Parameter | Type | Required | Description |
|---|---|---|---|
| startDate | Date | No | วันเริ่มต้น |
| endDate | Date | No | วันสิ้นสุด |
| walletId | String | No | กรองตาม Wallet |

Request:

```text
GET /api/v1/dashboard/summary?startDate=2026-12-01&endDate=2026-12-31
```

Response:

```json
{
  "success": true,
  "data": {
    "totalBalance": "25000.00",
    "totalIncome": "18000.00",
    "totalExpense": "12000.00",
    "netCashFlow": "6000.00",
    "currency": "THB",
    "period": {
      "startDate": "2026-12-01",
      "endDate": "2026-12-31"
    }
  }
}
```

**Business Rules**
- ยอดเงินคงเหลือคำนวณจากทุก Wallet ที่ยังใช้งาน
- รายรับและรายจ่ายต้องอิงช่วงวันที่ที่เลือก
- Transfer ไม่ถือเป็นรายรับหรือรายจ่าย
- ไม่รวมข้อมูลของ User คนอื่น

---

### 4.3 Transactions API

จัดการรายการรายรับ รายจ่าย และการโอนเงิน

#### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions` | รายการธุรกรรมทั้งหมด |
| GET | `/transactions/{id}` | รายละเอียดธุรกรรม |
| POST | `/transactions` | สร้างธุรกรรม |
| PATCH | `/transactions/{id}` | แก้ไขธุรกรรม |
| DELETE | `/transactions/{id}` | ลบธุรกรรม |

#### GET `/transactions`

Query Parameters:

| Parameter | Type | Description |
|---|---|---|
| page | Integer | หน้าที่ต้องการ |
| limit | Integer | จำนวนต่อหน้า |
| type | Enum | INCOME / EXPENSE / TRANSFER |
| walletId | String | Wallet |
| categoryId | String | Category |
| startDate | Date | วันเริ่มต้น |
| endDate | Date | วันสิ้นสุด |
| minAmount | Decimal | จำนวนเงินขั้นต่ำ |
| maxAmount | Decimal | จำนวนเงินสูงสุด |
| search | String | ค้นหาคำอธิบาย |
| sortBy | String | date / amount / createdAt |
| sortOrder | String | asc / desc |

ตัวอย่าง:

```text
GET /api/v1/transactions?page=1&limit=20&type=EXPENSE&startDate=2026-12-01&endDate=2026-12-31&sortBy=date&sortOrder=desc
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "txn_001",
      "type": "EXPENSE",
      "amount": "250.00",
      "description": "Lunch",
      "date": "2026-12-25",
      "wallet": {
        "id": "wallet_001",
        "name": "Cash"
      },
      "category": {
        "id": "cat_001",
        "name": "Food",
        "color": "#16A34A"
      },
      "createdAt": "2026-12-25T10:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### POST `/transactions`

Request — Income:

```json
{
  "type": "INCOME",
  "amount": "25000.00",
  "description": "Monthly Salary",
  "date": "2026-12-25",
  "walletId": "wallet_001",
  "categoryId": "cat_001",
  "note": "December salary"
}
```

Request — Expense:

```json
{
  "type": "EXPENSE",
  "amount": "250.00",
  "description": "Lunch",
  "date": "2026-12-25",
  "walletId": "wallet_001",
  "categoryId": "cat_002",
  "note": "Lunch with friends"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "txn_002",
    "type": "EXPENSE",
    "amount": "250.00",
    "description": "Lunch",
    "date": "2026-12-25",
    "walletId": "wallet_001",
    "categoryId": "cat_002"
  }
}
```

#### PATCH `/transactions/{id}`

Request:

```json
{
  "amount": "300.00",
  "description": "Lunch and drinks",
  "categoryId": "cat_003"
}
```

ข้อกำหนด:
- ตรวจสอบว่า Transaction เป็นของผู้ใช้ปัจจุบัน
- ตรวจสอบ Wallet และ Category ว่าเป็นของผู้ใช้หรือเป็น System Category ที่อนุญาต
- ไม่อนุญาตให้เปลี่ยนประเภท Transaction ผ่าน PATCH ทั่วไป
- หากต้องเปลี่ยนประเภท ให้ใช้ขั้นตอนเฉพาะที่ตรวจสอบผลกระทบต่อยอดเงิน
- การแก้ไขข้อมูลต้องทำให้ยอด Wallet และรายงานสอดคล้องกับข้อมูลล่าสุด

#### DELETE `/transactions/{id}`

ลบ Transaction โดยตรวจสอบเจ้าของข้อมูลก่อนเสมอ

หากมี Attachment หรือข้อมูลที่เกี่ยวข้อง ต้องจัดการความสัมพันธ์ให้ถูกต้องตามนโยบายการลบข้อมูล

---

### 4.4 Transfers API

จัดการการโอนเงินระหว่าง Wallet

| Method | Endpoint | Description |
|---|---|---|
| GET | `/transfers` | รายการโอนเงิน |
| GET | `/transfers/{id}` | รายละเอียดการโอน |
| POST | `/transfers` | สร้างการโอน |
| DELETE | `/transfers/{id}` | ยกเลิก/ลบการโอน |

**POST `/transfers`**

Request:

```json
{
  "fromWalletId": "wallet_001",
  "toWalletId": "wallet_002",
  "amount": "1000.00",
  "date": "2026-12-25",
  "description": "Transfer to savings",
  "note": "Monthly saving"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "transfer_001",
    "fromWalletId": "wallet_001",
    "toWalletId": "wallet_002",
    "amount": "1000.00",
    "date": "2026-12-25"
  }
}
```

**Business Rules**
1. Source Wallet และ Destination Wallet ต้องแตกต่างกัน
2. Wallet ทั้งสองต้องเป็นของ User คนเดียวกัน
3. จำนวนเงินต้องมากกว่า 0
4. ทั้งสอง Wallet ต้องใช้สกุลเงินเดียวกันใน MVP
5. การโอนต้องทำงานแบบ Atomic Database Transaction
6. หากขั้นตอนใดล้มเหลว ต้อง Rollback ทั้งหมด
7. การโอนไม่สร้างรายรับหรือรายจ่าย
8. ต้องป้องกันการส่ง Request ซ้ำ
9. การลบ Transfer ต้องย้อนผลกระทบต่อยอด Wallet อย่างถูกต้อง

---

### 4.5 Wallets API

จัดการบัญชีหรือกระเป๋าเงิน

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wallets` | รายการ Wallet |
| GET | `/wallets/{id}` | รายละเอียด Wallet |
| POST | `/wallets` | สร้าง Wallet |
| PATCH | `/wallets/{id}` | แก้ไข Wallet |
| DELETE | `/wallets/{id}` | ปิดใช้งาน/ลบ Wallet |
| GET | `/wallets/{id}/balance` | ดูยอดคงเหลือ |
| GET | `/wallets/{id}/transactions` | รายการธุรกรรมของ Wallet |

**POST `/wallets`**

Request:

```json
{
  "name": "My Bank",
  "type": "BANK",
  "initialBalance": "10000.00",
  "currency": "THB",
  "color": "#166534",
  "icon": "landmark"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "wallet_003",
    "name": "My Bank",
    "type": "BANK",
    "balance": "10000.00",
    "currency": "THB"
  }
}
```

**Wallet Types**

```text
CASH
BANK
E_WALLET
CREDIT_CARD
INVESTMENT
OTHER
```

**Business Rules**
- Wallet ต้องมีเจ้าของข้อมูล
- Initial Balance ต้องถูกจัดการเป็นยอดตั้งต้น ไม่ใช่รายรับในรายงาน
- Wallet ที่มีธุรกรรมแล้วไม่ควรถูก Hard Delete
- การปิด Wallet ต้องไม่ทำให้ประวัติธุรกรรมเสียหาย
- การอ่าน Balance ต้องใช้ข้อมูลที่ถูกต้องตามรายการธุรกรรม

**Balance Formula**

```text
Balance =
Initial Balance
+ Income
- Expense
+ Transfer In
- Transfer Out
```

---

### 4.6 Categories API

จัดการหมวดหมู่รายรับและรายจ่าย

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | รายการ Category |
| GET | `/categories/{id}` | รายละเอียด Category |
| POST | `/categories` | สร้าง Category |
| PATCH | `/categories/{id}` | แก้ไข Category |
| DELETE | `/categories/{id}` | ลบ Category |

**GET `/categories`**

Query:

```text
GET /api/v1/categories?type=EXPENSE
```

**POST `/categories`**

Request:

```json
{
  "name": "Food",
  "type": "EXPENSE",
  "icon": "utensils",
  "color": "#16A34A"
}
```

**Category Types**

```text
INCOME
EXPENSE
```

**Business Rules**
- User สามารถสร้าง Category ส่วนตัวได้
- รองรับ System Categories ตามการออกแบบ Database
- Category ที่ถูกใช้งานแล้วไม่ควรลบแบบทำลายประวัติ
- Category ต้องมีประเภทที่สอดคล้องกับ Transaction
- ห้ามใช้ Category ประเภท EXPENSE กับ Transaction ประเภท INCOME

---

### 4.7 Budgets API

จัดการงบประมาณรายจ่าย

| Method | Endpoint | Description |
|---|---|---|
| GET | `/budgets` | รายการ Budget |
| GET | `/budgets/{id}` | รายละเอียด Budget |
| POST | `/budgets` | สร้าง Budget |
| PATCH | `/budgets/{id}` | แก้ไข Budget |
| DELETE | `/budgets/{id}` | ลบ Budget |
| GET | `/budgets/{id}/summary` | สรุปการใช้งบ |

**POST `/budgets`**

Request:

```json
{
  "name": "Monthly Food Budget",
  "amount": "5000.00",
  "period": "MONTHLY",
  "startDate": "2026-12-01",
  "endDate": "2026-12-31",
  "categoryIds": [
    "cat_001",
    "cat_002"
  ],
  "alertThreshold": 80
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "budget_001",
    "name": "Monthly Food Budget",
    "amount": "5000.00",
    "spent": "1500.00",
    "remaining": "3500.00",
    "percentageUsed": 30
  }
}
```

**Budget Periods**

```text
WEEKLY
MONTHLY
YEARLY
CUSTOM
```

**Business Rules**
- Budget เป็นข้อมูลเฉพาะของ User
- รายจ่ายที่เข้าเงื่อนไขเท่านั้นที่นำมาคำนวณ
- Transfer ไม่ถูกนับเป็นรายจ่าย
- ต้องคำนวณตามช่วงวันที่และ Timezone ของผู้ใช้
- ห้ามใช้ Transaction ซ้ำในการคำนวณยอดใช้จ่าย
- Alert Threshold ใช้สำหรับแจ้งเตือนตามเปอร์เซ็นต์ที่กำหนด

---

### 4.8 Savings Goals API

จัดการเป้าหมายการออมเงิน

| Method | Endpoint | Description |
|---|---|---|
| GET | `/savings-goals` | รายการเป้าหมาย |
| GET | `/savings-goals/{id}` | รายละเอียดเป้าหมาย |
| POST | `/savings-goals` | สร้างเป้าหมาย |
| PATCH | `/savings-goals/{id}` | แก้ไขเป้าหมาย |
| DELETE | `/savings-goals/{id}` | ลบเป้าหมาย |
| GET | `/savings-goals/{id}/contributions` | ประวัติการออม |
| POST | `/savings-goals/{id}/contributions` | เพิ่มเงินออม |
| DELETE | `/savings-goals/{id}/contributions/{contributionId}` | ยกเลิกเงินออม |

**POST `/savings-goals`**

Request:

```json
{
  "name": "Emergency Fund",
  "targetAmount": "30000.00",
  "currentAmount": "0.00",
  "targetDate": "2027-12-31",
  "icon": "piggy-bank",
  "color": "#16A34A"
}
```

**POST `/savings-goals/{id}/contributions`**

Request:

```json
{
  "amount": "1000.00",
  "date": "2026-12-25",
  "walletId": "wallet_001",
  "note": "Monthly contribution"
}
```

**Business Rules**
- Savings Goal เป็นข้อมูลของ User
- Contribution ต้องสัมพันธ์กับ Savings Goal ที่เป็นของ User
- หากผูกกับ Wallet ต้องตรวจสอบเจ้าของ Wallet และยอดเงินตามนโยบายที่กำหนด
- การเพิ่ม Contribution ต้องไม่ถูกนับเป็น Expense โดยอัตโนมัติ
- การยกเลิก Contribution ต้องปรับยอดเงินออมและยอด Wallet ให้ถูกต้อง
- หากระบบรองรับการถอนเงิน ต้องกำหนด Workflow แยกต่างหาก

---

### 4.9 Recurring Transactions API

จัดการรายการรายรับและรายจ่ายที่เกิดซ้ำ

| Method | Endpoint | Description |
|---|---|---|
| GET | `/recurring-transactions` | รายการทั้งหมด |
| GET | `/recurring-transactions/{id}` | รายละเอียด |
| POST | `/recurring-transactions` | สร้างรายการ |
| PATCH | `/recurring-transactions/{id}` | แก้ไขรายการ |
| DELETE | `/recurring-transactions/{id}` | ปิด/ลบรายการ |

**POST `/recurring-transactions`**

Request:

```json
{
  "type": "EXPENSE",
  "amount": "1200.00",
  "description": "Monthly Internet",
  "walletId": "wallet_001",
  "categoryId": "cat_003",
  "frequency": "MONTHLY",
  "interval": 1,
  "startDate": "2027-01-01",
  "endDate": null,
  "nextRunAt": "2027-01-01",
  "isActive": true
}
```

**Frequency**

```text
DAILY
WEEKLY
MONTHLY
YEARLY
CUSTOM
```

**Business Rules**
- ต้องมี Background Job สำหรับประมวลผล
- ต้องป้องกันการสร้าง Transaction ซ้ำ
- การสร้าง Transaction ต้องสัมพันธ์กับ Recurring Rule
- Job ต้องมี Idempotency Key หรือ Unique Constraint ที่ป้องกันการทำซ้ำ
- เมื่อแก้ไข Recurring Rule ต้องกำหนดว่าจะมีผลกับรายการที่สร้างไปแล้วหรือไม่
- การปิด Rule ไม่ควรลบประวัติเดิม

---

### 4.10 Bills API

จัดการบิลและกำหนดวันชำระ

| Method | Endpoint | Description |
|---|---|---|
| GET | `/bills` | รายการบิล |
| GET | `/bills/{id}` | รายละเอียด |
| POST | `/bills` | สร้างบิล |
| PATCH | `/bills/{id}` | แก้ไขบิล |
| DELETE | `/bills/{id}` | ลบบิล |
| POST | `/bills/{id}/pay` | บันทึกการชำระเงิน |

**POST `/bills`**

Request:

```json
{
  "name": "Electricity Bill",
  "amount": "850.00",
  "dueDate": "2027-01-05",
  "walletId": "wallet_001",
  "categoryId": "cat_004",
  "isRecurring": false
}
```

**POST `/bills/{id}/pay`**

Request:

```json
{
  "walletId": "wallet_001",
  "paidAmount": "850.00",
  "paidAt": "2027-01-05"
}
```

**Business Rules**
- Bill ต้องเป็นของ User
- บันทึกการชำระเงินต้องสร้าง Expense Transaction ที่สัมพันธ์กับ Bill
- การจ่ายบิลต้องทำงานแบบ Atomic
- ป้องกันการจ่ายบิลซ้ำ
- ต้องกำหนดสถานะ เช่น PENDING, PAID, OVERDUE, CANCELLED
- การแก้ไขยอดหรือยกเลิกบิลที่ชำระแล้วต้องใช้ Workflow ที่ป้องกันข้อมูลการเงินไม่ตรงกัน

---

### 4.11 Analytics API

วิเคราะห์ข้อมูลรายรับ รายจ่าย และแนวโน้มทางการเงิน

| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/overview` | ภาพรวม |
| GET | `/analytics/income-expense` | เปรียบเทียบรายรับรายจ่าย |
| GET | `/analytics/expenses-by-category` | รายจ่ายตามหมวดหมู่ |
| GET | `/analytics/income-by-category` | รายรับตามหมวดหมู่ |
| GET | `/analytics/cash-flow` | กระแสเงินสด |
| GET | `/analytics/trends` | แนวโน้ม |
| GET | `/analytics/net-worth` | มูลค่าทรัพย์สินสุทธิ (เมื่อรองรับ) |

**GET `/analytics/income-expense`**

Query:

```text
GET /api/v1/analytics/income-expense?period=MONTHLY&year=2026
```

Response:

```json
{
  "success": true,
  "data": {
    "currency": "THB",
    "period": "MONTHLY",
    "items": [
      {
        "label": "January",
        "income": "25000.00",
        "expense": "12000.00",
        "net": "13000.00"
      },
      {
        "label": "February",
        "income": "28000.00",
        "expense": "15000.00",
        "net": "13000.00"
      }
    ]
  }
}
```

**Analytics Rules**
- คำนวณข้อมูลจาก Transaction ที่เป็นของ User
- Transfer ต้องไม่ถูกนับเป็นรายรับหรือรายจ่าย
- ต้องรองรับช่วงวันที่ที่กำหนด
- ต้องรองรับ Timezone ของผู้ใช้
- ห้ามรวมข้อมูลข้ามสกุลเงินโดยไม่มี Conversion Rule
- ตัวเลขต้องเป็น Decimal ที่ถูกต้องก่อนนำไปแสดงผล

---

### 4.12 Notifications API

จัดการการแจ้งเตือน

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | รายการแจ้งเตือน |
| GET | `/notifications/unread-count` | จำนวนที่ยังไม่อ่าน |
| PATCH | `/notifications/{id}/read` | ทำเครื่องหมายว่าอ่านแล้ว |
| PATCH | `/notifications/read-all` | อ่านทั้งหมด |
| DELETE | `/notifications/{id}` | ลบการแจ้งเตือน |

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "notification_001",
      "type": "BUDGET_WARNING",
      "title": "Budget Warning",
      "message": "You have used 80% of your food budget.",
      "isRead": false,
      "createdAt": "2026-12-25T10:00:00.000Z"
    }
  ]
}
```

**Business Rules**
- Notification ต้องเป็นของ User
- User อ่านหรือแก้ไข Notification ของคนอื่นไม่ได้
- การส่ง Notification ต้องไม่ทำให้ Business Transaction หลักล้มเหลว
- รองรับการแจ้งเตือนผ่าน In-App และ Email ตามการตั้งค่า

---

### 4.13 Subscription API

จัดการแพ็กเกจและการสมัครสมาชิก

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/plans` | ดูแพ็กเกจ | Public |
| GET | `/subscriptions/me` | ดูสถานะสมาชิก | User |
| POST | `/subscriptions/checkout` | เริ่มชำระเงิน | User |
| POST | `/subscriptions/cancel` | ยกเลิกสมาชิก | User |
| POST | `/subscriptions/portal` | จัดการ Billing Portal | User |
| GET | `/payments/history` | ประวัติการชำระเงิน | User |

**POST `/subscriptions/checkout`**

Request:

```json
{
  "planId": "plan_pro",
  "billingCycle": "MONTHLY",
  "provider": "OMISE",
  "successUrl": "https://your-domain.com/billing/success",
  "cancelUrl": "https://your-domain.com/billing/cancel"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "checkoutUrl": "https://payment-provider.example/checkout",
    "sessionId": "checkout_123"
  }
}
```

**POST `/subscriptions/cancel`**

Request:

```json
{
  "cancelAtPeriodEnd": true
}
```

**Subscription Rules**
- ตรวจสอบ Plan และ Entitlement จาก Server
- Client ห้ามกำหนดสถานะ Subscription เอง
- การเปลี่ยนสถานะต้องอ้างอิงผลจาก Payment Provider
- ต้องตรวจสอบ Webhook Signature
- Webhook ต้องรองรับการส่งซ้ำ
- เก็บประวัติการชำระเงิน
- ห้ามเปิดใช้งาน Premium ก่อนตรวจสอบการชำระเงินสำเร็จ
- ไม่บันทึก Secret Key หรือข้อมูลบัตรเครดิตลง Database โดยไม่จำเป็น

---

### 4.14 Admin API

จัดการระบบ SaaS โดยจำกัดสิทธิ์ตาม Role

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/admin/dashboard` | ภาพรวมระบบ | Admin |
| GET | `/admin/users` | รายชื่อผู้ใช้งาน | Admin |
| GET | `/admin/users/{id}` | รายละเอียดบัญชี | Admin |
| PATCH | `/admin/users/{id}/status` | ระงับ/เปิดใช้งาน | Admin |
| GET | `/admin/plans` | รายการแพ็กเกจ | Admin |
| POST | `/admin/plans` | สร้างแพ็กเกจ | Admin |
| PATCH | `/admin/plans/{id}` | แก้ไขแพ็กเกจ | Admin |
| GET | `/admin/subscriptions` | รายการ Subscription | Admin |
| GET | `/admin/payments` | รายการชำระเงิน | Admin |
| GET | `/admin/audit-logs` | ประวัติการดำเนินการ | Admin |
| GET | `/admin/settings` | ตั้งค่าระบบ | Admin |
| PATCH | `/admin/settings` | แก้ไขการตั้งค่าระบบ | Admin |

**Admin Security Rules**
- Admin ต้องผ่าน Role Authorization
- Admin Dashboard แสดงข้อมูลเชิงสถิติที่ไม่เปิดเผยข้อมูลส่วนตัวเกินความจำเป็น
- ห้ามอ่าน Transaction ส่วนบุคคลของ User โดยไม่มีสิทธิ์และเหตุผลที่ได้รับอนุญาต
- การเปลี่ยนแปลงสำคัญต้องบันทึก Audit Log
- การเปลี่ยนสถานะบัญชีต้องบันทึกผู้ดำเนินการและเหตุผล
- ห้ามส่ง Password Hash, Session Token หรือ Secret Key ใน Response

---

### 4.15 Webhooks API

รับ Event จาก External Services

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/webhooks/payment` | Payment Webhook | Provider Signature |
| POST | `/webhooks/subscription` | Subscription Event | Provider Signature |

**Webhook Rules**
1. ตรวจสอบ Signature ด้วย Raw Request Body ตามข้อกำหนด Provider
2. ไม่เชื่อถือ Payload ที่ไม่ได้ผ่านการตรวจสอบ
3. บันทึก Event ID เพื่อป้องกันการประมวลผลซ้ำ
4. ประมวลผลแบบ Idempotent
5. ตอบกลับ HTTP Status ที่ Provider กำหนด
6. ไม่เปิดเผยข้อมูลภายในผ่าน Response
7. รองรับการ Retry และการตรวจสอบ Event ที่ล้มเหลว

---

## 5. Validation Rules

ทุก Request ที่รับข้อมูลจาก Client ต้องผ่าน Zod Validation

### 5.1 Common Validation

| Field | Rule |
|---|---|
| name | String, 1–100 characters |
| description | String, max 500 characters |
| amount | Positive Decimal String |
| date | Valid date |
| email | Valid email |
| currency | Supported ISO 4217 code |
| color | Valid HEX color |
| page | Integer, minimum 1 |
| limit | Integer, minimum 1, maximum 100 |
| ID | Valid ID format |

### 5.2 Transaction Validation

```text
type:
- INCOME
- EXPENSE
- TRANSFER (ใช้ Transfers API)

amount:
- Required
- Must be greater than 0
- Decimal String

walletId:
- Required
- Must belong to current user

categoryId:
- Optional or required according to product rules
- Must match transaction type

date:
- Required
- Valid date
```

### 5.3 Transfer Validation

```text
fromWalletId != toWalletId

amount > 0

fromWallet.userId == currentUser.id

toWallet.userId == currentUser.id

fromWallet.currency == toWallet.currency
```

### 5.4 Example Zod Schema

```typescript
import { z } from "zod";

export const createTransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
    .refine((value) => Number(value) > 0, {
      message: "Amount must be greater than zero",
    }),
  description: z.string().max(500).optional(),
  date: z.iso.date(),
  walletId: z.string().min(1),
  categoryId: z.string().min(1).optional(),
  note: z.string().max(1000).optional(),
});

export type CreateTransactionInput = z.infer<
  typeof createTransactionSchema
>;
```

หมายเหตุ: ตัวอย่างนี้เป็น Schema เบื้องต้น สำหรับ Production ควรตรวจสอบจำนวนทศนิยมและขอบเขตจำนวนเงินด้วย Decimal Library แทนการใช้ JavaScript Number ในการคำนวณเงินจริง

---

## 6. Pagination, Filtering & Sorting

### 6.1 Pagination

ใช้กับ API ที่ส่งรายการข้อมูลจำนวนมาก

Query:

```text
?page=1&limit=20
```

Response Metadata:

```json
{
  "page": 1,
  "limit": 20,
  "total": 100,
  "totalPages": 5
}
```

### 6.2 Filtering

ตัวอย่าง:

```text
?type=EXPENSE
?walletId=wallet_001
?categoryId=cat_001
?startDate=2026-12-01
?endDate=2026-12-31
```

### 6.3 Sorting

```text
?sortBy=date&sortOrder=desc
```

ข้อกำหนด:
- ต้อง Whitelist Field ที่อนุญาตให้ Sort
- ห้ามนำ Query String ไปต่อ SQL โดยตรง
- ต้องกำหนด Default Sort ที่ชัดเจน
- หากข้อมูลมี Date ซ้ำ ควรใช้ ID หรือ CreatedAt เป็น Secondary Sort

---

## 7. Error Handling

### 7.1 Standard Error Codes

| Code | Description |
|---|---|
| VALIDATION_ERROR | ข้อมูลไม่ถูกต้อง |
| UNAUTHENTICATED | ยังไม่ได้เข้าสู่ระบบ |
| FORBIDDEN | ไม่มีสิทธิ์ |
| NOT_FOUND | ไม่พบข้อมูล |
| RESOURCE_CONFLICT | ข้อมูลขัดแย้ง |
| DUPLICATE_RESOURCE | ข้อมูลซ้ำ |
| INSUFFICIENT_BALANCE | ยอดเงินไม่เพียงพอ |
| INVALID_WALLET | Wallet ไม่ถูกต้อง |
| INVALID_CATEGORY | Category ไม่ถูกต้อง |
| INVALID_TRANSFER | การโอนไม่ถูกต้อง |
| SUBSCRIPTION_REQUIRED | ต้องสมัครแพ็กเกจ |
| PAYMENT_FAILED | ชำระเงินไม่สำเร็จ |
| RATE_LIMITED | เรียก API บ่อยเกินไป |
| INTERNAL_ERROR | ข้อผิดพลาดภายใน |

### 7.2 Error Examples

**401 Unauthorized**

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "กรุณาเข้าสู่ระบบ"
  }
}
```

**403 Forbidden**

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้"
  }
}
```

**404 Not Found**

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "ไม่พบข้อมูลที่ต้องการ"
  }
}
```

**422 Validation Error**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "ข้อมูลไม่ถูกต้อง",
    "details": [
      {
        "field": "amount",
        "message": "จำนวนเงินต้องมากกว่า 0"
      }
    ]
  }
}
```

### 7.3 Error Handling Rules

- ไม่แสดง Stack Trace ให้ Client
- ไม่ส่ง Database Error โดยตรง
- เก็บ Error Log ฝั่ง Server
- แสดงข้อความที่ผู้ใช้เข้าใจได้
- ใช้ Error Code มาตรฐานเพื่อให้ Frontend จัดการได้ง่าย

---

## 8. Security Requirements

### 8.1 Authentication

- ตรวจสอบ Session ในทุก Private Endpoint
- ใช้ Secure Cookie และ HTTPS ใน Production
- ตั้งค่า Session Expiration ตามนโยบายระบบ
- ป้องกัน Session Fixation และการใช้ Session ที่หมดอายุ

### 8.2 Authorization

- ตรวจสอบ Role ทุกครั้งที่เข้าถึง Admin API
- ตรวจสอบ Resource Ownership ทุกครั้ง
- ไม่ใช้ข้อมูล Role จาก Client เป็นแหล่งอ้างอิง
- ป้องกัน Insecure Direct Object Reference (IDOR)

### 8.3 Input Security

- Validate Request ด้วย Zod
- Sanitize ข้อมูลที่นำไปแสดงผลตามบริบท
- ป้องกัน SQL Injection โดยใช้ Prisma Parameterized Queries
- จำกัดขนาด Request Body
- จำกัดชนิดและขนาดไฟล์ Upload

### 8.4 Rate Limiting

ตัวอย่างค่าเริ่มต้นที่ควรปรับตามการใช้งานจริง:

| Endpoint Group | Suggested Limit |
|---|---|
| Authentication | 5 requests / minute |
| Normal API | 100 requests / minute |
| File Upload | 10 requests / minute |
| Payment | 10 requests / minute |

ต้องใช้ Rate Limiting ที่ทำงานได้ข้ามหลาย Instance ใน Production ไม่พึ่งพา In-memory Counter เพียงอย่างเดียว

### 8.5 Financial Data Security

- ห้ามใช้ Float หรือ Double สำหรับการคำนวณยอดเงิน
- ใช้ Prisma Decimal หรือ Decimal Library
- ใช้ Database Transaction สำหรับการโอนและการจ่ายบิล
- ตรวจสอบเจ้าของ Wallet ก่อนแก้ไขยอดเงิน
- เก็บ Audit Log สำหรับการดำเนินการสำคัญ
- ห้ามส่งข้อมูลธุรกรรมของ User ให้ Admin โดยอัตโนมัติ
- ใช้ Encryption และ Access Control สำหรับไฟล์แนบและข้อมูลสำคัญ

---

## 9. Idempotency & Transaction Safety

### 9.1 Idempotency

Endpoint ที่มีผลต่อข้อมูลทางการเงินควรรองรับ Idempotency

ตัวอย่าง:

```text
POST /api/v1/transfers
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
```

Server ต้อง:
1. ตรวจสอบ Idempotency Key
2. ตรวจสอบว่ามี Request เดิมหรือไม่
3. หากเคยสำเร็จ ให้คืนผลลัพธ์เดิม
4. หากกำลังประมวลผล ให้ป้องกันการประมวลผลซ้ำ
5. หาก Request เดิมมี Payload ต่างกัน ต้องปฏิเสธ
6. เก็บ Key ตามระยะเวลาที่กำหนด

### 9.2 Atomic Operations

การดำเนินการเหล่านี้ต้องใช้ Database Transaction:

- Transfer
- Bill Payment
- Savings Contribution ที่มีผลต่อ Wallet
- การย้อนรายการทางการเงิน
- การประมวลผล Payment Event

### 9.3 Concurrent Requests

ต้องป้องกันกรณีผู้ใช้ส่ง Request หลายครั้งพร้อมกัน เช่น:
- โอนเงินซ้ำ
- จ่ายบิลซ้ำ
- เพิ่ม Contribution ซ้ำ
- สร้าง Recurring Transaction ซ้ำ

ให้ใช้ Database Constraint, Transaction Isolation และ Idempotency ร่วมกันตามความเหมาะสม

---

## 10. File Upload API

จัดการไฟล์แนบของ Transaction

| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions/{id}/attachments` | รายการไฟล์แนบ |
| POST | `/transactions/{id}/attachments` | Upload ไฟล์ |
| DELETE | `/transactions/{id}/attachments/{attachmentId}` | ลบไฟล์ |

**Upload Requirements**

| Item | Rule |
|---|---|
| Allowed Types | JPEG, PNG, WebP, PDF |
| Max File Size | 5 MB (Initial Limit) |
| Storage | S3-compatible Storage |
| Access | Authenticated User |
| Ownership | Transaction Owner Only |

ข้อกำหนด:
- ตรวจสอบ MIME Type และ File Signature
- สุ่มชื่อไฟล์ใหม่
- ไม่ใช้ชื่อไฟล์จาก Client เป็น Storage Key โดยตรง
- เก็บ Metadata ใน Database
- ไม่เปิดเผย Bucket แบบ Public โดยไม่จำเป็น
- ใช้ Signed URL สำหรับไฟล์ส่วนตัว
- ลบไฟล์จริงเมื่อมีการลบ Attachment ตามนโยบาย Retention

---

## 11. Subscription & Entitlements

กำหนดสิทธิ์ตามแพ็กเกจ

ตัวอย่าง Entitlements:

| Feature | Free | Pro |
|---|---|---|
| Wallets | Limited | Unlimited |
| Transactions | Limited | Unlimited |
| Budgets | Limited | Unlimited |
| Savings Goals | Limited | Unlimited |
| Advanced Analytics | No | Yes |
| Export Reports | Limited | Yes |
| Recurring Transactions | Limited | Yes |

ค่าขีดจำกัดจริงต้องกำหนดจาก Product Configuration ไม่ Hardcode กระจายอยู่ใน API แต่ละ Endpoint

**Entitlement Rules**
- ตรวจสอบ Subscription ฝั่ง Server
- ตรวจสอบสถานะ Subscription ก่อนใช้งาน Feature
- รองรับ Grace Period หาก Product Policy กำหนด
- เมื่อหมดอายุ ต้องจัดการข้อมูลเดิมโดยไม่ลบข้อมูลผู้ใช้ทันที
- ห้ามให้ Client ส่ง `isPremium: true` เพื่อปลดล็อก Feature

---

## 12. API Implementation Structure

โครงสร้างโปรเจกต์ที่แนะนำ:

```text
src/
├── app/
│   └── api/
│       ├── auth/
│       │   └── [...all]/
│       │       └── route.ts
│       └── v1/
│           ├── users/
│           │   └── me/
│           │       └── route.ts
│           ├── dashboard/
│           │   └── summary/
│           │       └── route.ts
│           ├── transactions/
│           │   ├── route.ts
│           │   └── [id]/
│           │       └── route.ts
│           ├── transfers/
│           ├── wallets/
│           ├── categories/
│           ├── budgets/
│           ├── savings-goals/
│           ├── recurring-transactions/
│           ├── bills/
│           ├── analytics/
│           ├── notifications/
│           ├── subscriptions/
│           ├── payments/
│           ├── admin/
│           └── webhooks/
│
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── decimal.ts
│   ├── api-response.ts
│   ├── api-error.ts
│   └── rate-limit.ts
│
├── server/
│   ├── middleware/
│   │   ├── require-auth.ts
│   │   └── require-role.ts
│   ├── services/
│   │   ├── transaction.service.ts
│   │   ├── transfer.service.ts
│   │   ├── wallet.service.ts
│   │   ├── budget.service.ts
│   │   ├── savings.service.ts
│   │   ├── bill.service.ts
│   │   └── subscription.service.ts
│   └── repositories/
│
├── schemas/
│   ├── transaction.schema.ts
│   ├── transfer.schema.ts
│   ├── wallet.schema.ts
│   └── budget.schema.ts
│
└── types/
    └── api.ts
```

**Architecture Rules**

1. Route Handler รับ Request และส่ง Response
2. Schema ตรวจสอบข้อมูล
3. Service จัดการ Business Logic
4. Repository ใช้เมื่อจำเป็นต้องแยก Data Access
5. Prisma จัดการ Database
6. ไม่เขียน Business Logic จำนวนมากใน `route.ts`
7. ไม่เรียก Prisma โดยตรงจาก Client Component
8. ตรวจสอบ Ownership ในฝั่ง Server ทุกครั้ง

---

## 13. API Response Helper

ตัวอย่าง Helper สำหรับ Response:

```typescript
import { NextResponse } from "next/server";

export function successResponse<T>(
  data: T,
  status = 200
) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  );
}

export function errorResponse(
  code: string,
  message: string,
  status = 400,
  details?: unknown
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}
```

ตัวอย่างการใช้งาน:

```typescript
return successResponse(transaction, 201);
```

หมายเหตุ: ควรมี Central Error Handler และ Typed Error เพิ่มเติมใน Production เพื่อควบคุม Error Format ให้เป็นมาตรฐานเดียวกัน

---

## 14. API Testing Requirements

ต้องมี Unit Test, Integration Test และ Security Test

### 14.1 Authentication Tests

- Guest เข้าถึง Private API ไม่ได้
- User เข้าถึงข้อมูลของตนเองได้
- User เข้าถึงข้อมูลของคนอื่นไม่ได้
- Admin เข้าถึง Admin API ได้ตามสิทธิ์
- User ไม่สามารถเปลี่ยน Role ของตัวเอง

### 14.2 Transaction Tests

- สร้าง Income สำเร็จ
- สร้าง Expense สำเร็จ
- Amount ต้องมากกว่า 0
- Wallet ต้องเป็นของ User
- Category ต้องถูกประเภท
- แก้ไข Transaction แล้ว Balance ถูกต้อง
- ลบ Transaction แล้ว Balance ถูกต้อง
- ป้องกันการส่ง Request ซ้ำ

### 14.3 Transfer Tests

- โอนเงินสำเร็จ
- โอน Wallet เดียวกันไม่ได้
- โอนเข้า Wallet ของคนอื่นไม่ได้
- โอนข้ามสกุลเงินไม่ได้ใน MVP
- Rollback เมื่อเกิด Error
- Idempotency ทำงานถูกต้อง
- ยอด Wallet ทั้งสองฝั่งถูกต้อง

### 14.4 Budget Tests

- คำนวณยอดใช้จ่ายถูกต้อง
- ไม่รวม Income
- ไม่รวม Transfer
- กรองวันที่ถูกต้อง
- แสดงเปอร์เซ็นต์การใช้งบถูกต้อง

### 14.5 Subscription Tests

- Free Plan ถูกจำกัดตามสิทธิ์
- Pro Plan ใช้ Feature ได้ตาม Entitlement
- Payment ที่ไม่สำเร็จไม่ปลดล็อก Premium
- Webhook Signature ไม่ถูกต้องต้องถูกปฏิเสธ
- Webhook ซ้ำไม่ทำให้ข้อมูลซ้ำ

### 14.6 Security Tests

- ป้องกัน IDOR
- ป้องกัน Privilege Escalation
- ป้องกัน SQL Injection
- ป้องกัน Request ที่ไม่มี Authentication
- ป้องกัน Mass Assignment
- ป้องกันการเข้าถึงไฟล์ของ User คนอื่น

---

## 15. Development Priority

แนะนำให้พัฒนา API ตามลำดับต่อไปนี้

| Phase | Modules | Priority |
|---|---|---|
| 1 | Authentication, Users | Critical |
| 2 | Wallets, Categories | Critical |
| 3 | Transactions | Critical |
| 4 | Transfers | Critical |
| 5 | Dashboard | High |
| 6 | Budgets | High |
| 7 | Savings Goals | High |
| 8 | Analytics | Medium |
| 9 | Recurring Transactions | Medium |
| 10 | Bills, Notifications | Medium |
| 11 | Subscription, Payments | Medium |
| 12 | Admin, Audit Logs | Medium |

**MVP Recommendation**

เริ่มจาก:
1. Authentication
2. User Profile
3. Wallets
4. Categories
5. Transactions
6. Transfers
7. Dashboard Summary

เมื่อ Core Finance ทำงานถูกต้องแล้วจึงพัฒนา Budget, Savings และ Analytics

---

## 16. Definition of Done

API แต่ละ Endpoint จะถือว่าพร้อมใช้งานเมื่อ:

- [ ] มีการกำหนด HTTP Method และ Endpoint ชัดเจน
- [ ] มี Zod Schema สำหรับ Request
- [ ] มี Authentication ตามระดับสิทธิ์
- [ ] มี Ownership Validation
- [ ] มี Business Logic ใน Service Layer
- [ ] มี Success Response ตามมาตรฐาน
- [ ] มี Error Response ตามมาตรฐาน
- [ ] มีการจัดการ Edge Cases
- [ ] มี Unit Test หรือ Integration Test ตามความเหมาะสม
- [ ] มี Security Test สำหรับข้อมูลสำคัญ
- [ ] ไม่มีข้อมูลส่วนตัวหรือ Secret รั่วไหล
- [ ] ผ่าน TypeScript Type Checking
- [ ] ผ่าน Lint และ Build

---

## 17. AI Coding Agent Instructions

เมื่อใช้เอกสารนี้ร่วมกับ AI Coding Agent ให้ปฏิบัติตามกฎต่อไปนี้:

### Before Coding

1. อ่าน `PRD.md`
2. อ่าน `DATABASE.md`
3. อ่าน `USER-FLOW.md`
4. อ่าน `DESIGN.md`
5. อ่าน `API-SPEC.md`
6. ตรวจสอบ Schema และความสัมพันธ์ของ Database ก่อนสร้าง API

### During Coding

- ใช้ TypeScript Strict Mode
- ใช้ Next.js App Router
- ใช้ Route Handlers สำหรับ REST API
- ใช้ Zod สำหรับ Validation
- ใช้ Prisma สำหรับ Database
- ใช้ Better Auth สำหรับ Authentication
- ใช้ Service Layer สำหรับ Business Logic
- ตรวจสอบ Ownership ทุกครั้ง
- ใช้ Decimal สำหรับเงิน
- ใช้ Database Transaction กับ Financial Operations
- เขียน Test สำหรับ Logic สำคัญ
- ห้าม Hardcode Secret หรือ API Key
- ห้ามสร้าง Endpoint ที่ไม่ได้กำหนดสิทธิ์ชัดเจน

### Important Rules

**ห้ามทำสิ่งต่อไปนี้:**

- ห้ามเชื่อถือ User ID จาก Client
- ห้ามเปิดเผยข้อมูลธุรกรรมของ User ให้ Admin โดยอัตโนมัติ
- ห้ามคำนวณเงินจริงด้วย JavaScript Float
- ห้ามนับ Transfer เป็น Income หรือ Expense
- ห้ามสร้าง Financial Transaction ซ้ำจาก Background Job
- ห้ามปลดล็อก Premium จาก Client State
- ห้ามข้าม Validation หรือ Authorization เพื่อให้ Feature ทำงานได้เร็วขึ้น

### When Requirements Are Unclear

หากพบข้อกำหนดที่ไม่ชัดเจน:

1. ตรวจสอบ PRD และ DATABASE ก่อน
2. ใช้ Business Rules ที่กำหนดไว้เป็นหลัก
3. ห้ามสร้าง Business Logic สำคัญขึ้นเองโดยไม่มีเหตุผล
4. ระบุ Assumption ที่ใช้
5. แยก MVP Requirement ออกจาก Future Enhancement
6. อัปเดตเอกสารเมื่อมีการเปลี่ยนแปลง API Contract

---

## 18. Future API Enhancements

รายการที่ยังไม่จำเป็นสำหรับ MVP:

- Multi-Currency Conversion
- Bank Account Integration
- Open Banking
- CSV / Excel Export
- PDF Financial Reports
- AI Financial Assistant
- Shared Wallets
- Family Finance
- Investment Portfolio Tracking
- Mobile Push Notifications
- Public API and Developer Keys

การเพิ่ม Feature เหล่านี้ต้องออกแบบ Authorization, Data Model และ API Contract เพิ่มเติมก่อนเริ่มพัฒนา

---

**Document Status:** Draft v1.0  
**Next Document:** `TASKS.md`  
**Related Documents:** `PRD.md`, `DATABASE.md`, `USER-FLOW.md`, `DESIGN.md`

