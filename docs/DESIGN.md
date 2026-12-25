# DESIGN.md

# Design System — Personal Finance Management SaaS

> **Document Version:** 1.0  
> **Status:** Draft  
> **Product:** Personal Finance Management System  
> **Design Direction:** Modern Minimalist Finance SaaS  
> **Frontend:** Next.js + TypeScript  
> **Styling:** Tailwind CSS  
> **Component Library:** shadcn/ui  
> **Icons:** Lucide React  
> **Charts:** Recharts

---

# 1. Visual Theme & Design Philosophy

## 1.1 Design Direction

**Modern Minimalist Finance Dashboard**

ระบบควรมีภาพลักษณ์ที่ทันสมัย สะอาดตา เรียบง่าย และน่าเชื่อถือ โดยเน้นการแสดงข้อมูลทางการเงินให้ผู้ใช้เข้าใจได้อย่างรวดเร็ว

### Core Design Principles

1. **Minimalism:** ลดองค์ประกอบที่ไม่จำเป็น ใช้พื้นที่ว่างอย่างเหมาะสม
2. **Clarity:** ตัวเลขทางการเงินและข้อมูลสำคัญต้องอ่านง่าย
3. **Consistency:** ใช้สี Typography และ Spacing ในรูปแบบเดียวกัน
4. **Usability:** Action ที่สำคัญต้องเข้าถึงได้ง่าย
5. **Trust:** ใช้การออกแบบที่ดูน่าเชื่อถือ ไม่ใช้สีหรือเอฟเฟกต์ที่รบกวนสายตา
6. **Responsive:** รองรับ Desktop, Tablet และ Mobile

## 1.2 Visual Characteristics

| Property | Design Direction |
|---|---|
| Style | Modern Minimalist |
| Mood | Calm, Clean, Professional |
| Layout | Structured Dashboard |
| Background | Soft Neutral |
| Surface | White / Neutral Surface |
| Border | Subtle |
| Shadow | Soft and Minimal |
| Corner Radius | Medium |
| Typography | Modern Sans-serif |
| Icon Style | Lucide Outline |
| Animation | Subtle and Functional |

## 1.3 Design Inspiration

ภาพรวมควรใกล้เคียงกับผลิตภัณฑ์ประเภท:

- Modern Banking Dashboard
- Personal Finance SaaS
- Minimal Productivity Application
- Premium Financial Management Tool

หลีกเลี่ยง:
- Gradient ที่มีความเข้มสูง
- Glassmorphism มากเกินไป
- Card ที่มี Shadow หนัก
- สีสันหลากหลายโดยไม่มีความหมาย
- การใช้ Icon หลายรูปแบบปะปนกัน

---

# 2. Color Palette

## 2.1 Primary Color Palette

ใช้สีเขียวเข้มเป็นสีหลัก เพื่อสื่อถึงการเงิน ความมั่นคง และการเติบโต

| Token | Hex | Usage |
|---|---|---|
| Primary | `#166534` | Primary Button / Active State |
| Primary Hover | `#14532D` | Button Hover |
| Primary Light | `#DCFCE7` | Soft Highlight |
| Primary Foreground | `#FFFFFF` | Text on Primary |

## 2.2 Neutral Colors

| Token | Hex | Usage |
|---|---|---|
| Background | `#F8FAFC` | Main Background |
| Surface | `#FFFFFF` | Cards / Dialog |
| Surface Secondary | `#F1F5F9` | Secondary Surface |
| Border | `#E2E8F0` | Borders / Dividers |
| Border Strong | `#CBD5E1` | Emphasized Border |
| Text Primary | `#0F172A` | Headings / Main Text |
| Text Secondary | `#475569` | Secondary Text |
| Text Muted | `#94A3B8` | Placeholder / Metadata |

## 2.3 Financial Colors

กำหนดสีตามความหมายของข้อมูลทางการเงิน

| Token | Hex | Usage |
|---|---|---|
| Income | `#16A34A` | รายรับ |
| Income Background | `#DCFCE7` | Income Badge |
| Expense | `#DC2626` | รายจ่าย |
| Expense Background | `#FEE2E2` | Expense Badge |
| Transfer | `#2563EB` | โอนเงิน |
| Transfer Background | `#DBEAFE` | Transfer Badge |
| Warning | `#D97706` | Budget Warning |
| Warning Background | `#FEF3C7` | Warning Badge |
| Success | `#16A34A` | Success State |
| Danger | `#DC2626` | Error / Destructive |
| Info | `#2563EB` | Information |

**Important:** สีรายรับและรายจ่ายต้องใช้ร่วมกับข้อความหรือ Icon เสมอ ไม่ใช้สีเพียงอย่างเดียวในการสื่อความหมาย

## 2.4 Dark Mode Palette

| Token | Hex |
|---|---|
| Background | `#020617` |
| Surface | `#0F172A` |
| Surface Secondary | `#1E293B` |
| Border | `#334155` |
| Text Primary | `#F8FAFC` |
| Text Secondary | `#CBD5E1` |
| Text Muted | `#94A3B8` |
| Primary | `#4ADE80` |
| Income | `#4ADE80` |
| Expense | `#F87171` |
| Transfer | `#60A5FA` |

Dark Mode ต้องรักษา Contrast ของข้อความ ตัวเลข และกราฟให้อ่านง่าย

---

# 3. Typography

## 3.1 Font Family

แนะนำให้ใช้:

**Primary:** IBM Plex Sans Thai

**Alternative:** Noto Sans Thai

เหตุผล:
- อ่านภาษาไทยและภาษาอังกฤษได้ดี
- เหมาะกับ Dashboard ที่มีตัวเลขจำนวนมาก
- มีภาพลักษณ์ทันสมัยและเป็นมืออาชีพ

## 3.2 Typography Scale

| Style | Size | Weight | Usage |
|---|---:|---:|---|
| Display | 36px | 700 | Hero Heading |
| H1 | 30px | 700 | Page Heading |
| H2 | 24px | 600 | Section Heading |
| H3 | 20px | 600 | Card Heading |
| H4 | 16px | 600 | Subsection |
| Body Large | 16px | 400 | Important Text |
| Body | 14px | 400 | General Text |
| Body Small | 13px | 400 | Secondary Text |
| Caption | 12px | 400 | Metadata |
| Button | 14px | 500 | Button Label |

## 3.3 Typography Rules

- ใช้ Font Weight 600–700 สำหรับ Heading
- ใช้ Font Weight 400 สำหรับเนื้อหาทั่วไป
- ตัวเลขทางการเงินใช้ Tabular Numbers
- หลีกเลี่ยงการใช้ตัวอักษรขนาดเล็กกว่า 12px สำหรับข้อมูลสำคัญ
- ใช้ Line Height ประมาณ 1.5 สำหรับเนื้อหาทั่วไป
- จำนวนเงินต้องอ่านง่ายและจัดแนวให้สม่ำเสมอ

## 3.4 Financial Number Formatting

ตัวอย่าง:

```text
฿125,000.00
฿8,500.00
฿350.00
```

แนวทาง:
- ใช้ Currency Formatting ตาม Locale
- แสดงทศนิยมตามสกุลเงิน
- จัดแนวตัวเลขในตารางให้ตรงกัน
- ใช้ Tabular Numerals
- ไม่ตัดตัวเลขสำคัญจนผู้ใช้ไม่สามารถอ่านยอดเงินได้

---

# 4. Spacing & Layout

## 4.1 Spacing Scale

ใช้ระบบ Spacing ที่อ้างอิงจาก 4px

| Token | Value | Usage |
|---|---:|---|
| 1 | 4px | Tight Gap |
| 2 | 8px | Icon Gap |
| 3 | 12px | Compact Spacing |
| 4 | 16px | Default Spacing |
| 5 | 20px | Component Gap |
| 6 | 24px | Section Spacing |
| 8 | 32px | Large Spacing |
| 10 | 40px | Section Separation |
| 12 | 48px | Page Section |
| 16 | 64px | Major Section |

## 4.2 Border Radius

| Token | Value | Usage |
|---|---:|---|
| Small | 6px | Small Controls |
| Medium | 8px | Buttons / Inputs |
| Large | 12px | Cards |
| XL | 16px | Dialog / Large Cards |
| Full | 9999px | Badge / Avatar |

## 4.3 Shadow

| Token | Usage |
|---|---|
| None | Default Card |
| Soft | Dropdown / Popover |
| Medium | Dialog |
| Large | Avoid Unless Necessary |

ใช้ Border เป็นตัวแบ่งองค์ประกอบหลัก และใช้ Shadow อย่างประหยัด

## 4.4 Dashboard Layout

### Desktop Layout

```text
┌─────────────────────────────────────────────────────────────┐
│ Sidebar     │ Header: Search / Notifications / Profile       │
│             ├───────────────────────────────────────────────┤
│ Dashboard   │                                               │
│ Transactions│ Page Heading                                  │
│ Wallets     │                                               │
│ Budgets     │ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│ Savings     │ │ Balance  │ │ Income   │ │ Expense  │       │
│ Reports     │ └──────────┘ └──────────┘ └──────────┘       │
│             │                                               │
│ Settings    │ ┌─────────────────────┐ ┌─────────────────┐   │
│             │ │ Income vs Expense   │ │ Wallet Overview │   │
│             │ └─────────────────────┘ └─────────────────┘   │
│             │                                               │
│             │ ┌─────────────────────┐ ┌─────────────────┐   │
│             │ │ Recent Transactions │ │ Budget Overview │   │
│             │ └─────────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Layout Dimensions

| Element | Desktop |
|---|---|
| Sidebar | 240px |
| Header | 64px |
| Main Content Padding | 32px |
| Content Max Width | 1440px |
| Card Gap | 16–24px |
| Page Background | Background Token |

ค่าขนาดเป็นแนวทางเริ่มต้น สามารถปรับตามความเหมาะสมของหน้าจอได้

## 4.5 Responsive Breakpoints

| Device | Width | Layout |
|---|---|---|
| Mobile | < 640px | Single Column |
| Tablet | 640–1023px | 2 Columns |
| Desktop | 1024–1279px | Collapsible Sidebar |
| Large Desktop | ≥ 1280px | Full Sidebar |

---

# 5. Component Design System

ใช้ shadcn/ui เป็นพื้นฐาน และปรับ Theme ให้สอดคล้องกับ Design Tokens

## 5.1 Buttons

### Variants

| Variant | Usage |
|---|---|
| Default | Primary Action |
| Secondary | Secondary Action |
| Outline | Alternative Action |
| Ghost | Low Emphasis Action |
| Destructive | Delete / Remove |
| Link | Text Navigation |

### Sizes

| Size | Height |
|---|---:|
| Small | 32px |
| Default | 40px |
| Large | 44px |
| Icon | 40px |

### Button Rules

- Primary Button ใช้กับ Action หลักเพียงหนึ่งรายการต่อบริบท
- Destructive Button ใช้สีแดง
- ปุ่มที่กำลังประมวลผลต้องแสดง Loading State
- ป้องกันการกดซ้ำขณะกำลัง Submit
- Icon-only Button ต้องมี Accessible Label

## 5.2 Input Fields

องค์ประกอบมาตรฐาน:

- Label
- Input
- Placeholder
- Helper Text
- Error Message

### Input States

| State | Appearance |
|---|---|
| Default | Neutral Border |
| Focus | Primary Ring |
| Filled | Normal Text |
| Error | Destructive Border |
| Disabled | Muted Surface |
| Read-only | Non-editable Style |

Input Height:
- Default: 40px
- Large: 44px

## 5.3 Select

ใช้สำหรับ:
- Wallet Selection
- Category Selection
- Date Range
- Transaction Type
- Currency
- Budget Period

ควรแสดง Icon หรือรายละเอียดเพิ่มเติมในตัวเลือกเมื่อช่วยให้ผู้ใช้แยกแยะข้อมูลได้ง่ายขึ้น

## 5.4 Cards

ใช้ Card สำหรับ:
- Financial Summary
- Wallet Overview
- Budget Progress
- Savings Goals
- Analytics Charts

### Card Structure

```text
┌────────────────────────────────┐
│ Card Title          More Icon  │
│                                │
│ Main Value                     │
│ Supporting Information         │
│                                │
│ Optional Chart / Progress      │
└────────────────────────────────┘
```

Card Guidelines:
- Background ใช้ Surface
- Border ใช้ Border Token
- Radius 12px
- Padding 20–24px
- ไม่ใช้ Shadow หนัก
- หลีกเลี่ยง Card ซ้อน Card โดยไม่จำเป็น

## 5.5 Dialog / Modal

ใช้สำหรับ:
- Add Transaction
- Edit Transaction
- Add Wallet
- Add Category
- Confirmation

### Dialog Structure

```text
┌────────────────────────────────────┐
│ Title                         [X]  │
│ Description                        │
│                                    │
│ Form Fields                        │
│                                    │
│ [Cancel]                [Save]     │
└────────────────────────────────────┘
```

Guidelines:
- Dialog ต้องมี Title และ Description ที่ชัดเจน
- ปุ่ม Action อยู่ด้านล่าง
- จำกัดความกว้างไม่ให้ Form กว้างเกินไป
- Mobile ควรปรับเป็น Full-width Dialog หรือ Sheet

## 5.6 Table

ใช้สำหรับ:
- Transaction History
- Wallet List
- User Management
- Payment History

### Table Columns Example

| Date | Description | Category | Wallet | Amount |
|---|---|---|---|---:|
| 25 Dec | Salary | Income | Bank | +฿25,000 |
| 24 Dec | Food | Food | Cash | -฿250 |
| 23 Dec | Transport | Travel | Cash | -฿100 |

### Table Guidelines

- Header ใช้สี Text Secondary
- Row Height ประมาณ 56–64px
- Amount จัดชิดขวา
- ใช้สีและเครื่องหมาย + / - แยกประเภท
- Hover แสดง Background ที่แตกต่างเล็กน้อย
- รองรับ Pagination
- Mobile แปลงเป็น Card List เมื่อเหมาะสม

## 5.7 Badge

ใช้แสดงสถานะ เช่น:

| Badge | Meaning |
|---|---|
| Success | Active / Paid |
| Warning | Pending / Near Limit |
| Destructive | Overdue / Failed |
| Secondary | Archived / Inactive |
| Info | Processing |

หลีกเลี่ยงการใช้ Badge กับข้อความธรรมดาที่ไม่ใช่สถานะ

## 5.8 Toast

| Type | Example |
|---|---|
| Success | บันทึกรายการสำเร็จ |
| Error | ไม่สามารถบันทึกข้อมูลได้ |
| Warning | งบประมาณใกล้ถึงขีดจำกัด |
| Info | กำลังประมวลผล |

แสดงระยะเวลาที่เหมาะสมและไม่รบกวนการทำงานของผู้ใช้

---

# 6. Financial UI Components

## 6.1 Financial Summary Card

แสดงข้อมูลทางการเงินที่สำคัญ

```text
┌──────────────────────────────┐
│ Total Balance                │
│                              │
│ ฿125,000.00                  │
│                              │
│ +5.2% from last month        │
└──────────────────────────────┘
```

Components:
- Label
- Amount
- Trend Indicator
- Comparison Period
- Optional Icon

ข้อกำหนด:
- ยอดเงินต้องมีความโดดเด่น
- แสดงสกุลเงินให้ชัดเจน
- Trend ต้องระบุช่วงเวลาเปรียบเทียบ
- ไม่ใช้สีเขียวหรือแดงโดยไม่บอกความหมาย

## 6.2 Transaction Type Indicator

| Type | Icon | Color |
|---|---|---|
| Income | TrendingUp | Green |
| Expense | TrendingDown | Red |
| Transfer | ArrowLeftRight | Blue |

## 6.3 Wallet Card

```text
┌──────────────────────────────┐
│ [Wallet Icon] Cash Wallet    │
│                              │
│ Current Balance              │
│ ฿8,500.00                    │
│                              │
│ Cash Account                 │
└──────────────────────────────┘
```

ควรแสดง:
- Wallet Name
- Wallet Type
- Current Balance
- Currency
- Optional Color / Icon

## 6.4 Budget Progress

```text
Food Budget

฿4,500 / ฿6,000

[███████████████-----] 75%

Remaining: ฿1,500
```

Progress Colors:
- ต่ำกว่า 80%: Primary
- 80–99%: Warning
- 100% ขึ้นไป: Danger

การแสดงผลต้องมีตัวเลขกำกับเสมอ ไม่พึ่งพาสีอย่างเดียว

## 6.5 Savings Goal Card

```text
┌──────────────────────────────┐
│ Emergency Fund               │
│                              │
│ ฿15,000 / ฿30,000            │
│                              │
│ [██████████----------] 50%   │
│                              │
│ Remaining: ฿15,000           │
└──────────────────────────────┘
```

---

# 7. Chart & Data Visualization

ใช้ Recharts สำหรับกราฟ

## 7.1 Income vs Expense Chart

ประเภท: Bar Chart

แสดง:
- รายรับรายเดือน
- รายจ่ายรายเดือน
- เปรียบเทียบในช่วงเวลาที่เลือก

## 7.2 Expense Category Chart

ประเภท: Donut Chart

แสดง:
- สัดส่วนรายจ่ายตาม Category
- ชื่อ Category
- จำนวนเงิน
- Percentage

## 7.3 Cash Flow Chart

ประเภท: Line Chart

แสดง:
- Income
- Expense
- Net Cash Flow

## 7.4 Chart Guidelines

- หลีกเลี่ยงการแสดงข้อมูลมากเกินไป
- มี Tooltip เมื่อ Hover หรือ Tap
- มี Legend เมื่อมีหลายชุดข้อมูล
- มี Empty State เมื่อไม่มีข้อมูล
- ใช้สีให้สม่ำเสมอ
- รองรับ Responsive Container
- ไม่แสดงกราฟที่ทำให้ผู้ใช้เข้าใจยอดเงินผิด

---

# 8. Iconography

ใช้ Lucide React เป็น Icon Library หลัก

### Icon Guidelines

- ใช้ Outline Icons
- Stroke Width: 1.75–2
- Icon Size: 16px / 20px / 24px
- ใช้รูปแบบเดียวกันทั่วทั้งระบบ
- หลีกเลี่ยงการใช้ Emoji เป็น Icon หลักของ Interface

### Recommended Icons

| Usage | Icon |
|---|---|
| Dashboard | LayoutDashboard |
| Transactions | ArrowLeftRight |
| Income | TrendingUp |
| Expense | TrendingDown |
| Wallet | Wallet |
| Budget | ChartNoAxesCombined |
| Savings | PiggyBank |
| Reports | ChartPie |
| Bills | Receipt |
| Notifications | Bell |
| Settings | Settings |
| Search | Search |
| Add | Plus |
| Edit | Pencil |
| Delete | Trash2 |
| Calendar | CalendarDays |
| User | UserRound |
| Logout | LogOut |

---

# 9. Navigation Design

## 9.1 Sidebar

### Structure

```text
┌─────────────────────────┐
│ LOGO                    │
│                         │
│ OVERVIEW                │
│   Dashboard             │
│                         │
│ FINANCE                 │
│   Transactions          │
│   Wallets               │
│   Categories            │
│                         │
│ PLANNING                │
│   Budgets               │
│   Savings Goals         │
│   Recurring             │
│   Bills                 │
│                         │
│ ANALYTICS               │
│   Reports               │
│                         │
│ SETTINGS                │
│   Settings              │
│                         │
│ User Profile            │
└─────────────────────────┘
```

### Sidebar States

- Default
- Active
- Hover
- Collapsed
- Mobile Drawer

### Rules

- Active Menu ใช้ Primary Light Background
- Icon และ Label ต้องชัดเจน
- แสดง Tooltip เมื่อ Collapsed
- ไม่ใช้สีที่เข้มเกินไปในทุก Menu Item

## 9.2 Header

ประกอบด้วย:
- Page Breadcrumb
- Search
- Notification
- User Avatar
- User Menu

Header Height: 64px

---

# 10. Form Design Guidelines

## 10.1 Add Transaction Form

เป็น Form ที่มีความสำคัญมากที่สุดของระบบ ต้องออกแบบให้ผู้ใช้บันทึกรายการได้รวดเร็ว

### Recommended Layout

```text
┌─────────────────────────────────────┐
│ Add Transaction                 [X] │
│                                     │
│ [ Income ] [ Expense ]              │
│                                     │
│ Amount                              │
│ ┌─────────────────────────────────┐ │
│ │ ฿ 0.00                          │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Wallet                              │
│ ┌─────────────────────────────────┐ │
│ │ Select Wallet                   │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Category                            │
│ ┌─────────────────────────────────┐ │
│ │ Select Category                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Description                         │
│ ┌─────────────────────────────────┐ │
│ │ Enter description               │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Date                                │
│ ┌─────────────────────────────────┐ │
│ │ Select Date                     │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Note (Optional)                     │
│                                     │
│ [Cancel]                [Save]      │
└─────────────────────────────────────┘
```

### UX Requirements

- Amount อยู่ด้านบนของ Form
- Type Selector ต้องเห็นชัดเจน
- Category เปลี่ยนตาม Transaction Type
- แสดง Wallet Balance ในตัวเลือก Wallet
- Validation Error อยู่ใกล้ Input
- ปุ่ม Save ต้องแสดง Loading State
- เมื่อสำเร็จให้แสดง Toast

## 10.2 Form Validation

ตัวอย่าง:

| Field | Invalid State |
|---|---|
| Amount | กรุณาระบุจำนวนเงินที่มากกว่า 0 |
| Wallet | กรุณาเลือก Wallet |
| Category | กรุณาเลือกหมวดหมู่ |
| Date | กรุณาระบุวันที่ถูกต้อง |
| Description | จำกัดความยาวตามที่กำหนด |

---

# 11. Empty, Loading & Error States

ทุกหน้าต้องออกแบบ State ให้ครบถ้วน

## 11.1 Empty State

ตัวอย่าง Transaction ไม่มีข้อมูล:

```text
           [Receipt Icon]

       No transactions yet

   Start tracking your income
          and expenses.

        [Add Transaction]
```

หลักการ:
- ใช้ Icon เรียบง่าย
- มี Heading สั้น ๆ
- อธิบายว่าผู้ใช้ควรทำอะไรต่อ
- มี Primary Action

## 11.2 Loading State

ใช้ Skeleton สำหรับ:
- Dashboard Cards
- Transaction Table
- Wallet Cards
- Charts
- Profile

หลีกเลี่ยงการแสดง Spinner เพียงอย่างเดียวบนหน้าที่มีหลายส่วน

## 11.3 Error State

```text
         Something went wrong

  We couldn't load your data.
  Please try again.

          [Try Again]
```

ข้อความต้องเข้าใจง่ายและไม่เปิดเผยรายละเอียดทางเทคนิค

## 11.4 No Search Results

```text
       No results found

Try changing your search or filters.
```

---

# 12. Responsive Design

## 12.1 Desktop

- Sidebar แบบ Fixed หรือ Sticky
- Main Content แบบ Grid
- Summary Cards 3–4 Columns
- Charts 2 Columns ตามความเหมาะสม
- Table แสดงข้อมูลเต็มรูปแบบ

## 12.2 Tablet

- Sidebar แบบ Collapsible
- Summary Cards 2 Columns
- Charts ปรับเป็น 1–2 Columns
- Table สามารถ Scroll แนวนอนได้เมื่อจำเป็น

## 12.3 Mobile

- ใช้ Single Column
- Navigation แบบ Bottom Navigation หรือ Drawer
- Transaction List แสดงเป็น Card
- Form แสดงเต็มความกว้าง
- Action สำคัญเข้าถึงง่าย
- ปุ่มมี Touch Target อย่างน้อย 44px
- ไม่ควรมี Horizontal Overflow

---

# 13. Accessibility

ระบบต้องคำนึงถึงผู้ใช้ทุกกลุ่ม

### Requirements

- ใช้ Semantic HTML
- Button ต้องมี Accessible Name
- Input ต้องมี Label
- Icon-only Control ต้องมี `aria-label`
- รองรับ Keyboard Navigation
- Focus State ต้องมองเห็นชัดเจน
- Contrast ต้องเหมาะสม
- Error Message ต้องเชื่อมกับ Input
- Dialog ต้องรองรับ Focus Management
- ไม่ใช้สีเพียงอย่างเดียวเพื่อบอกสถานะ

เป้าหมายเบื้องต้น: WCAG 2.2 AA

---

# 14. Motion & Interaction

ใช้ Animation อย่างประหยัดและมีวัตถุประสงค์

| Interaction | Duration |
|---|---:|
| Button Hover | 150ms |
| Color Transition | 150ms |
| Dialog Open | 200ms |
| Dropdown Open | 150ms |
| Sidebar Collapse | 200ms |
| Toast | 200ms |

### Guidelines

- ใช้ Ease-out สำหรับ Element ที่ปรากฏ
- ใช้ Ease-in สำหรับ Element ที่หายไป
- ไม่ใช้ Animation กับทุกองค์ประกอบ
- รองรับ `prefers-reduced-motion`
- Animation ต้องไม่ทำให้การใช้งานช้าลง

---

# 15. Tailwind CSS Design Tokens

ตัวอย่าง Theme Tokens สำหรับนำไปพัฒนา

```css
@import "tailwindcss";

@theme {
  --color-primary: #166534;
  --color-primary-hover: #14532D;
  --color-primary-light: #DCFCE7;

  --color-background: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-surface-secondary: #F1F5F9;

  --color-border: #E2E8F0;
  --color-border-strong: #CBD5E1;

  --color-text-primary: #0F172A;
  --color-text-secondary: #475569;
  --color-text-muted: #94A3B8;

  --color-income: #16A34A;
  --color-expense: #DC2626;
  --color-transfer: #2563EB;
  --color-warning: #D97706;

  --radius-card: 0.75rem;
  --radius-dialog: 1rem;
  --radius-control: 0.5rem;
}
```

> ตัวอย่างนี้ใช้แนวทาง Tailwind CSS v4 สำหรับ Tailwind v3 ต้องกำหนด Theme ผ่าน `tailwind.config.ts` แทน

## 15.1 Suggested CSS Variables

```css
:root {
  --background: 210 40% 98%;
  --foreground: 222 47% 11%;

  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;

  --primary: 142 72% 29%;
  --primary-foreground: 0 0% 100%;

  --secondary: 210 40% 96%;
  --secondary-foreground: 222 47% 11%;

  --muted: 210 40% 96%;
  --muted-foreground: 215 16% 47%;

  --border: 214 32% 91%;
  --input: 214 32% 91%;

  --destructive: 0 72% 51%;
  --ring: 142 72% 29%;

  --radius: 0.75rem;
}
```

ควรตรวจสอบรูปแบบ Token ให้ตรงกับเวอร์ชัน shadcn/ui และ Tailwind ที่เลือกใช้จริง

---

# 16. Component Architecture

แนะนำให้แยก UI Components ตามหน้าที่

```text
src/
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── dialog.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   └── ...
│   │
│   ├── layout/
│   │   ├── app-sidebar.tsx
│   │   ├── app-header.tsx
│   │   ├── app-shell.tsx
│   │   └── mobile-nav.tsx
│   │
│   ├── dashboard/
│   │   ├── summary-card.tsx
│   │   ├── income-expense-chart.tsx
│   │   ├── wallet-overview.tsx
│   │   ├── budget-overview.tsx
│   │   └── recent-transactions.tsx
│   │
│   ├── transactions/
│   │   ├── transaction-list.tsx
│   │   ├── transaction-table.tsx
│   │   ├── transaction-form.tsx
│   │   ├── transaction-filter.tsx
│   │   └── transaction-type-badge.tsx
│   │
│   ├── wallets/
│   ├── budgets/
│   ├── savings/
│   ├── reports/
│   └── shared/
│
└── app/
```

### Component Rules

- UI Components ต้อง Reusable
- Business Logic ไม่ควรอยู่ใน UI Component มากเกินไป
- Form Validation ใช้ Zod
- Form State ใช้ React Hook Form
- Components ที่ไม่มีเหตุผลต้องใช้ Client Component ไม่ควรใส่ `"use client"` โดยไม่จำเป็น
- Financial Formatting ควรใช้ Utility กลาง

---

# 17. Design Quality Checklist

## Visual

- [ ] ใช้ Color Tokens ตามระบบ
- [ ] Typography สม่ำเสมอ
- [ ] Spacing เป็นระบบ
- [ ] Border Radius สม่ำเสมอ
- [ ] Shadow ไม่หนักเกินไป
- [ ] Icon ใช้ Lucide React
- [ ] ไม่ใช้สีเกินความจำเป็น

## Components

- [ ] Button มีครบทุก Variant
- [ ] Input มีครบทุก State
- [ ] Dialog ใช้งานได้
- [ ] Table รองรับ Pagination
- [ ] Toast แสดงผลได้
- [ ] Badge ใช้ตามความหมาย

## Responsive

- [ ] Mobile ใช้งานได้
- [ ] Tablet ใช้งานได้
- [ ] Desktop ใช้งานได้
- [ ] ไม่มี Horizontal Overflow
- [ ] Touch Target เหมาะสม

## Accessibility

- [ ] Semantic HTML
- [ ] Keyboard Navigation
- [ ] Focus Visible
- [ ] Input Label
- [ ] Color Contrast
- [ ] Reduced Motion

## Financial UI

- [ ] Amount Formatting ถูกต้อง
- [ ] Income และ Expense แยกสีชัดเจน
- [ ] Transfer แยกจาก Income / Expense
- [ ] Budget Progress แสดงค่าถูกต้อง
- [ ] Charts มี Tooltip
- [ ] Empty State ครบทุกหน้า

---

# 18. MVP Design Priority

ไม่จำเป็นต้องออกแบบทุกหน้าในครั้งเดียว

| Priority | Page | Components |
|---|---|---|
| P0 | Dashboard | Summary Cards, Charts, Recent Transactions |
| P0 | Transactions | Table, Filters, Transaction Form |
| P0 | Wallets | Wallet Cards, Wallet Form |
| P0 | Categories | Category List, Category Form |
| P0 | Transfers | Transfer Form, History |
| P0 | Authentication | Sign In, Sign Up |
| P1 | Budgets | Budget Cards, Progress |
| P1 | Savings | Goal Cards, Contribution Form |
| P1 | Reports | Charts, Filters |
| P2 | Bills | Bill List, Reminder |
| P2 | Recurring | Schedule Form |
| P2 | Subscription | Pricing Cards |
| P2 | Admin | Admin Tables, Management Forms |

---

# 19. AI Coding Agent Design Instructions

ข้อกำหนดสำหรับ AI Coding Agent ที่จะนำ Design System นี้ไปพัฒนา

1. อ่าน `PRD.md`, `DATABASE.md` และ `USER-FLOW.md` ก่อนเริ่มพัฒนา
2. ใช้ `DESIGN.md` เป็นแหล่งอ้างอิงหลักของ UI
3. ใช้ Tailwind CSS สำหรับ Styling
4. ใช้ shadcn/ui สำหรับ Component พื้นฐาน
5. ใช้ Lucide React สำหรับ Icon
6. ใช้ Design Tokens แทนการ Hardcode สีแบบกระจัดกระจาย
7. ออกแบบ Mobile-first
8. รองรับ Loading, Empty, Error และ Success States
9. ใช้ Reusable Components
10. ไม่สร้าง UI ที่ไม่มีอยู่ใน Requirements โดยไม่จำเป็น
11. ห้ามใส่ Mock Data เป็นข้อมูลจริงใน Production
12. ห้ามเปลี่ยน Business Logic เพื่อให้ UI แสดงผลได้ง่ายขึ้น
13. ตรวจสอบ Accessibility และ Responsive Layout ก่อนส่งงาน
14. ใช้ภาษาไทยเป็นภาษาหลักของ Interface ใน MVP
15. ใช้ Currency Formatting ตามสกุลเงินของผู้ใช้

### Design Consistency Rule

หากต้องสร้าง Component ใหม่ ให้ตรวจสอบก่อนว่ามี Component ที่สามารถนำกลับมาใช้ได้หรือไม่

ห้ามสร้าง Button, Input, Card หรือ Dialog รูปแบบใหม่โดยไม่มีเหตุผล

---

# 20. Definition of Done

ถือว่า Design System พร้อมสำหรับการพัฒนาเมื่อ:

- [ ] Color Palette กำหนดครบ
- [ ] Typography กำหนดครบ
- [ ] Spacing และ Radius กำหนดครบ
- [ ] Component Guidelines ชัดเจน
- [ ] Dashboard Layout กำหนดแล้ว
- [ ] Transaction Form กำหนดแล้ว
- [ ] Financial Components กำหนดแล้ว
- [ ] Responsive Rules ครบ
- [ ] Accessibility Rules ครบ
- [ ] Tailwind Tokens พร้อมใช้งาน
- [ ] AI Coding Instructions ชัดเจน

---

**Document Status:** DESIGN.md v1.0 — Draft

**Next Document:** `API-SPEC.md`

เอกสารถัดไปจะกำหนด API Contract, Request, Response, Validation, Authorization และ Error Handling ระหว่าง Frontend และ Backend