# USER-FLOW.md

# User Flow — Personal Finance Management SaaS

> **Document Version:** 1.0  
> **Status:** Draft  
> **Product:** Personal Finance Management System  
> **Frontend:** Next.js + TypeScript + Tailwind CSS  
> **UI Components:** shadcn/ui + Lucide Icons  
> **Database:** PostgreSQL + Prisma

---

## 1. Overview

เอกสารนี้อธิบายเส้นทางการใช้งาน (User Flow) ของระบบบริหารจัดการรายรับรายจ่ายส่วนบุคคลในรูปแบบ SaaS เพื่อกำหนดขั้นตอนการทำงานระหว่างผู้ใช้กับระบบ ตั้งแต่เริ่มต้นใช้งานจนถึงการจัดการข้อมูลทางการเงิน

### 1.1 Objectives

- กำหนดขั้นตอนการใช้งานของแต่ละ Role
- ลดความซับซ้อนของการใช้งาน
- กำหนด Navigation และ Page Transition
- ระบุ Validation และ Error Handling
- ใช้เป็นแนวทางออกแบบ Wireframe และ UI
- ใช้เป็นเอกสารอ้างอิงในการพัฒนา Frontend และ Backend

### 1.2 User Roles

| Role | Description | Main Permissions |
|---|---|---|
| Guest | ผู้เยี่ยมชมเว็บไซต์ | ดูข้อมูลผลิตภัณฑ์และสมัครสมาชิก |
| User | สมาชิกทั่วไป | จัดการข้อมูลการเงินส่วนบุคคล |
| Admin | ผู้ดูแลระบบ | จัดการผู้ใช้ แพ็กเกจ และระบบ |

---

## 2. Application Navigation

### 2.1 Public Navigation

```text
Landing Page
├── Features
├── Pricing
├── About
├── Sign In
└── Sign Up
```

### 2.2 User Navigation

```text
Dashboard
├── Transactions
│   ├── All Transactions
│   ├── Income
│   ├── Expenses
│   └── Transfers
│
├── Wallets
│   ├── All Wallets
│   └── Wallet Details
│
├── Categories
│
├── Budgets
│   ├── Budget Overview
│   └── Budget Details
│
├── Savings Goals
│   └── Savings Details
│
├── Recurring Transactions
│
├── Bills & Reminders
│
├── Reports & Analytics
│
├── Notifications
│
└── Settings
    ├── Profile
    ├── Preferences
    ├── Subscription
    └── Security
```

### 2.3 Admin Navigation

```text
Admin Dashboard
├── Overview
├── Users
│   └── User Details
├── Plans
├── Subscriptions
├── Payments
├── Audit Logs
└── System Settings
```

---

## 3. Global Application Flow

### 3.1 Initial Application Flow

```mermaid
flowchart TD
    A([Start]) --> B[Open Website]
    B --> C{Authenticated?}

    C -->|No| D[Landing Page]
    C -->|Yes| E{User Role}

    E -->|USER| F[User Dashboard]
    E -->|ADMIN| G[Admin Dashboard]

    D --> H{User Action}
    H -->|Sign In| I[Sign In Page]
    H -->|Sign Up| J[Sign Up Page]
    H -->|Explore| K[Features / Pricing]

    I --> L{Login Successful?}
    L -->|Yes| E
    L -->|No| M[Display Error]
    M --> I

    J --> N[Create Account]
    N --> O[Verify Email if Required]
    O --> P[Initial Setup]
    P --> F
```

### 3.2 Authentication Guard

| Condition | Expected Behavior |
|---|---|
| Guest opens public page | Allow access |
| Guest opens protected page | Redirect to Sign In |
| User opens user page | Allow access |
| User opens admin page | Deny access |
| Admin opens admin page | Allow access |
| Suspended account | Block access and show appropriate message |
| Unauthenticated API request | Return Unauthorized |
| Unauthorized role | Return Forbidden |

**Important:** การป้องกัน Route ต้องทำร่วมกับการตรวจสอบสิทธิ์ใน Server Actions และ Route Handlers ไม่ใช่เพียงซ่อนเมนูใน Frontend

---

# 4. Authentication User Flows

## 4.1 Sign Up Flow

**Objective:** ให้ Guest สามารถสมัครสมาชิกเพื่อเริ่มใช้งานระบบ

```mermaid
flowchart TD
    A([Guest]) --> B[Open Sign Up]
    B --> C[Fill Registration Form]
    C --> D{Validate Form}

    D -->|Invalid| E[Show Validation Errors]
    E --> C

    D -->|Valid| F[Check Email Availability]
    F --> G{Email Exists?}

    G -->|Yes| H[Show Email Already Registered]
    H --> C

    G -->|No| I[Hash Password]
    I --> J[Create User Account]
    J --> K{Email Verification Required?}

    K -->|Yes| L[Send Verification Email]
    L --> M[Verify Email]
    M --> N{Verified?}
    N -->|No| O[Show Verification Error]
    O --> M
    N -->|Yes| P[Create Session]

    K -->|No| P
    P --> Q[Initial Setup]
    Q --> R([Dashboard])
```

### Sign Up Form

| Field | Type | Required | Validation |
|---|---|---|---|
| Full Name | Text | Yes | 2–100 characters |
| Email | Email | Yes | Valid email format |
| Password | Password | Yes | Minimum security policy |
| Confirm Password | Password | Yes | Must match password |
| Accept Terms | Checkbox | Yes | Must be checked |

### UI States

- Default
- Loading
- Validation Error
- Email Already Exists
- Registration Success
- Verification Required
- Server Error

### Acceptance Criteria

- สมัครสมาชิกด้วยข้อมูลที่ถูกต้องได้
- ไม่อนุญาตให้อีเมลซ้ำ
- Password ต้องถูก Hash ก่อนบันทึก
- ไม่สามารถข้ามขั้นตอนยืนยันอีเมลได้ หากระบบกำหนดให้ต้องยืนยัน
- เมื่อสำเร็จต้องสร้าง Session ตามนโยบาย Authentication

---

## 4.2 Sign In Flow

```mermaid
flowchart TD
    A([Guest]) --> B[Open Sign In]
    B --> C[Enter Email and Password]
    C --> D{Validate Credentials}

    D -->|Invalid| E[Show Invalid Credentials]
    E --> C

    D -->|Valid| F{Account Status}
    F -->|Suspended| G[Show Account Suspended]
    F -->|Active| H[Create Session]

    H --> I{User Role}
    I -->|USER| J[User Dashboard]
    I -->|ADMIN| K[Admin Dashboard]
```

### Sign In Form

| Field | Type | Required |
|---|---|---|
| Email | Email | Yes |
| Password | Password | Yes |
| Remember Me | Checkbox | No |

### Additional Actions

- Forgot Password
- Show / Hide Password
- Sign In with Google (ถ้าเปิดใช้งาน)
- Navigate to Sign Up

### Error Handling

| Error | Message |
|---|---|
| Invalid credentials | อีเมลหรือรหัสผ่านไม่ถูกต้อง |
| Suspended account | บัญชีนี้ถูกระงับการใช้งาน |
| Unverified email | กรุณายืนยันอีเมลก่อนเข้าใช้งาน |
| Server error | เกิดข้อผิดพลาด กรุณาลองอีกครั้ง |

---

## 4.3 Forgot Password Flow

```mermaid
flowchart TD
    A([Sign In]) --> B[Click Forgot Password]
    B --> C[Enter Email]
    C --> D[Submit Request]
    D --> E[Send Reset Email if Account Exists]
    E --> F[Open Reset Link]
    F --> G{Token Valid?}

    G -->|No| H[Show Invalid or Expired Link]
    G -->|Yes| I[Enter New Password]
    I --> J[Validate Password]
    J --> K[Update Password Hash]
    K --> L[Invalidate Existing Sessions]
    L --> M([Return to Sign In])
```

ระบบควรแสดงข้อความตอบกลับที่ไม่เปิดเผยว่าอีเมลนั้นมีบัญชีอยู่จริงหรือไม่ เพื่อป้องกัน Account Enumeration

---

# 5. Initial Setup Flow

**Objective:** ช่วยผู้ใช้ตั้งค่าระบบก่อนเริ่มใช้งาน Dashboard

```mermaid
flowchart TD
    A([First Login]) --> B[Welcome Screen]
    B --> C[Select Main Currency]
    C --> D[Select Timezone]
    D --> E[Create First Wallet]
    E --> F[Set Opening Balance]
    F --> G[Select or Create Categories]
    G --> H{Setup Complete?}

    H -->|No| I[Complete Missing Steps]
    I --> H

    H -->|Yes| J[Save Preferences]
    J --> K[Dashboard]
```

### Initial Setup Steps

| Step | Action | Required |
|---|---|---|
| 1 | Welcome | No |
| 2 | Select Currency | Yes |
| 3 | Select Timezone | Yes |
| 4 | Create First Wallet | Yes |
| 5 | Set Opening Balance | No |
| 6 | Configure Categories | No |
| 7 | Finish | Yes |

### UX Requirements

- แสดง Progress Indicator
- สามารถย้อนกลับไปแก้ไขขั้นตอนก่อนหน้าได้
- ไม่บังคับให้กรอกข้อมูลที่ไม่จำเป็น
- บันทึกความคืบหน้าเมื่อเหมาะสม
- ผู้ใช้สามารถข้ามขั้นตอนเสริมได้

---

# 6. Dashboard User Flow

## 6.1 Dashboard Overview

**Objective:** แสดงภาพรวมสถานะทางการเงินของผู้ใช้

```mermaid
flowchart TD
    A([Open Dashboard]) --> B[Load User Preferences]
    B --> C[Load Wallets]
    C --> D[Load Financial Summary]
    D --> E[Load Recent Transactions]
    E --> F[Load Budget Overview]
    F --> G[Load Upcoming Bills]
    G --> H[Render Dashboard]

    H --> I{User Action}
    I -->|Add Transaction| J[Open Add Transaction]
    I -->|View Reports| K[Analytics Page]
    I -->|Manage Wallets| L[Wallets Page]
    I -->|View Budget| M[Budget Page]
    I -->|View All Transactions| N[Transactions Page]
```

### Dashboard Components

| Component | Information |
|---|---|
| Total Balance | ยอดเงินรวมตามสกุลเงินที่เลือก |
| Total Income | รายรับในช่วงเวลาที่เลือก |
| Total Expense | รายจ่ายในช่วงเวลาที่เลือก |
| Net Income | รายรับลบรายจ่าย |
| Wallet Overview | ยอดเงินแต่ละ Wallet |
| Income vs Expense | กราฟเปรียบเทียบ |
| Recent Transactions | รายการล่าสุด |
| Budget Overview | ความคืบหน้าของ Budget |
| Savings Goals | ความคืบหน้าการออม |
| Upcoming Bills | รายการที่ใกล้ครบกำหนด |

### Dashboard Filters

- Today
- This Week
- This Month
- This Year
- Custom Date Range

### Empty State

หากผู้ใช้ยังไม่มี Transaction:

- แสดง Welcome Message
- แสดงยอดเงินตั้งต้น
- แนะนำให้เพิ่มรายการแรก
- มีปุ่ม Add Income และ Add Expense

---

# 7. Transaction Management Flows

## 7.1 Add Transaction Flow

**Objective:** เพิ่มรายการรายรับหรือรายจ่าย

```mermaid
flowchart TD
    A([Dashboard]) --> B[Click Add Transaction]
    B --> C[Open Transaction Form]
    C --> D[Select Type]

    D --> E[Select Wallet]
    E --> F[Enter Amount]
    F --> G[Select Category]
    G --> H[Enter Description]
    H --> I[Select Transaction Date]
    I --> J[Add Note or Attachment]
    J --> K[Submit]

    K --> L{Validation Passed?}
    L -->|No| M[Show Validation Errors]
    M --> C

    L -->|Yes| N[Verify Wallet and Category Ownership]
    N --> O[Create Transaction]
    O --> P[Revalidate Financial Data]
    P --> Q[Show Success Toast]
    Q --> R([Return to Previous Page])
```

### Transaction Form Fields

| Field | Type | Required |
|---|---|---|
| Type | Segmented Control | Yes |
| Wallet | Select | Yes |
| Amount | Number / Decimal | Yes |
| Category | Select | Yes |
| Description | Text | No |
| Transaction Date | Date Picker | Yes |
| Note | Textarea | No |
| Attachment | File Upload | No |

### Dynamic Form Behavior

**เมื่อเลือก Income**
- แสดงเฉพาะ Category ประเภท INCOME
- แสดงปุ่ม Save Income

**เมื่อเลือก Expense**
- แสดงเฉพาะ Category ประเภท EXPENSE
- แสดงปุ่ม Save Expense

### Validation Rules

- Amount ต้องมากกว่า 0
- Wallet ต้องเป็นของผู้ใช้
- Category ต้องตรงกับประเภท Transaction
- วันที่ต้องเป็นวันที่ถูกต้อง
- ไฟล์แนบต้องผ่านการตรวจสอบชนิดและขนาด

### Success State

หลังบันทึกรายการสำเร็จ:
- ปิด Dialog หรือ Drawer
- แสดง Success Toast
- อัปเดตยอดเงิน Wallet
- อัปเดต Dashboard Summary
- อัปเดต Recent Transactions

---

## 7.2 Edit Transaction Flow

```mermaid
flowchart TD
    A([Transaction List]) --> B[Select Transaction]
    B --> C[Open Transaction Details]
    C --> D[Click Edit]
    D --> E[Load Existing Data]
    E --> F[Modify Information]
    F --> G[Submit Changes]
    G --> H{Valid?}

    H -->|No| I[Show Errors]
    I --> F

    H -->|Yes| J[Verify Ownership]
    J --> K[Update Transaction]
    K --> L[Recalculate Affected Data]
    L --> M[Save Audit Log]
    M --> N([Show Success])
```

### Edit Rules

- ตรวจสอบเจ้าของรายการทุกครั้ง
- ตรวจสอบ Wallet และ Category ใหม่เมื่อมีการเปลี่ยนแปลง
- รายการที่แก้ไขต้องคำนวณยอดเงินใหม่
- การเปลี่ยนประเภท Income เป็น Expense ต้องเปลี่ยน Category ให้ตรงกัน
- ต้องป้องกันการแก้ไขรายการที่ไม่สามารถแก้ไขได้ตามสถานะของระบบ

---

## 7.3 Delete Transaction Flow

```mermaid
flowchart TD
    A([Transaction Details]) --> B[Click Delete]
    B --> C[Show Confirmation Dialog]
    C --> D{Confirm?}

    D -->|No| E([Cancel])
    D -->|Yes| F[Verify Ownership]
    F --> G[Soft Delete Transaction]
    G --> H[Recalculate Financial Data]
    H --> I[Create Audit Log]
    I --> J[Show Success Toast]
```

Confirmation Dialog:

**หัวข้อ:** ลบรายการนี้?

**รายละเอียด:** รายการนี้จะไม่แสดงในประวัติและการคำนวณยอดเงินตามปกติ คุณสามารถตรวจสอบนโยบายการกู้คืนข้อมูลได้ในระบบ

ปุ่ม:
- Cancel
- Delete

---

## 7.4 Transaction List Flow

### Features

- Search by description
- Filter by type
- Filter by category
- Filter by wallet
- Filter by date range
- Sort by date or amount
- Pagination
- View transaction details

### Default Sorting

```text
transaction_date DESC
created_at DESC
```

---

# 8. Transfer Management Flow

**Objective:** โอนเงินระหว่าง Wallet ของผู้ใช้

```mermaid
flowchart TD
    A([Wallets]) --> B[Click Transfer]
    B --> C[Select Source Wallet]
    C --> D[Select Destination Wallet]
    D --> E[Enter Amount]
    E --> F[Enter Description]
    F --> G[Select Transfer Date]
    G --> H[Review Transfer]

    H --> I{Valid Transfer?}
    I -->|No| J[Show Validation Error]
    J --> C

    I -->|Yes| K[Verify Wallet Ownership]
    K --> L[Check Same Currency]
    L --> M[Check Available Balance]
    M --> N[Create Transfer Atomically]
    N --> O[Update Financial Summary]
    O --> P([Show Success])
```

### Transfer Form

| Field | Required | Description |
|---|---|---|
| From Wallet | Yes | Wallet ต้นทาง |
| To Wallet | Yes | Wallet ปลายทาง |
| Amount | Yes | จำนวนเงิน |
| Description | No | รายละเอียด |
| Transfer Date | Yes | วันที่โอน |

### Validation

- Source และ Destination ต้องไม่ใช่ Wallet เดียวกัน
- Wallet ทั้งสองต้องเป็นของผู้ใช้เดียวกัน
- Currency ต้องตรงกัน
- Amount ต้องมากกว่า 0
- ต้องตรวจสอบยอดเงินต้นทาง
- การโอนต้องเป็น Atomic Operation

### Success State

- ยอดต้นทางลดลง
- ยอดปลายทางเพิ่มขึ้น
- ไม่เพิ่มรายรับ
- ไม่เพิ่มรายจ่าย
- แสดงรายการใน Transfer History

---

# 9. Wallet Management Flow

## 9.1 Create Wallet

```mermaid
flowchart TD
    A([Wallets Page]) --> B[Click Add Wallet]
    B --> C[Open Wallet Form]
    C --> D[Enter Wallet Name]
    D --> E[Select Wallet Type]
    E --> F[Select Currency]
    F --> G[Enter Opening Balance]
    G --> H[Choose Color and Icon]
    H --> I[Submit]
    I --> J{Valid?}

    J -->|No| K[Show Errors]
    K --> C

    J -->|Yes| L[Create Wallet]
    L --> M[Refresh Wallet List]
    M --> N([Show Success])
```

### Wallet Types

- Cash
- Bank Account
- E-Wallet
- Credit Card
- Other

### Wallet Details Page

แสดง:
- Wallet Name
- Wallet Type
- Current Balance
- Opening Balance
- Income History
- Expense History
- Transfer History
- Transaction List

### Additional Actions

- Edit Wallet
- Archive Wallet
- Set as Default
- View Wallet History

### Archive Rules

- ไม่สามารถสร้าง Transaction ใหม่ใน Wallet ที่ Archive แล้ว
- ประวัติเดิมยังคงอยู่
- ต้องตรวจสอบรายการที่ยังเกี่ยวข้องก่อน Archive
- สามารถ Restore ได้ตามนโยบายของระบบ

---

# 10. Category Management Flow

```mermaid
flowchart TD
    A([Categories Page]) --> B{User Action}

    B -->|Create| C[Open Create Form]
    B -->|Edit| D[Open Edit Form]
    B -->|Archive| E[Confirm Archive]

    C --> F[Select Type]
    F --> G[Enter Category Name]
    G --> H[Choose Icon and Color]
    H --> I[Save Category]

    D --> J[Update Category]
    J --> I

    E --> K[Archive Category]

    I --> L[Refresh Category List]
    K --> L
    L --> M([Done])
```

### Rules

- Category ต้องมีประเภท INCOME หรือ EXPENSE
- ชื่อ Category ต้องไม่ว่าง
- Category ที่มี Transaction อ้างอิงไม่ควรถูกลบถาวร
- System Category ไม่สามารถแก้ไขหรือลบได้โดยผู้ใช้
- Category ที่ Archive แล้วไม่ควรแสดงในตัวเลือกสร้าง Transaction ใหม่

---

# 11. Budget Management Flow

## 11.1 Create Budget

```mermaid
flowchart TD
    A([Budget Page]) --> B[Click Create Budget]
    B --> C[Enter Budget Name]
    C --> D[Enter Budget Amount]
    D --> E[Select Period]
    E --> F[Select Date Range]
    F --> G{Budget Type}

    G -->|Overall| H[Create Overall Budget]
    G -->|Category| I[Select Expense Categories]
    I --> J[Set Category Limits]

    H --> K[Review Budget]
    J --> K
    K --> L{Valid?}

    L -->|No| M[Show Errors]
    M --> C

    L -->|Yes| N[Save Budget]
    N --> O([Budget Overview])
```

### Budget Form

| Field | Required |
|---|---|
| Budget Name | Yes |
| Total Amount | Yes |
| Period | Yes |
| Start Date | Yes |
| End Date | Depends on Period |
| Expense Categories | Optional |
| Category Limits | Optional |
| Alert Threshold | Optional |

### Budget Overview

แสดง:
- Budget Amount
- Total Spent
- Remaining Budget
- Usage Percentage
- Category Breakdown
- Budget Period

### Budget Alert Flow

```mermaid
flowchart TD
    A([Transaction Created]) --> B[Recalculate Budget Usage]
    B --> C{Threshold Reached?}

    C -->|No| D([Finish])
    C -->|Yes| E{Already Notified?}

    E -->|Yes| D
    E -->|No| F[Create Notification]
    F --> G([Show Budget Alert])
```

ตัวอย่างระดับแจ้งเตือน:
- 80%: ใกล้ถึงงบประมาณ
- 100%: ใช้งบประมาณครบแล้ว
- มากกว่า 100%: ใช้งบเกินกำหนด

ระบบต้องป้องกันการแจ้งเตือนซ้ำโดยไม่จำเป็น

---

# 12. Savings Goals Flow

## 12.1 Create Savings Goal

```mermaid
flowchart TD
    A([Savings Page]) --> B[Click Create Goal]
    B --> C[Enter Goal Name]
    C --> D[Enter Target Amount]
    D --> E[Select Currency]
    E --> F[Select Target Date]
    F --> G[Enter Description]
    G --> H[Save Goal]
    H --> I([Savings Overview])
```

### Savings Goal Details

- Goal Name
- Target Amount
- Current Savings
- Remaining Amount
- Progress Percentage
- Target Date
- Contribution History

## 12.2 Add Contribution

```mermaid
flowchart TD
    A([Savings Goal Details]) --> B[Click Add Money]
    B --> C[Select Wallet]
    C --> D[Enter Amount]
    D --> E[Review]
    E --> F{Valid?}

    F -->|No| G[Show Error]
    G --> C

    F -->|Yes| H[Create Contribution]
    H --> I[Update Wallet Balance]
    I --> J[Update Goal Progress]
    J --> K([Show Success])
```

### Withdrawal Flow

- เลือก Savings Goal
- กด Withdraw
- เลือก Wallet ปลายทาง
- ระบุจำนวนเงิน
- ตรวจสอบยอดเงินที่ออมไว้
- บันทึก Withdrawal
- ปรับยอด Wallet และความคืบหน้า Goal

**Important:** Contribution และ Withdrawal ต้องเป็นการจัดสรรเงิน ไม่ใช่รายรับหรือรายจ่ายใน Analytics

---

# 13. Recurring Transactions Flow

**Objective:** สร้างรายการที่เกิดซ้ำโดยอัตโนมัติ

```mermaid
flowchart TD
    A([Recurring Transactions]) --> B[Create Recurring]
    B --> C[Select Income or Expense]
    C --> D[Select Wallet]
    D --> E[Select Category]
    E --> F[Enter Amount]
    F --> G[Select Frequency]
    G --> H[Set Start and End Date]
    H --> I[Save Schedule]

    I --> J[Background Scheduler]
    J --> K{Due Date Reached?}

    K -->|No| L[Wait]
    L --> J

    K -->|Yes| M[Check Idempotency]
    M --> N{Already Processed?}

    N -->|Yes| O[Skip Duplicate]
    N -->|No| P[Create Transaction]

    P --> Q[Update Next Run Date]
    Q --> J
    O --> J
```

### Frequency Options

- Daily
- Weekly
- Monthly
- Yearly

### User Actions

- Create Schedule
- Edit Schedule
- Pause Schedule
- Resume Schedule
- Cancel Schedule
- View Generated Transactions

### Special Cases

- วันที่ 29, 30 หรือ 31 ที่ไม่มีในเดือนถัดไป
- Schedule ที่สิ้นสุดแล้ว
- Wallet ถูก Archive
- Category ถูก Archive
- Job ล้มเหลว
- Job ทำงานซ้ำ

ต้องกำหนดนโยบายการเลื่อนวันและ Retry อย่างชัดเจน

---

# 14. Bills & Reminders Flow

## 14.1 Create Bill

```mermaid
flowchart TD
    A([Bills Page]) --> B[Click Add Bill]
    B --> C[Enter Bill Title]
    C --> D[Enter Amount]
    D --> E[Select Due Date]
    E --> F[Select Wallet]
    F --> G[Select Category]
    G --> H[Save Bill]
    H --> I([Bill Overview])
```

### Bill Status

| Status | Description |
|---|---|
| PENDING | รอชำระ |
| PAID | ชำระแล้ว |
| OVERDUE | เกินกำหนด |
| CANCELLED | ยกเลิก |

## 14.2 Pay Bill

```mermaid
flowchart TD
    A([Bill Details]) --> B[Click Mark as Paid]
    B --> C[Confirm Payment Details]
    C --> D[Select Wallet]
    D --> E[Submit]
    E --> F{Valid?}

    F -->|No| G[Show Error]
    G --> C

    F -->|Yes| H[Create Expense Transaction]
    H --> I[Update Bill Status]
    I --> J[Link Transaction]
    J --> K([Show Success])
```

### Reminder Flow

- ตรวจสอบ Due Date ด้วย Background Job
- สร้าง Notification ตามเวลาที่กำหนด
- แจ้งเตือนบิลที่ใกล้ครบกำหนด
- แจ้งเตือนบิลที่เกินกำหนด
- ป้องกัน Notification ซ้ำ

---

# 15. Reports & Analytics Flow

```mermaid
flowchart TD
    A([Analytics Page]) --> B[Select Report Type]
    B --> C[Select Date Range]
    C --> D[Select Wallet]
    D --> E[Select Category]
    E --> F[Submit Filter]
    F --> G[Query Financial Data]
    G --> H[Calculate Aggregates]
    H --> I[Render Charts and Tables]

    I --> J{User Action}
    J -->|Change Filter| C
    J -->|Export| K[Generate Report File]
    K --> L[Download File]
```

### Report Types

| Report | Description |
|---|---|
| Income Report | สรุปรายรับ |
| Expense Report | สรุปรายจ่าย |
| Cash Flow | กระแสเงินสด |
| Category Report | รายจ่ายตามหมวดหมู่ |
| Wallet Report | ยอดเงินตาม Wallet |
| Budget Report | การใช้งบประมาณ |
| Savings Report | ความคืบหน้าการออม |

### Filters

- Date Range
- Transaction Type
- Category
- Wallet
- Amount Range

### Export Options

- CSV
- PDF (Future Enhancement)

### Analytics Rules

- ไม่รวม Transfer ในรายรับและรายจ่าย
- ไม่รวม Savings Allocation ในรายรับและรายจ่าย
- ไม่รวม Transaction ที่ถูก Soft Delete
- แยก Currency ก่อนรวมยอด
- ใช้ Timezone ของผู้ใช้ในการแบ่งช่วงวันและเดือน

---

# 16. Notifications Flow

## 16.1 Notification Center

```mermaid
flowchart TD
    A([User Opens App]) --> B[Load Notifications]
    B --> C[Display Notification List]
    C --> D{User Action}

    D -->|Open Notification| E[Mark as Read]
    D -->|Mark All Read| F[Update All Read Status]
    D -->|Delete| G[Delete or Archive Notification]

    E --> H[Navigate to Reference Page]
    F --> I([Refresh Notification List])
    G --> I
    H --> J([Done])
```

### Notification Types

- Budget Alert
- Bill Reminder
- Savings Update
- Recurring Transaction
- Subscription Update
- System Announcement

### UX Requirements

- แสดงจำนวน Notification ที่ยังไม่อ่าน
- รองรับ Mark as Read
- รองรับ Mark All as Read
- คลิกแล้วไปยังหน้าที่เกี่ยวข้อง
- แสดง Empty State เมื่อไม่มีการแจ้งเตือน

---

# 17. Subscription & Payment Flow

## 17.1 Upgrade Plan

```mermaid
flowchart TD
    A([User Settings]) --> B[Open Subscription]
    B --> C[View Available Plans]
    C --> D[Select Pro Plan]
    D --> E[Review Pricing]
    E --> F[Click Upgrade]
    F --> G[Create Checkout Session]
    G --> H[Redirect to Payment Provider]
    H --> I[Complete Payment]
    I --> J[Provider Sends Webhook]
    J --> K[Verify Webhook]
    K --> L{Payment Successful?}

    L -->|No| M[Update Payment Status]
    M --> N[Show Payment Failed]

    L -->|Yes| O[Update Subscription]
    O --> P[Enable Premium Entitlements]
    P --> Q([Show Upgrade Success])
```

### Subscription Rules

- User สามารถดูแพ็กเกจได้
- User สามารถเปรียบเทียบ Free และ Pro ได้
- การชำระเงินต้องดำเนินการผ่าน Provider
- ระบบต้องตรวจสอบ Webhook ก่อนเปิดใช้งาน Premium
- ห้ามเปิดสิทธิ์ Premium จาก Query Parameter หรือ Client-side State เพียงอย่างเดียว

## 17.2 Cancel Subscription

```mermaid
flowchart TD
    A([Subscription Page]) --> B[Click Cancel]
    B --> C[Show Confirmation]
    C --> D{Confirm?}

    D -->|No| E([Keep Subscription])
    D -->|Yes| F[Send Cancel Request]
    F --> G[Update Cancellation State]
    G --> H[Keep Access Until Period End]
    H --> I([Show Confirmation])
```

พฤติกรรมการยกเลิกต้องเป็นไปตามเงื่อนไขของ Payment Provider และแพ็กเกจที่ผู้ใช้สมัคร

---

# 18. Settings Flow

## 18.1 Profile Settings

```mermaid
flowchart TD
    A([Settings]) --> B[Open Profile]
    B --> C[Load User Information]
    C --> D[Edit Profile]
    D --> E[Submit]
    E --> F{Valid?}
    F -->|No| G[Show Error]
    G --> D
    F -->|Yes| H[Update User]
    H --> I([Show Success])
```

### Editable Fields

- Name
- Profile Image
- Email (ต้องผ่านกระบวนการยืนยันอีเมลใหม่เมื่อเปลี่ยน)

## 18.2 Preferences Settings

- Language
- Main Currency
- Timezone
- Date Format
- Theme
- Notification Preferences

## 18.3 Security Settings

- Change Password
- Sign Out All Devices
- Manage Sessions
- Account Deletion Request

---

# 19. Admin User Flows

## 19.1 Admin Dashboard

```mermaid
flowchart TD
    A([Admin Login]) --> B[Verify Admin Role]
    B --> C[Admin Dashboard]
    C --> D{Admin Action}

    D -->|Users| E[Manage Users]
    D -->|Plans| F[Manage Plans]
    D -->|Subscriptions| G[Manage Subscriptions]
    D -->|Payments| H[View Payments]
    D -->|Audit Logs| I[View Audit Logs]
    D -->|Settings| J[Manage System Settings]
```

## 19.2 User Management

```mermaid
flowchart TD
    A([Admin Users Page]) --> B[View User List]
    B --> C[Search or Filter]
    C --> D[Select User]
    D --> E[View User Details]
    E --> F{Admin Action}

    F -->|Suspend| G[Confirm Suspension]
    F -->|Activate| H[Confirm Activation]
    F -->|Change Role| I[Confirm Role Change]

    G --> J[Update User Status]
    H --> J
    I --> K[Update User Role]

    J --> L[Create Audit Log]
    K --> L
    L --> M([Refresh User List])
```

### Admin Permissions

| Action | Permission |
|---|---|
| View User List | Yes |
| Search Users | Yes |
| View Account Details | Yes |
| Suspend User | Yes |
| Activate User | Yes |
| Change User Role | Restricted |
| View Personal Transactions | No by Default |
| Delete User Data | Restricted |

## 19.3 Plan Management

Admin สามารถ:
- Create Plan
- Edit Plan
- Activate Plan
- Deactivate Plan
- Update Price
- Configure Feature Limits

การแก้ไข Plan ต้องไม่ทำให้ Subscription ที่มีอยู่เสียหายโดยไม่ตั้งใจ

## 19.4 Payment Management

Admin สามารถ:
- View Payment History
- Filter Payment Status
- View Payment Provider Reference
- View Failed Payments
- Review Refund Status

ห้ามเปลี่ยน Payment Status เป็น SUCCEEDED ด้วยตนเองโดยไม่มีหลักฐานยืนยันจาก Payment Provider หรือกระบวนการตรวจสอบที่ได้รับอนุญาต

---

# 20. UI Interaction Patterns

กำหนดรูปแบบการโต้ตอบให้เป็นมาตรฐานเดียวกันทุกหน้า

## 20.1 Modal / Dialog

ใช้สำหรับ:
- Add Transaction
- Edit Transaction
- Delete Confirmation
- Create Wallet
- Create Category
- Create Budget
- Create Savings Goal

## 20.2 Drawer / Sheet

เหมาะสำหรับ:
- Transaction Details
- Wallet Details
- Notification Details
- Mobile Form

## 20.3 Toast

ใช้แจ้งผลการทำงานระยะสั้น

| Type | Example |
|---|---|
| Success | บันทึกรายการสำเร็จ |
| Error | ไม่สามารถบันทึกรายการได้ |
| Warning | ยอดเงินใน Wallet ไม่เพียงพอ |
| Info | กำลังประมวลผล |

## 20.4 Confirmation Dialog

ใช้ก่อนทำ Action ที่มีผลต่อข้อมูลสำคัญ เช่น:
- Delete Transaction
- Archive Wallet
- Cancel Subscription
- Suspend User

## 20.5 Loading States

ทุกหน้าที่มีการเรียก API ควรรองรับ:
- Loading
- Skeleton
- Empty State
- Error State
- Success State

---

# 21. Global Error Handling

| Error | Expected Behavior |
|---|---|
| 400 Bad Request | แสดงข้อความ Validation |
| 401 Unauthorized | Redirect to Sign In |
| 403 Forbidden | แสดง Access Denied |
| 404 Not Found | แสดง Not Found |
| 409 Conflict | แสดงข้อมูลขัดแย้ง |
| 422 Unprocessable Entity | แสดงรายละเอียดข้อมูลที่ไม่ถูกต้อง |
| 429 Too Many Requests | แจ้งให้รอก่อนลองใหม่ |
| 500 Internal Server Error | แสดงข้อความทั่วไปและบันทึก Error Log |

### Important UX Rules

- ห้ามแสดง Database Error หรือ Stack Trace ให้ผู้ใช้เห็น
- ต้องรักษาข้อมูลที่กรอกไว้เมื่อเกิด Validation Error
- แสดงข้อความ Error ที่เข้าใจง่าย
- ปุ่ม Submit ต้องป้องกันการกดซ้ำระหว่างประมวลผล
- Server ต้องตรวจสอบข้อมูลซ้ำอีกครั้งเสมอ

---

# 22. Responsive User Flow

ระบบต้องรองรับ Desktop, Tablet และ Mobile

### Desktop

- Sidebar Navigation
- Main Content Area
- Dashboard แบบหลายคอลัมน์
- Modal สำหรับเพิ่มข้อมูล

### Tablet

- Collapsible Sidebar
- Dashboard ปรับจำนวนคอลัมน์
- Dialog ปรับขนาดให้เหมาะสม

### Mobile

- Mobile Navigation หรือ Drawer
- Transaction Form แบบเต็มหน้าจอ
- Bottom Navigation สำหรับเมนูหลัก
- ตารางแสดงผลในรูปแบบ Card หรือ Responsive List
- ปุ่ม Add Transaction เข้าถึงง่าย

### Suggested Mobile Navigation

```text
Dashboard
Transactions
Wallets
Reports
More
```

เมนู More ใช้เข้าถึง Budget, Savings, Bills, Notifications และ Settings

---

# 23. Recommended Route Structure

ตัวอย่าง Next.js App Router

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── features/
│   │   │   └── page.tsx
│   │   ├── pricing/
│   │   │   └── page.tsx
│   │   └── about/
│   │       └── page.tsx
│   │
│   ├── (auth)/
│   │   ├── sign-in/
│   │   │   └── page.tsx
│   │   ├── sign-up/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   └── reset-password/
│   │       └── page.tsx
│   │
│   ├── (user)/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── transactions/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── wallets/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── categories/
│   │   │   └── page.tsx
│   │   ├── budgets/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── savings/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── recurring/
│   │   │   └── page.tsx
│   │   ├── bills/
│   │   │   └── page.tsx
│   │   ├── reports/
│   │   │   └── page.tsx
│   │   ├── notifications/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       ├── profile/
│   │       │   └── page.tsx
│   │       ├── preferences/
│   │       │   └── page.tsx
│   │       ├── subscription/
│   │       │   └── page.tsx
│   │       └── security/
│   │           └── page.tsx
│   │
│   ├── (admin)/
│   │   └── admin/
│   │       ├── dashboard/
│   │       │   └── page.tsx
│   │       ├── users/
│   │       │   └── page.tsx
│   │       ├── plans/
│   │       │   └── page.tsx
│   │       ├── subscriptions/
│   │       │   └── page.tsx
│   │       ├── payments/
│   │       │   └── page.tsx
│   │       ├── audit-logs/
│   │       │   └── page.tsx
│   │       └── settings/
│   │           └── page.tsx
│   │
│   ├── api/
│   │   └── ...
│   │
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   └── shared/
│
├── lib/
│   ├── auth/
│   ├── db/
│   ├── validations/
│   └── utils/
│
├── services/
│   ├── transaction.service.ts
│   ├── wallet.service.ts
│   ├── budget.service.ts
│   └── ...
│
└── types/
    └── index.ts
```

> Route Groups เช่น `(user)` และ `(admin)` ช่วยจัดโครงสร้างไฟล์ แต่ไม่ได้เป็นระบบ Authorization โดยตัวมันเอง

---

# 24. MVP User Flow Priority

ไม่จำเป็นต้องพัฒนาทุก Flow พร้อมกัน แนะนำให้แบ่งตามลำดับดังนี้

| Priority | Feature | Flow |
|---|---|---|
| P0 | Authentication | Sign Up / Sign In / Sign Out |
| P0 | Initial Setup | Currency / Timezone / First Wallet |
| P0 | Dashboard | Financial Summary |
| P0 | Transactions | Create / Read / Update / Delete |
| P0 | Wallets | Create / Read / Update |
| P0 | Categories | Create / Read / Update |
| P0 | Transfers | Create / Read |
| P1 | Budgets | Create / Read / Update |
| P1 | Analytics | Income / Expense Reports |
| P1 | Savings Goals | Create / Contribution |
| P1 | Notifications | In-app Notifications |
| P2 | Recurring | Automated Transactions |
| P2 | Bills | Bill Reminders |
| P2 | Subscription | Free / Pro |
| P2 | Admin | User / Plan Management |

### Recommended MVP User Journey

```text
Sign Up
   ↓
Initial Setup
   ↓
Create First Wallet
   ↓
Open Dashboard
   ↓
Add Income
   ↓
Add Expense
   ↓
View Transaction History
   ↓
Create Budget
   ↓
View Analytics
   ↓
Continue Managing Finances
```

---

# 25. User Flow Acceptance Checklist

## Authentication
- [ ] Guest สมัครสมาชิกได้
- [ ] User เข้าสู่ระบบได้
- [ ] User ออกจากระบบได้
- [ ] Forgot Password ทำงานได้
- [ ] Protected Route ทำงานถูกต้อง
- [ ] Role-based Authorization ทำงานถูกต้อง

## Dashboard
- [ ] แสดงยอดเงินได้ถูกต้อง
- [ ] แสดงรายรับและรายจ่ายได้ถูกต้อง
- [ ] เปลี่ยนช่วงเวลาได้
- [ ] แสดง Empty State ได้

## Transactions
- [ ] เพิ่มรายการได้
- [ ] แก้ไขรายการได้
- [ ] ลบรายการได้
- [ ] ค้นหาและกรองข้อมูลได้
- [ ] ป้องกันการเข้าถึงรายการของผู้อื่น

## Wallets & Transfers
- [ ] สร้าง Wallet ได้
- [ ] Archive Wallet ได้
- [ ] โอนเงินได้
- [ ] ป้องกันการโอนเงินผิด Wallet
- [ ] ยอดเงินถูกต้องหลังการโอน

## Planning
- [ ] สร้าง Budget ได้
- [ ] แสดง Budget Usage ได้
- [ ] สร้าง Savings Goal ได้
- [ ] เพิ่มและถอนเงินจาก Goal ได้

## Automation
- [ ] Recurring Transaction ทำงานตามกำหนด
- [ ] ป้องกันการสร้าง Transaction ซ้ำ
- [ ] Bill Reminder ทำงานได้
- [ ] Notification แสดงถูกต้อง

## SaaS & Admin
- [ ] สมัครแพ็กเกจได้
- [ ] ตรวจสอบ Payment Webhook ได้
- [ ] Admin จัดการผู้ใช้งานได้
- [ ] Admin ไม่สามารถเข้าถึงข้อมูลการเงินส่วนบุคคลโดยไม่มีสิทธิ์

---

## 26. Definition of Done

ถือว่าเอกสาร USER-FLOW.md พร้อมสำหรับการพัฒนาเมื่อ:

- [ ] ครอบคลุม Guest, User และ Admin
- [ ] มี Authentication Flow
- [ ] มี Core Finance Flow
- [ ] มี Validation และ Error States
- [ ] มี Empty และ Loading States
- [ ] มี Responsive Behavior
- [ ] มี Route Structure
- [ ] กำหนด MVP Priority
- [ ] Acceptance Criteria สามารถนำไปทดสอบได้

---

**Document Status:** USER-FLOW.md v1.0 — Draft

**Next Document:** `DESIGN.md`

เอกสารถัดไปจะกำหนด Design System เช่น Color Palette, Typography, Spacing, Components, Layout, Responsive Rules และ UI Guidelines เพื่อให้ทุกหน้าของระบบมีรูปแบบการออกแบบที่สอดคล้องกัน