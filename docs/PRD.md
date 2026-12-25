# Product Requirements Document (PRD)
# Personal Finance Management System

> Version: 1.0.0  
> Status: Draft  
> Product Type: SaaS Web Application  
> Target Platform: Responsive Web Application  
> Primary Language: Thai  
> Default Currency: THB (Thai Baht)  
> Technology: Next.js + TypeScript + Tailwind CSS  
> Database: PostgreSQL  
> ORM: Prisma

---

# 1. Product Overview

## 1.1 Product Description

Personal Finance Management System เป็นแพลตฟอร์มบริหารจัดการการเงินส่วนบุคคลในรูปแบบ SaaS ที่ช่วยให้ผู้ใช้งานสามารถจัดการรายรับ รายจ่าย บัญชีทางการเงิน งบประมาณ และเป้าหมายการออมเงินได้ภายในระบบเดียว

ระบบมุ่งเน้นการช่วยให้ผู้ใช้เข้าใจพฤติกรรมการใช้เงิน สามารถวางแผนการเงินได้อย่างมีประสิทธิภาพ และติดตามสถานะทางการเงินผ่าน Dashboard และ Financial Analytics

## 1.2 Product Vision

สร้างแพลตฟอร์มบริหารจัดการการเงินส่วนบุคคลที่ใช้งานง่าย ปลอดภัย และช่วยให้ทุกคนสามารถวางแผนทางการเงินได้อย่างเป็นระบบ

## 1.3 Product Goals

1. ช่วยให้ผู้ใช้บันทึกรายรับและรายจ่ายได้สะดวก
2. แสดงยอดเงินคงเหลือจากทุกบัญชี
3. ช่วยควบคุมค่าใช้จ่ายผ่านระบบ Budget
4. สนับสนุนการวางแผนและติดตามเป้าหมายการออม
5. วิเคราะห์พฤติกรรมการใช้จ่าย
6. สร้างรายงานทางการเงินที่เข้าใจง่าย
7. รองรับการขยายเป็น SaaS เชิงพาณิชย์

## 1.4 Target Audience

| User Group | Description | Needs |
|---|---|---|
| Students | นักเรียนและนักศึกษา | จัดการเงินรายวัน |
| Employees | พนักงานบริษัท | ติดตามเงินเดือนและค่าใช้จ่าย |
| Freelancers | ผู้ประกอบอาชีพอิสระ | จัดการรายรับหลายช่องทาง |
| Personal Finance Users | ผู้สนใจวางแผนการเงิน | วิเคราะห์และวางแผนการออม |

## 1.5 Product Platforms

- Desktop Web
- Tablet Web
- Mobile Web
- Responsive Layout

---

# 2. User Roles & Permissions

ระบบแบ่งผู้ใช้งานออกเป็น 3 Roles

## 2.1 Guest

ผู้ใช้งานที่ยังไม่ได้สมัครสมาชิก

Permissions:
- เข้าถึง Landing Page
- ดูข้อมูลผลิตภัณฑ์
- ดู Pricing
- สมัครสมาชิก
- เข้าสู่ระบบ
- ติดต่อทีมงาน

## 2.2 User

สมาชิกที่สมัครและเข้าสู่ระบบแล้ว

Permissions:
- จัดการข้อมูลส่วนตัว
- จัดการรายรับและรายจ่าย
- จัดการบัญชีและกระเป๋าเงิน
- จัดการหมวดหมู่
- จัดการงบประมาณ
- จัดการเป้าหมายการออม
- ดู Dashboard
- ดู Analytics และ Reports
- จัดการ Notifications
- จัดการ Subscription

## 2.3 Admin

ผู้ดูแลระบบแพลตฟอร์ม

Permissions:
- ดูภาพรวมแพลตฟอร์ม
- จัดการสมาชิก
- ระงับหรือเปิดใช้งานสมาชิก
- จัดการแพ็กเกจ
- จัดการ Subscription
- ตรวจสอบ Payment Records
- จัดการ Default Categories
- จัดการประกาศระบบ
- ดู Audit Logs
- จัดการ System Settings

ข้อจำกัด:
Admin ไม่มีสิทธิ์อ่านรายละเอียดธุรกรรมส่วนบุคคลของสมาชิกโดยอัตโนมัติ

---

# 3. Scope of Product

## 3.1 In Scope

ฟังก์ชันที่อยู่ภายในขอบเขตการพัฒนา

### Core Modules
1. Authentication & Authorization
2. User Profile Management
3. Dashboard
4. Transaction Management
5. Wallet Management
6. Category Management
7. Transfer Management
8. Budget Management
9. Savings Goals
10. Financial Analytics
11. User Settings

### Extended Modules
12. Recurring Transactions
13. Bill Management
14. Notification Center
15. Reports & Export
16. Subscription Management
17. Admin Dashboard

## 3.2 Out of Scope

ฟังก์ชันที่ยังไม่รวมในการพัฒนาระยะแรก

- เชื่อมต่อบัญชีธนาคารโดยตรง
- ดึงธุรกรรมจากธนาคารอัตโนมัติ
- ระบบซื้อขายหลักทรัพย์
- ระบบบัญชีสำหรับบริษัท
- ระบบออกใบกำกับภาษี
- ระบบสินเชื่อและปล่อยกู้
- การคำนวณภาษีส่วนบุคคลแบบเต็มรูปแบบ
- AI Financial Advisor
- Native iOS / Android Application

---

# 4. Functional Requirements

Priority Definition:

- MUST: จำเป็นสำหรับ MVP
- SHOULD: ควรมีในผลิตภัณฑ์
- COULD: สามารถเพิ่มภายหลัง

## 4.1 Authentication & User Management

### AUTH-01: User Registration
Priority: MUST

Description:
ผู้ใช้งานสามารถสมัครสมาชิกด้วย Email และ Password

Input Fields:
- Full Name
- Email
- Password
- Confirm Password
- Accept Terms and Privacy Policy

Business Rules:
- Email ต้องไม่ซ้ำ
- Password ต้องผ่านเกณฑ์ความปลอดภัย
- ต้องยอมรับ Terms and Privacy Policy
- Password ต้องถูก Hash ก่อนจัดเก็บ
- สถานะบัญชีเริ่มต้นเป็น PENDING_VERIFICATION หากกำหนดให้ยืนยันอีเมลก่อนใช้งาน

Acceptance Criteria:
- สามารถสมัครสมาชิกได้
- ปฏิเสธ Email ที่มีอยู่แล้ว
- ปฏิเสธ Password ที่ไม่ผ่าน Validation
- แสดงข้อความ Error ที่เข้าใจง่าย
- ส่งอีเมลยืนยันบัญชีได้

### AUTH-02: Login
Priority: MUST

Description:
ผู้ใช้สามารถเข้าสู่ระบบด้วย Email และ Password

Acceptance Criteria:
- Login สำเร็จเมื่อข้อมูลถูกต้อง
- ปฏิเสธข้อมูลที่ไม่ถูกต้อง
- ตรวจสอบสถานะบัญชี
- สร้าง Session อย่างปลอดภัย
- Redirect ไป Dashboard หลัง Login

### AUTH-03: Logout
Priority: MUST

- สามารถออกจากระบบได้
- Session ปัจจุบันต้องถูกยกเลิก
- ไม่สามารถเข้าถึง Protected Pages หลัง Logout

### AUTH-04: Forgot Password
Priority: MUST

- ผู้ใช้สามารถร้องขอ Reset Password
- ส่ง Reset Link ไป Email
- Token ต้องมีวันหมดอายุ
- Token ใช้ได้เพียงครั้งเดียว

### AUTH-05: User Profile
Priority: MUST

ข้อมูล:
- Full Name
- Email
- Profile Image
- Phone Number
- Timezone
- Preferred Language

### AUTH-06: Account Security
Priority: MUST

- เปลี่ยน Password
- ลบบัญชีผู้ใช้
- จัดการ Session
- ยืนยันตัวตนก่อนดำเนินการสำคัญ

---

## 4.2 Dashboard

### DASH-01: Financial Summary
Priority: MUST

แสดงข้อมูล:
- Total Balance
- Total Income
- Total Expense
- Net Cash Flow

Business Rules:

Total Balance:
ผลรวมยอดเงินคงเหลือจาก Wallet ที่ยังเปิดใช้งาน

Total Income:
ผลรวมรายรับในช่วงเวลาที่เลือก

Total Expense:
ผลรวมรายจ่ายในช่วงเวลาที่เลือก

Net Cash Flow:
Total Income - Total Expense

### DASH-02: Income vs Expense Chart
Priority: MUST

- แสดงกราฟรายรับเทียบรายจ่าย
- รองรับการแสดงข้อมูลรายวันและรายเดือน
- สามารถเลือกช่วงเวลาได้

### DASH-03: Expense Breakdown
Priority: MUST

- แสดงสัดส่วนรายจ่ายตาม Category
- ใช้ Donut Chart หรือ Pie Chart
- แสดงชื่อหมวดหมู่และจำนวนเงิน
- แสดงเปอร์เซ็นต์ของแต่ละหมวดหมู่

### DASH-04: Recent Transactions
Priority: MUST

- แสดงธุรกรรมล่าสุด
- แสดงวันที่ ประเภท หมวดหมู่ และจำนวนเงิน
- คลิกเพื่อดูรายละเอียดได้

### DASH-05: Budget Overview
Priority: SHOULD

- แสดงงบประมาณที่กำหนด
- แสดงยอดที่ใช้ไป
- แสดงยอดคงเหลือ
- แสดงเปอร์เซ็นต์การใช้ Budget

### DASH-06: Quick Actions
Priority: MUST

ปุ่มลัด:
- Add Income
- Add Expense
- Transfer Money
- Create Budget

---

## 4.3 Transaction Management

### TRANS-01: Create Transaction
Priority: MUST

ผู้ใช้สามารถเพิ่มรายการรายรับหรือรายจ่าย

Input Fields:
- Transaction Type
- Amount
- Category
- Wallet
- Transaction Date
- Description
- Notes
- Receipt Attachment

Business Rules:
- Amount ต้องมากกว่า 0
- Wallet ต้องเป็นของผู้ใช้งานปัจจุบัน
- Category ต้องเป็นประเภทเดียวกับ Transaction
- Transaction Date ต้องผ่าน Validation
- ห้ามสร้างธุรกรรมโดยอ้างอิง Wallet ของผู้ใช้อื่น
- การบันทึกและการอัปเดตยอดต้องสำเร็จภายใน Database Transaction เดียวกัน

### TRANS-02: Edit Transaction
Priority: MUST

- สามารถแก้ไขข้อมูลได้
- ตรวจสอบ Ownership ก่อนแก้ไข
- ปรับผลกระทบต่อยอด Wallet ให้ถูกต้อง
- บันทึกประวัติการแก้ไขที่จำเป็น

### TRANS-03: Delete Transaction
Priority: MUST

- แสดง Confirmation Dialog
- ตรวจสอบ Ownership
- ปรับยอดเงินให้ถูกต้อง
- เก็บ Audit History ตามนโยบายระบบ

### TRANS-04: Search & Filter
Priority: MUST

รองรับ:
- Search by Description
- Filter by Type
- Filter by Category
- Filter by Wallet
- Filter by Date Range
- Filter by Amount Range
- Sort by Date
- Sort by Amount

### TRANS-05: Transaction Details
Priority: MUST

แสดง:
- Transaction ID
- Type
- Amount
- Category
- Wallet
- Date
- Description
- Notes
- Attachment
- Created At
- Updated At

### TRANS-06: Receipt Attachment
Priority: SHOULD

- รองรับ JPG, JPEG, PNG, WEBP, PDF
- จำกัดขนาดไฟล์
- ตรวจสอบ MIME Type
- จัดเก็บไฟล์ใน Object Storage
- ตรวจสอบสิทธิ์ก่อนเข้าถึงไฟล์

### TRANS-07: Pagination
Priority: MUST

- รองรับ Pagination
- กำหนดจำนวนรายการต่อหน้า
- แสดงจำนวนรายการทั้งหมด
- คงค่าตัวกรองเมื่อเปลี่ยนหน้า

---

## 4.4 Wallet Management

### WALLET-01: Create Wallet
Priority: MUST

Input:
- Wallet Name
- Wallet Type
- Currency
- Initial Balance
- Icon
- Color

Wallet Types:
- CASH
- BANK
- EWALLET
- SAVINGS
- OTHER

### WALLET-02: Edit Wallet
Priority: MUST

- แก้ไขชื่อ
- แก้ไข Icon และ Color
- แก้ไขข้อมูลทั่วไป
- ไม่อนุญาตให้เปลี่ยน Currency เมื่อมีธุรกรรมแล้วโดยไม่มีขั้นตอนแปลงสกุลเงินที่ถูกต้อง

### WALLET-03: Delete Wallet
Priority: MUST

- ตรวจสอบว่ามีธุรกรรมหรือไม่
- ไม่อนุญาตให้ลบ Wallet ที่มีประวัติทางการเงินโดยตรง
- ใช้วิธี Archive Wallet แทน
- Wallet ที่ Archive แล้วต้องยังสามารถแสดงในประวัติย้อนหลังได้

### WALLET-04: Wallet Balance
Priority: MUST

สูตร:

Current Balance =
Initial Balance
+ Income
- Expense
+ Transfer In
- Transfer Out

### WALLET-05: Multiple Wallets
Priority: MUST

- รองรับหลาย Wallet
- แสดงยอดเงินแยกแต่ละบัญชี
- แสดงยอดเงินรวมเฉพาะ Wallet ที่ใช้สกุลเงินเดียวกัน
- ห้ามบวกรวมยอดเงินต่างสกุลเงินโดยตรง

---

## 4.5 Transfer Management

### TRANSFER-01: Transfer Money
Priority: MUST

Input:
- Source Wallet
- Destination Wallet
- Amount
- Transfer Date
- Description

Business Rules:
- Source และ Destination ต้องไม่ใช่ Wallet เดียวกัน
- ทั้งสอง Wallet ต้องเป็นของผู้ใช้คนเดียวกัน
- จำนวนเงินต้องมากกว่า 0
- ยอดเงินต้นทางต้องเพียงพอ
- การโอนต้องทำงานแบบ Atomic Database Transaction
- ป้องกันการประมวลผลคำขอซ้ำ

กรณีโอนต่างสกุลเงินให้ปิดการใช้งานใน MVP จนกว่าจะรองรับ Exchange Rate และการแปลงยอดอย่างครบถ้วน

---

## 4.6 Category Management

### CAT-01: Default Categories
Priority: MUST

ระบบต้องมี Default Categories สำหรับรายรับและรายจ่าย

Income:
- Salary
- Business
- Freelance
- Investment
- Bonus
- Other Income

Expense:
- Food
- Transportation
- Shopping
- Housing
- Healthcare
- Education
- Entertainment
- Bills
- Other Expense

### CAT-02: Custom Categories
Priority: MUST

- สร้าง Category ได้
- แก้ไข Category ได้
- กำหนด Icon ได้
- กำหนด Color ได้
- ลบ Category ได้เมื่อไม่มีข้อมูลอ้างอิง หรือ Archive เมื่อมีธุรกรรมอยู่แล้ว

### CAT-03: Category Validation
Priority: MUST

- Income Transaction ต้องใช้ Income Category
- Expense Transaction ต้องใช้ Expense Category
- ตรวจสอบ Category Ownership

---

## 4.7 Budget Management

### BUDGET-01: Create Budget
Priority: MUST

Input:
- Budget Name
- Budget Period
- Start Date
- End Date
- Total Amount
- Categories

### BUDGET-02: Track Budget
Priority: MUST

แสดง:
- Budget Amount
- Spent Amount
- Remaining Amount
- Usage Percentage

สูตร:

Remaining = Budget - Spent

Usage Percentage = (Spent / Budget) × 100

### BUDGET-03: Budget Alerts
Priority: SHOULD

แจ้งเตือนเมื่อ:
- ใช้งบถึง 80%
- ใช้งบถึง 90%
- ใช้งบถึง 100%
- ใช้งบเกินกำหนด

ป้องกันการส่งแจ้งเตือนซ้ำสำหรับระดับเดียวกันในรอบงบประมาณเดียวกัน

### BUDGET-04: Budget Comparison
Priority: SHOULD

- เปรียบเทียบ Budget กับช่วงก่อนหน้า
- เปรียบเทียบค่าใช้จ่ายตาม Category
- แสดงแนวโน้มการใช้จ่าย

---

## 4.8 Savings Goals

### SAVING-01: Create Goal
Priority: MUST

Input:
- Goal Name
- Target Amount
- Target Date
- Description
- Icon

### SAVING-02: Contribution
Priority: MUST

- เพิ่มเงินออมเข้า Goal
- ลดเงินออมจาก Goal
- ดูประวัติการเพิ่มและถอน
- คำนวณยอดออมสะสม

การจัดสรรเงินออมต้องไม่ถูกนับเป็นรายจ่ายซ้ำ

### SAVING-03: Goal Progress
Priority: MUST

Progress = (Saved Amount / Target Amount) × 100

แสดง:
- Target Amount
- Saved Amount
- Remaining Amount
- Progress Percentage
- Target Date

---

## 4.9 Recurring Transactions

Priority: SHOULD

รองรับ:
- Daily
- Weekly
- Monthly
- Yearly

Features:
- สร้างรายการประจำ
- แก้ไขรายการประจำ
- หยุดรายการประจำ
- กำหนดวันเริ่มต้นและสิ้นสุด
- กำหนด Next Run Date
- สร้าง Transaction อัตโนมัติ
- ป้องกันการสร้างรายการซ้ำ

ต้องมี Background Job และ Idempotency Key สำหรับการประมวลผลแต่ละรอบ

---

## 4.10 Bill Management

Priority: SHOULD

Features:
- เพิ่มรายการบิล
- กำหนดวันครบกำหนด
- กำหนดจำนวนเงิน
- กำหนด Category
- กำหนด Wallet ที่ใช้ชำระ
- ติดตามสถานะ
- บันทึกการชำระเงิน

Bill Status:
- PENDING
- PAID
- OVERDUE
- CANCELLED

---

## 4.11 Analytics

Priority: SHOULD

### ANA-01: Income Analytics
- วิเคราะห์รายรับ
- เปรียบเทียบรายรับรายเดือน
- แสดงรายรับตาม Category

### ANA-02: Expense Analytics
- วิเคราะห์รายจ่าย
- แสดง Category ที่ใช้เงินมากที่สุด
- เปรียบเทียบรายจ่ายรายเดือน
- แสดง Spending Trends

### ANA-03: Savings Analytics
- วิเคราะห์อัตราการออม
- แสดงความคืบหน้าของ Savings Goals
- เปรียบเทียบยอดออมแต่ละเดือน

### ANA-04: Financial Reports
- Daily Report
- Monthly Report
- Yearly Report
- Custom Date Range

---

## 4.12 Reports & Export

Priority: SHOULD

Supported Formats:
- CSV
- XLSX
- PDF

Requirements:
- Export ตามช่วงวันที่
- Export ตาม Category
- Export ตาม Wallet
- Export ตาม Transaction Type
- ตรวจสอบสิทธิ์ข้อมูลก่อน Export

---

## 4.13 Notification Center

Priority: SHOULD

Notification Types:
- BUDGET_WARNING
- BUDGET_EXCEEDED
- BILL_REMINDER
- BILL_OVERDUE
- SAVINGS_GOAL_COMPLETED
- RECURRING_TRANSACTION
- SYSTEM_ANNOUNCEMENT

Features:
- แสดงรายการแจ้งเตือน
- อ่านแจ้งเตือน
- ลบแจ้งเตือน
- Mark All as Read
- ตั้งค่าการแจ้งเตือน

---

## 4.14 Subscription Management

Priority: COULD

รองรับ:
- Free Plan
- Premium Monthly
- Premium Yearly

Features:
- ดูแพ็กเกจ
- สมัครแพ็กเกจ
- เปลี่ยนแพ็กเกจ
- ยกเลิก Subscription
- ดูประวัติการชำระเงิน
- ตรวจสอบสถานะ Subscription

Payment Status:
- PENDING
- PAID
- FAILED
- REFUNDED

การเปลี่ยนสถานะการชำระเงินต้องเกิดจากการตรวจสอบ Payment Provider Webhook ที่ผ่านการยืนยันแล้ว ไม่เชื่อถือสถานะจาก Frontend เพียงอย่างเดียว

---

## 4.15 Admin Dashboard

Priority: SHOULD

Features:
- Dashboard Overview
- User Management
- User Status Management
- Plan Management
- Subscription Management
- Payment Management
- Default Category Management
- System Announcement
- Audit Logs
- System Settings

---

# 5. Sitemap

## Public Pages

- /
- /pricing
- /about
- /contact
- /login
- /register
- /forgot-password
- /reset-password
- /verify-email

## User Application

- /dashboard
- /transactions
- /transactions/new
- /transactions/[id]
- /accounts
- /categories
- /budgets
- /savings-goals
- /recurring
- /bills
- /analytics
- /reports
- /notifications
- /settings/profile
- /settings/preferences
- /settings/security
- /settings/subscription

## Admin Application

- /admin
- /admin/users
- /admin/users/[id]
- /admin/plans
- /admin/subscriptions
- /admin/payments
- /admin/categories
- /admin/announcements
- /admin/audit-logs
- /admin/settings

---

# 6. Core Business Rules

ส่วนนี้เป็นกฎทางธุรกิจที่ทุก Module ต้องปฏิบัติตาม

## BR-01: User Data Isolation

ผู้ใช้สามารถเข้าถึงข้อมูลที่เป็นของตนเองเท่านั้น

ทุก Server Action และ API ต้องตรวจสอบ User ID จาก Session ที่ผ่านการยืนยันแล้ว

ห้ามเชื่อถือ user_id ที่ส่งมาจาก Client โดยตรง

## BR-02: Financial Calculation

สูตรการคำนวณยอดเงิน:

Wallet Balance =
Opening Balance
+ Income
- Expense
+ Transfer In
- Transfer Out

## BR-03: Income & Expense Separation

- Income เพิ่มยอดเงินใน Wallet
- Expense ลดเงินใน Wallet
- Transfer ไม่ถูกนับเป็น Income หรือ Expense

## BR-04: Transaction Integrity

การสร้าง แก้ไข และลบธุรกรรมต้องอัปเดตข้อมูลทางการเงินอย่างสอดคล้องกัน

หากมีข้อผิดพลาดระหว่างการบันทึก ต้อง Rollback ทุกการเปลี่ยนแปลงที่เกี่ยวข้อง

## BR-05: Currency

- ใช้ THB เป็น Default Currency
- เก็บ Currency Code ใน Wallet
- ห้ามรวมยอดเงินต่างสกุลเงินโดยไม่มีการแปลง
- ใช้ Decimal สำหรับจำนวนเงิน

## BR-06: Date and Time

- จัดเก็บ Timestamp เป็น UTC
- แสดงวันที่ตาม Timezone ของผู้ใช้
- ใช้ Date Range ที่ชัดเจนในการคำนวณรายงาน
- กำหนดขอบเขตเดือนและปีตาม Timezone ของผู้ใช้

## BR-07: Archived Records

ข้อมูลที่มีความสัมพันธ์กับธุรกรรมในอดีตไม่ควรถูกลบถาวรโดยไม่ตรวจสอบผลกระทบ

## BR-08: Budget Calculation

คำนวณจาก Expense Transactions ที่อยู่ในช่วงเวลาของ Budget และตรงกับ Category ที่กำหนด

## BR-09: Savings Calculation

เงินออมเป็นการจัดสรรเงิน ไม่ใช่ค่าใช้จ่ายเพิ่มเติม

## BR-10: Subscription Access

การเข้าถึง Premium Features ต้องตรวจสอบสถานะ Subscription ฝั่ง Server

---

# 7. Non-Functional Requirements

## 7.1 Security

- Password Hashing
- Secure Session Management
- Role-Based Access Control
- Server-Side Authorization
- Input Validation
- SQL Injection Prevention
- XSS Prevention
- CSRF Protection ตามรูปแบบการ Authentication
- Rate Limiting
- Secure File Upload
- Payment Webhook Verification
- Environment Secrets Management

## 7.2 Performance

- ใช้ Database Index
- ใช้ Pagination
- หลีกเลี่ยง N+1 Queries
- Optimize Dashboard Queries
- ใช้ Caching เฉพาะข้อมูลที่เหมาะสม
- Lazy Load Components ที่ไม่จำเป็นต้องโหลดทันที

## 7.3 Responsive Design

รองรับ:
- Mobile: 320px ขึ้นไป
- Tablet: 768px ขึ้นไป
- Desktop: 1024px ขึ้นไป

## 7.4 Accessibility

- Semantic HTML
- Keyboard Navigation
- Accessible Form Labels
- Color Contrast
- Screen Reader Support
- Visible Focus States

## 7.5 Reliability

- Database Backup
- Error Logging
- Monitoring
- Graceful Error Handling
- Transaction Rollback
- Idempotent Background Jobs

## 7.6 Privacy

- จำกัดการเข้าถึงข้อมูล
- มี Privacy Policy
- มี Terms of Service
- รองรับการขอใช้สิทธิในข้อมูลส่วนบุคคล
- รองรับการลบบัญชีและจัดการข้อมูลตามนโยบายการเก็บรักษา
- ออกแบบให้สอดคล้องกับ PDPA ของประเทศไทย

---

# 8. Acceptance Criteria

ระบบจะถือว่าผ่าน MVP เมื่อเงื่อนไขต่อไปนี้สำเร็จ

## Authentication
- สมัครสมาชิกได้
- Login และ Logout ได้
- Reset Password ได้
- Protected Routes ทำงานถูกต้อง

## Transaction
- เพิ่มรายรับได้
- เพิ่มรายจ่ายได้
- แก้ไขและลบได้
- ค้นหาและกรองได้
- Pagination ทำงานได้

## Wallet
- สร้าง Wallet ได้
- แสดงยอดเงินถูกต้อง
- โอนเงินได้
- ป้องกันยอดเงินติดลบตาม Business Rules

## Dashboard
- แสดงยอดเงินรวม
- แสดงรายรับ
- แสดงรายจ่าย
- แสดงกราฟ
- ข้อมูลตรงกับฐานข้อมูล

## Budget
- สร้าง Budget ได้
- คำนวณยอดใช้จ่ายได้
- แสดงยอดคงเหลือได้
- แจ้งเตือนเมื่อใกล้ถึงงบ

## Security
- User ไม่สามารถเข้าถึงข้อมูลของผู้อื่น
- Admin และ User มีสิทธิ์ต่างกัน
- ตรวจสอบข้อมูลฝั่ง Server
- ป้องกันการส่ง Request ซ้ำในกระบวนการทางการเงิน

---

# 9. Development Roadmap

## Phase 1: Foundation

- Project Setup
- Database Setup
- Prisma Setup
- Authentication
- Authorization
- User Profile
- Dashboard Layout

Deliverable:
ระบบพื้นฐานที่สามารถสมัครสมาชิกและเข้าสู่ระบบได้

## Phase 2: Core Finance

- Wallet Management
- Category Management
- Transaction CRUD
- Transfer Management
- Dashboard Calculation
- Search & Filter

Deliverable:
ระบบบริหารรายรับรายจ่ายที่ใช้งานได้จริง

## Phase 3: Financial Planning

- Budget Management
- Savings Goals
- Recurring Transactions
- Bill Management
- Notification Center

Deliverable:
ระบบวางแผนการเงิน

## Phase 4: Analytics & Reporting

- Financial Analytics
- Reports
- CSV / Excel Export
- PDF Export

Deliverable:
ระบบวิเคราะห์และรายงานการเงิน

## Phase 5: Commercial Features

- Admin Dashboard
- Subscription Management
- Payment Gateway
- Feature Restrictions
- Usage Limits

Deliverable:
แพลตฟอร์ม SaaS พร้อมระบบสมาชิกแบบ Free / Premium

## Phase 6: Production

- Unit Testing
- Integration Testing
- E2E Testing
- Security Testing
- Performance Testing
- Backup
- Monitoring
- Deployment

Deliverable:
ระบบพร้อมเปิดให้ผู้ใช้ทั่วไปเข้าถึง

---

# 10. Testing Strategy

## Unit Testing

ทดสอบ:
- Financial Calculation
- Wallet Balance
- Budget Calculation
- Savings Progress
- Date Range Calculation
- Validation Rules

## Integration Testing

ทดสอบ:
- Authentication
- Transaction Creation
- Transaction Update
- Transaction Deletion
- Transfer Processing
- Database Relationships
- Authorization

## E2E Testing

ทดสอบ User Journey:
1. สมัครสมาชิก
2. ยืนยัน Email
3. Login
4. สร้าง Wallet
5. เพิ่มรายรับ
6. เพิ่มรายจ่าย
7. ตรวจสอบ Dashboard
8. สร้าง Budget
9. ตรวจสอบ Analytics

## Security Testing

- Unauthorized Access
- IDOR
- Cross-User Data Access
- Invalid Input
- Rate Limiting
- File Upload Validation
- Session Security

---

# 11. Success Metrics (KPIs)

ตัวชี้วัดความสำเร็จของผลิตภัณฑ์

| Metric | Purpose |
|---|---|
| Registration Rate | จำนวนผู้สมัครสมาชิก |
| Activation Rate | จำนวนผู้ใช้ที่ตั้งค่าบัญชีและเริ่มบันทึกธุรกรรม |
| Daily Active Users | ผู้ใช้ต่อวัน |
| Monthly Active Users | ผู้ใช้ต่อเดือน |
| Transaction Volume | จำนวนธุรกรรม |
| User Retention | การกลับมาใช้งาน |
| Free-to-Premium Conversion | อัตราการเปลี่ยนเป็นสมาชิก Premium |
| Churn Rate | อัตราการยกเลิกสมาชิก |

---

# 12. Technical Constraints

1. ใช้ Next.js App Router
2. ใช้ TypeScript แบบ Strict Mode
3. ใช้ Tailwind CSS
4. ใช้ PostgreSQL
5. ใช้ Prisma ORM
6. ใช้ Server Components เป็นค่าเริ่มต้น
7. ใช้ Client Components เฉพาะส่วนที่ต้องมี Interaction
8. ตรวจสอบข้อมูลด้วย Zod ทั้งฝั่ง Client และ Server
9. แยก Business Logic ออกจาก UI
10. ห้ามเข้าถึง Database โดยตรงจาก Client Components
11. ทุก Protected Resource ต้องตรวจสอบ Authorization ฝั่ง Server
12. ใช้ Database Transactions กับกระบวนการทางการเงินที่เกี่ยวข้อง

---

# 13. Definition of Done

Feature จะถือว่าเสร็จสมบูรณ์เมื่อ:

- Functional Requirements ผ่าน
- Acceptance Criteria ผ่าน
- UI Responsive
- Validation ทำงาน
- Error Handling ครบถ้วน
- Authorization ถูกต้อง
- Unit Tests ผ่าน
- Integration Tests ผ่านตามขอบเขต
- ไม่มี Critical Bugs
- มีเอกสารประกอบที่จำเป็น

---

# 14. Future Enhancements

ฟังก์ชันที่สามารถต่อยอดในอนาคต:

- AI Financial Insights
- AI Spending Analysis
- Receipt OCR
- Multi-Currency Conversion
- Bank Integration
- Shared Household Finance
- Family Budget
- Debt Management
- Net Worth Tracking
- Mobile Application
- Advanced Financial Planning

---

# 15. Final Product Scope

ผลิตภัณฑ์นี้จะพัฒนาเป็น SaaS Personal Finance Platform ที่ครอบคลุม 3 ส่วนหลัก:

**Personal Finance**
- Income & Expense
- Wallets
- Categories
- Transfers

**Financial Planning**
- Budgets
- Savings Goals
- Recurring Transactions
- Bill Reminders
- Analytics

**SaaS Platform**
- Authentication
- User Management
- Subscription
- Payment Gateway
- Admin Dashboard
- Security & Monitoring

เอกสารฉบับนี้เป็น Product Scope หลักสำหรับการพัฒนา Version 1.0 โดยให้ความสำคัญกับความถูกต้องของข้อมูลทางการเงิน ความปลอดภัย และประสบการณ์การใช้งานเป็นอันดับแรก

---

**Document End**

Version: 1.0.0  
Status: Draft  
Owner: Product Team  
Product: Personal Finance Management System