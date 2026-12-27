# DECIMAL_UI_UX_SYSTEM.md

## Design System, Workspaces, Screen Inventory and Responsive Rules

**Document Version**: 1.0
**Created**: 2026-12-27
**Designed For**: Decimal CBE School Management System
**Primary Framework**: Next.js 14 (App Router) + Tailwind CSS

---

## 1. Design System Overview

### 1.1 Color Palette

| Purpose | Color | Hex | HSL | Usage |
|---------|-------|-----|-----|-------|
| **Primary Brand** | Decimal Blue | `#1d4ed8` | `218° 84% 35%` | Links, headers, active states |
| **Secondary** | Sage Green | `#65a30d` | `84° 56% 29%` | Success states, active tabs |
| **Accent** | Warm Orange | `#f97316` | `22° 75% 54%` | CTAs, important buttons |
| **Neutral Dark** | Charcoal | `#1e293b` | `218° 28% 13%` | Primary text, navigation |
| **Neutral Medium** | Slate | `#64748b` | `208° 32% 35%` | Secondary text, borders |
| **Neutral Light** | Gray-50 | `#f1f5f9` | `210° 50% 98%` | Backgrounds, card surfaces |
- **Feedback**: `@marvel` (project lead)
- **Contrast**: All text meets WCAG 2.1 AA minimum 4.5:1 against backgrounds

### 1.2 Typography

| Scale | Size | Line Height | Weight | Font | Usage |
|-------|------|-------------|--------|------|-------|
| `text-xs` | 0.75rem (12px) | 1rem | 500 | Inter | Captions, meta info |
| `text-sm` | 0.875rem (14px) | 1.5rem | 500 | Inter | Body text, forms |
| `text-base` | 1rem (16px) | 1.75rem | 500 | Inter | Default paragraph |
| `text-lg` | 1.125rem (18px) | 2rem | 500 | Inter | Section headers |
| `text-xl` | 1.25rem (20px) | 2.25rem | 600 | Inter | Page titles |
| `text-2xl` | 1.5rem (24px) | 2.5rem | 700 | Inter | Section headers, H2 |
| `text-3xl` | 2rem (32px) | 2.75rem | 800 | Inter | Hero titles, H1 |
| `font-mono` | Variable | - | - | UI (monospace) | Code snippets, timestamps |

**Font Family**: `Inter`, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"

### 1.3 Spacing System

| Scale | Value (rem) | Value (px) | Usage |
|-------|-------------|------------|-------|
| `space-0` | 0 | 0 | No spacing |
| `space-1` | 0.25rem | 4 | Minor gutters |
| `space-2` | 0.5rem | 8 | Standard spacing |
| `space-3` | 0.75rem | 12 | Card padding |
| `space-4` | 1rem | 16 | Section margins |
| `space-6` | 1.5rem | 24 | Page padding |
| `space-8` | 2rem | 32 | Large margins |
| `space-12` | 3rem | 48 | Section spacing |
| `space-16` | 4rem | 64 | Section dividers |

### 1.4 Border Radius

| Scale | Value | Usage |
|-------|-------|-------|
| `rounded-none` | 0 | Buttons, cards without rounded corners |
| `rounded-sm` | 0.125rem (2px) | Small cards, inputs |
| `rounded` | 0.25rem (4px) | Default cards, modals |
| `rounded-lg` | 0.5rem (8px) | Large cards, profile images |
| `rounded-full` | 9999px | Avatars, circular images |
| `rounded-xl` | 0.75rem (12px) | Timeline items, chat messages |

### 1.5 Box Shadow

| Scale | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 2px 0 rgba(0, 0, 0, 0.05)` | Inputs, small elements |
| `shadow` | `0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05)` | Cards, most elements |
| `shadow-md` | `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)` | Modal panels, popovers |
| `shadow-lg` | `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)` | Dialogs, drawers |
| `shadow-xl` | `0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)` | Shadows on emphasis |

---

## 2. Workspace Layouts

### 2.1 Desktop Layouts

#### 2.1.1 Dashboard Layout
```
┌─────────────────────────────────────────────────────────────┐
│  Header (full width)                                          │
│  ──┬─────────────────────┬──────────────────────────────┐ │
│  │ Nav    │  Dashboard Content  │  Sidebar (collapsible) │ │
│  │ Links  │  (grid of cards/ widgets)│  (nav links)         │ │
│  └────────┴─────────────────────┴──────────────────────────────┘ │
│  Footer (full width)                                          │
└─────────────────────────────────────────────────────────────┘
```
- **Header**: App name, user profile, notification bell
- **Nav**: Top-level module links (Student, Timetable, Finance, etc.)
- **Sidebar**: Collapsible (width: 280px → 80px), active link highlighting
- **Content Grid**: 2-column on desktop, 1-column on mobile
- **Footer**: Quick links, legal, support

#### 2.1.2 Timetable Generation Layout
```
┌─────────────────────────────────────────────────────────────┐
│  Header                                                    │
│  ──┬─────────────────────┬──────────────────────────────┐ │
│  │ Nav    │  Generate Form           │  Right Panel         │ │
│  │ Links  │  (activities, teachers, │  (timetable display) │ │
│  └────────┴─────────────────────┴──────────────────────────────┘ │
│  Footer                                                    │
└─────────────────────────────────────────────────────────────┘
```
- **Left**: Form with selectors for activities, teachers, rooms, constraints
- **Right**: Live timetable display with grid visualization
- **Bottom**: Constraint satisfaction stats, export buttons

#### 2.1.3 Data Tables Layout
```
┌─────────────────────────────────────────────────────────────┐
│  Header                                                    │
│  ──┬─────────────────────┬──────────────────────────────┐ │
│  │ Nav    │  Data Table              │  Actions Panel       │ │
│  │ Links  │  (sortable, filterable) │  (bulk actions, export)│ │
│  └────────┴─────────────────────┴──────────────────────────────┘ │
│  Footer                                                    │
└─────────────────────────────────────────────────────────────┘
```
- **Table features**: Sorting, filtering, pagination, row selection
- **Actions**: Bulk edit, delete, export (CSV, .fet)
- **Responsive**: Horizontal scroll on mobile, compact mode

### 2.2 Mobile Layouts (≤ 640px)

#### 2.2.1 Hamburger Nav Mobile
```
┌─────────────────────────────────────────────────────────┐
│  ☰ Menu                         [User Profile]            │
│  ────────────────────────────────────────────────────── │
│  Dashboard                                                   │
│  Students                                                   │
│  Timetable                                                  │
│  Finance                                                    │
│  Settings                                                   │
│  Logout                                                     │
└─────────────────────────────────────────────────────────┘
```
- **Bottom navigation**: 5 main destinations as tabs
- **Drawer/slide-out**: For secondary menus
- **Full-width forms**: Single column, large touch targets

#### 2.2.2 Mobile Form Layout
```
Single column vertical stack:
┌── Input Label ──┐
│  [Input Field]  │
│  [Error text]   │
└─────────────────┘
```
- **Large touch targets**: Minimum 44px height
- **Inline validation**: Real-time as user types
- **Sticky footer**: After form content

#### 2.2.3 Mobile Timetable View
```
┌─────────────────────────────────────┐
│  Day: Monday                        │
│  ──────────────────────────────── │
│  8:00 - 9:00    Math               │
│  9:00 - 10:00  Break                │
│  10:00 - 11:00 Physics              │
│  ──────────────────────────────── │
│  ⚠ 2 constraint violations         │
│  [Regenerate] [Export .fet]         │
└─────────────────────────────────────┘
```
- **Horizontal scroll** for time slots if too many activities
- **Swipe gestures** to navigate days
- **Touch-friendly** constraint adjustment sliders

---

## 3. Screen Inventory

### 3.1 Authentication & Onboarding

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Login** | Email field, password field, Google OAuth button, forgot link | ✅ Complete |
| **Onboarding** | Welcome tour, role selection, organization setup wizard | 🟡 In progress |
| **Organization Setup** | Name, slug, admin details, CBE mode toggle | 🟡 Pending Phase 1 |

### 3.2 Dashboard & Navigation

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Main Dashboard** | Overview cards, quick stats, recent activities, navigation grid | ✅ Complete |
| **Sidebar Navigation** | Module links, active state, collapsible | ✅ Complete |
| **User Profile** | Name, role, organization, logout, settings | ✅ Complete |

### 3.3 Student Management

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Learner List** | Table with search/filter, admission number, status badges | ✅ Complete |
| **Learner Profile** | Tabbed interface: profile, contacts, medical, NEMIS IDs | ✅ Complete |
| **Admission Management** | Form with UPI/LAN validation, stream placement | 🟡 Pending |
| **Transfer/Promotion** | Workflow with approval routing, history log | 🟡 Pending |

### 3.4 Curriculum Management

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Learning Areas** | List with KICD strand mappings, add/edit form | 🟡 Pending |
| **Strand Mapping** | Visual grid of 2-6-3-3-3 structure, competency tags | 🟡 Pending |
| **Senior School Pathways** | Three tabs: STEM, Arts, Social Sciences; subject combinations | 🟡 Pending |
| **Dual-Curriculum Toggle** | 8-4-4/CBE coexistence switch, per-class settings | 🟡 Pending |

### 3.5 Timetabling (FETCH INTEGRATION)

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Timetable Generator** | Main form: activities × teachers × rooms × constraints | 🟡 Phase 2 Start |
|  | - Activity selector (multi-select) | |
|  | - Teacher assignment grid | |
|  | - Room allocation table | |
|  | - Constraint weight sliders (37+ types) | |
|  | - Senior School pathway selector (STEM/Arts/Social) | |
|  | - Generate button + progress indicator | |
| Timetable Results | Grid visualization: time × day × activity | 🟡 Phase 2 Complete |
|  | - Color coding: no conflict, warning, violation | |
|  | - Violation highlights with tooltips | |
|  | - Satisfaction percentage display | |
|  | - Export buttons (.fet, CSV, HTML) | |
| Constraint Editor | Drag-and-weight interface for 37+ constraint types | 🟡 Phase 2 Complete |
|  | - Slider per constraint type (0-100%) | |
|  | - Preset buttons: CBE Default, Strict, Lenient | |
|  | - Senior School pathway weights (STEM/Arts/Social) | |
|  | - Real-time validation feedback | |
| Timetable History | List of past generations with comparison | 🔵 Pending Phase 3 |
|  | - Comparison view (side-by-side) | |
|  | - Weight change diff visualization | |
|  | - Export/import of previous configurations | |

### 3.6 Attendance & Security

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Daily Attendance** | Grid: students × time periods, mark present/absent | ✅ Complete |
| **Lesson Register** | Per-lesson attendance, late markers, absence reasons | ✅ Complete |
| **Gate Check-in** | Biometric/RFID scan, instant parent SMS alert | ✅ Complete |
| **Attendance History** | Timeline view, chronic absenteeism flags, reports | 🟡 Pending |

### 3.6 Finance & M-Pesa

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Fee Structures** | Table: grade × term × fee type (tuition, transport, lunch), add/edit | 🟡 Pending |
| **M-Pesa STK Push** | Form: amount, description, phone number, STK Push button | 🟡 Pending |
| **Payment History** | List: transactions, amounts, status, M-Pesa Till numbers | 🟡 Pending |
| **Receipt Generator** | PDF receipt generation, download, send to parent | 🟡 Pending |

### 3.7 HR & Payroll

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Staff List** | Table: name, role, TSC number, status, subject load | 🟡 Pending |
| **TPAD Dashboard** | Self-assessment form, supervisor evaluation, progress tracker | 🟡 Pending |
| **Payslip Generator** | Generate P9, view statutory deductions (PAYE, NSSF, SHIF) | 🟡 Pending |
| **Payroll History** | Annual summary, payment records, arrears tracking | 🟡 Pending |

### 3.8 Parent & Communication

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Parent Portal Login** | Email/phone + PIN, role detection (parent/student) | ✅ Complete |
| **Parent Dashboard** | Child's competency reports, fee statements, assignments | 🟡 Pending |
| **Assignment View** | List with due dates, status, materials uploaded | 🟡 Pending |
| **SMS/WhatsApp Gateway** | Compose messages, select recipients, send history | 🟡 Pending |
| **Notification Settings** | Toggle alerts: attendance, fees, assignments, emergencies | 🟡 Pending |

### 3.9 Administration

| Screen | Key Elements | Status |
|--------|--------------|--------|
| **Admin Dashboard** | System overview, user management, organization settings | 🟡 Pending |
| **User Management** | List: all users, roles, status, last login, actions (lock/unlock) | 🟡 Pending |
| **Organization Settings** | CBE mode, constraint defaults, pathway priorities, RBAC customization | 🟡 Pending |
| **Audit Logs** | System events, user actions, data changes, timestamps | 🟡 Pending |
| **Backup & Restore** | Manual backup, scheduled exports, import from .fet/CSV | 🟡 Pending |

---

## 4. Component Library

### 4.1 Atoms (Basic Elements)

| Component | Description | Props/Properties | Example |
|-----------|-------------|------------------|---------|
| **Input** | Text field with label | `type`, `placeholder`, `value`, `onChange`, `error`, `disabled` | `<Input type="text" placeholder="Search..." />` |
| **Select** | Dropdown select | `options`, `value`, `onChange`, `placeholder`, `disabled` | `<Select options={['A', 'B', 'C']} />` |
| **Checkbox** | Binary choice | `checked`, `onChange`, `disabled`, `label` | `<Checkbox checked={true} onChange={fn} />` |
| **Radio Group** | Mutually exclusive options | `options`, `value`, `onChange` | `<RadioGroup options={['A', 'B']} />` |
| **Label** | Form label | `htmlFor`, `children`, `required` | `<Label htmlFor="name">Name</Label>` |
| **Error Message** | Validation feedback | `text`, `visible` | `<ErrorMessage text="Required field" />` |
| **Button** | Action trigger | `variant` (primary/secondary/ghost), `size`, `onClick`, `disabled`, `children` | `<Button variant="primary">Generate</Button>` |
| **Badge** | Status indicator | `variant` (info/success/warning/danger), `children` | `<Badge variant="success">Active</Badge>` |
| **Avatar** | User initials/image | `src`, `name`, `size`, `variant` | `<Avatar name="JD" size="sm" />` |
| **Icon** | SVG icon | `name`, `size`, `color` | `<Icon name="calendar" size="18" />` |

### 4.2 Molecules (Groups of Atoms)

| Component | Description | Child Components | Example Use Case |
|-----------|-------------|-----------------|------------------|
| **Form Field** | Labeled input with error | `Input`, `Label`, `ErrorMessage` | Student admission number entry |
| **Card** | Content container with shadow | `Header`, `Content`, `Footer` (optional) | Timetable constraint card |
| **Stat Card** | Small card with icon + number | `Icon`, `Input`, `Typography` | "92% constraint satisfaction" |
| **Filter Bar** | Search + select controls | `Input`, `Select`, `Button` | Filter student list by grade/class |
| **Table Row** | Single row of data table | `Inputs`, `Selects`, `Buttons` | Edit student inline |

### 4.3 Organisms (Complex Components)

| Component | Description | Key Sub-components | Page/Section |
|-----------|-------------|-------------------|--------------|
| **TimetableGenerator** | Main timetable generation form | `ConstraintWeightEditor`, `PathwaySelector`, `ActivitySelector`, `TeacherRoomGrid`, `GenerateButton` | `/timetable/[orgId]/generate` |
| **TimetableResults** | Generated timetable display | `TimetableGrid`, `ViolationHighlight`, `SatisfactionStats`, `ExportButtons` | `/timetable/[orgId]/results` |
| **ConstraintWeightEditor** | 37+ constraint weight sliders | `Input` (range type), `PresetButtons`, `CBEModeToggle`, `PathwayWeights` | Within `TimetableGenerator` |
| **PathwaySelector** | STEM/Arts/Social Sciences pathway selection | `RadioGroup`, `WeightSliders`, `DescriptionText` | Within `TimetableGenerator` |
| **DataTable** | Advanced sortable/filterable table | `Table`, `TableHead`, `TableBody`, `Pagination`, `FilterBar` | Student list, staff list, timetable history |
| **NotificationToast** | Temporary success/error messages | `Message`, `AutoDismiss`, `ActionButton` (optional) | Form submissions, algorithm completion |

### 4.3 Patterns (Page-Level Composites)

| Pattern | Pages | Key Components | State Management |
|---------|-------|----------------|------------------|
| **Timetable Generation Pattern** | `/timetable/[orgId]/generate` | `TimetableGenerator`, `ConstraintWeightEditor`, `PathwaySelector`, loading state, error boundary | React `useState` + Convex `useMutation` |
| **Timetable Results Pattern** | `/timetable/[orgId]/results` | `TimetableResults`, `TimetableGrid`, `ViolationHighlight`, export actions, Convex `useQuery` | Results data from convex, UI state |
| **Data Table Pattern** | Student list, staff list, timetable history | `DataTable`, `FilterBar`, `Pagination`, `RowActions`, Convex `useQuery` | Query params for filtering/sorting |
| **Authentication Pattern** | `/login`, `/onboarding` | `LoginForm`, `GoogleOAuthButton`, `OnboardingWizard`, auth context | NextAuth.js / Convex auth |

---

## 5. Responsive Design Rules

### 5.1 Breakpoints

| Label | Min Width | Max Width | CSS | Usage |
|-------|-----------|-----------|-----|-------|
| `sm` | 640px | - | `@media (min-width: 640px)` | Mobile phones |
| `md` | 768px | - | `@media (min-width: 768px)` | Tablets, small laptops |
| `lg` | 1024px | - | `@media (min-width: 1024px)` | Desktops, large laptops |
| `xl` | 1280px | - | `@media (min-width: 1280px)` | Large desktops, HD |
| `2xl` | 1536px | - | `@media (min-width: 1536px)` | Extra large displays |

### 5.2 Responsive Grid Rules

| Element | sm (640px) | md (768px) | lg (1024px) | xl (1280px) |
|---------|------------|------------|-------------|-------------|
| **Container** | `max-width: 100%` | `max-width: 640px` | `max-width: 768px` | `max-width: 1024px` |
| **Dashboard Grid** | 1 column | 2 columns | 3 columns | 4 columns |
| **Timetable Generator** | Single column form | Two-column: form left/results right | Three-column optimization | Full optimization |
| **Data Tables** | Horizontal scroll | Horizontal scroll | Compact mode (row-height reduced) | Full with column customization |
| **Sidebar** | Collapsed (hamburger menu) | Expandable (280px) | Full sidebar | Full sidebar with shortcuts |
| **Navigation** | Bottom tabs | Bottom tabs | Top nav + sidebar | Top nav + sidebar + breadcrumbs |

### 5.3 Responsive Typography

| Element | sm | md | lg | xl |
|---------|-----|-----|-----|-----|
| **Page Title (text-3xl)** | 2rem (32px) | 2.25rem (36px) | 2.5rem (40px) | 2.75rem (44px) |
| **Section Header (text-2xl)** | 1.5rem (24px) | 1.75rem (28px) | 2rem (32px) | 2.25rem (36px) |
| **Body Text (text-base)** | 1rem (16px) | 1rem (16px) | 1.125rem (18px) | 1.25rem (20px) |
| **Small Text (text-sm)** | 0.875rem (14px) | 0.875rem (14px) | 0.875rem (14px) | 0.875rem (14px) |

### 5.4 Responsive Image Rules

- **Avatars**: Circle, 40px → 60px across breakpoints
- **Logos**: Max-width: 100%, height: auto
- **Background images**: `object-cover`, `object-center`
- **Data visualization charts**: Scale gracefully, hide non-essential data on sm

### 5.5 Touch Target Minimum

- **All interactive elements**: Minimum 44px × 44px
- **Links**: Minimum 44px height, adequate line-height
- **Form inputs**: Minimum 44px height, adequate padding
- **Buttons**: Minimum 44px × 44px, adequate white space around

---

## 6. Accessibility (WCAG 2.1 AA)

### 6.1 Color Contrast

- **Normal text**: Minimum 4.5:1 contrast ratio against background
- **Large text (18pt+, 14pt bold+)**: Minimum 3:1 contrast ratio
- **UI components**: Border, outline, focus indicators: 3:1 minimum
- **Disabled state**: 3:1 minimum (de-emphasized, not interactive)

### 6.2 Keyboard Navigation

- **Tab order**: Logical, sequential focus order
- **Focus visible**: Outline or shadow on focused elements (minimum 3:1 contrast)
- **Escape key**: Close modals, dropdowns, drawers
- **Enter/Space**: Activate buttons, select checkboxes
- **Arrow keys**: Navigate tables, tabs, carousel items

### 6.3 Screen Reader Support

- **ARIA labels**: On interactive elements without visible text
- **Role attributes**: `role="button"`, `role="dialog"`, `role="alert"`, etc.
- **Landmarks**: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`
- **Live regions**: `<div role="alert">` for dynamic content updates
- **Form associations**: `<label>` associated with `id` on inputs

### 6.4 Focus Management

- **Modal opening**: Focus trap, focus moved to first interactive element
- **Modal closing**: Focus returned to element that opened the modal
- **Drawer opening**: Focus moved to close button or first element
- **Toast notifications**: Focus not moved (non-intrusive), but announced via live region

### 6.5 Content Accessibility

- **Language declaration**: `<html lang="en">` or `<html lang="en-KE">` for Kenya
- **Readable text**: Contrast, font size, line height per WCAG
- **Tables**: `<th>` with scope, captions for data tables
- **Images**: Descriptive `alt` text, decorative images `alt=""`
- **Error messages**: Clear, specific, actionable

---

## 7. Error States & Feedback

### 7.1 Error States

| Component | Empty State | Error State | Loading State |
|-----------|-------------|-------------|---------------|
| **Input** | placeholder text, ghost text | Red border + error message below | Skeleton spinner inside |
| **Select** | "No options" message, disabled | Red border + error message | Dropdown spinner |
| **Form** | Summary of missing fields | Red border + error summary at top | Submit disabled, spinner |
| **Data Table** | "No data available" message | Red highlight on rows + error summary | Row-level loading spinners |
| **Algorithm Generation** | "No activities configured" | Error boundary with message + retry | Skeleton grid, progress bar |

### 7.2 Loading States

- **Skeleton screens**: Immediately visible, no content jump
- **Spinners**: In buttons, modals, inline
- **Progress bars**: For algorithms with known duration (FET timetable generation)
- **Disabled state**: All interactive elements during loading

### 7.3 Success Feedback

- **Toast notifications**: Auto-dismiss after 3-5 seconds
- **Inline success**: "Saved!" next to updated field
- **Page-level banner**: "Timetable generated successfully!" with CTA (view, export)
- **Sound cues**: Optional, user-configurable

### 7.4 Error Boundary

- **Catch**: React component errors during rendering/lifecycle
- **Display**: Fallback UI with "Something went wrong" message
- **Log**: Send to error tracking (Sentry, custom analytics)
- **Recovery**: Retry button, link to previous state, support contact

---

## 8. Internationalization (i18n)

### 8.1 Supported Languages

| Language | Code | Status | Notes |
|----------|------|--------|-------|
| English | `en` | ✅ Complete | Default, all technical terms |
| Kiswahili | `sw` | 🟡 Partial | Key UI strings, reports |
| French | `fr` | 🔵 Deferred | Post-v1.0 |
| Arabic | `ar` | 🔵 Deferred | RTL support needed |

### 8.2 i18n Strategy

- **Next.js i18n routing**: `/en/`, `/sw/`, `/ar/` paths
- **Translation files**: `public/locales/en/messages.json`, etc.
- **Date/number formatting**: `Intl.DateFormat`, region-specific
- **RTL support**: For Arabic, implemented in CSS with `dir="rtl"`
- **Date format**: Kenyan format: `dd/MM/yyyy`, time: `HH:mm`

### 8.3 Translation Keys Example

```json
// public/locales/en/messages.json
{
  "generate_timetable": "Generate Timetable",
  "constraint_weights": "Constraint Weights",
  "cbe_mode": "CBE Mode",
  "pathway_stem": "STEM Pathway",
  "pathway_arts": "Arts Pathway",
  "pathway_social": "Social Sciences Pathway",
  "satisfaction": "Constraint Satisfaction",
  "export_fet": "Export .fet",
  "export_csv": "Export CSV",
  "no_activities": "No activities configured",
  "please_configure": "Please configure activities, teachers, and rooms first"
}
```

---

## 9. Design Tokens (for Development)

### 8.1 CSS Custom Properties

```css
:root {
  /* Colors */
  --color-primary: #1d4ed8;
  --color-primary-dark: #1e40af;
  --color-secondary: #65a30d;
  --color-accent: #f97316;
  --color-neutral-dark: #1e293b;
  --color-neutral-medium: #64748b;
  --color-neutral-light: #f1f5f9;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;
  
  /* Typography */
  --font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;
  --font-size-3xl: 2rem;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;
  
  /* Spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  
  /* Border Radius */
  --radius-sm: 0.125rem;
  --radius: 0.25rem;
  --radius-lg: 0.5rem;
  --radius-full: 9999px;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  
  /* Breakpoints */
  --bp-sm: 640px;
  --bp-md: 768px;
  --bp-lg: 1024px;
  --bp-xl: 1280px;
}
```

### 8.2 Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./*.md", // documentation
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        accent: "var(--color-accent)",
        neutralDark: "var(--color-neutral-dark)",
        neutralMedium: "var(--color-neutral-medium)",
        neutralLight: "var(--color-neutral-light)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        danger: "var(--color-danger)",
      },
      fontFamily: {
        sans: "var(--font-family)",
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.5rem" }],
        base: ["1rem", { lineHeight: "1.75rem" }],
        lg: ["1.125rem", { lineHeight: "2rem" }],
        xl: ["1.25rem", { lineHeight: "2.25rem" }],
        "2xl": ["1.5rem", { lineHeight: "2.5rem" }],
        "3xl": ["2rem", { lineHeight: "2.75rem" }],
      },
      borderRadius: {
        sm: "0.125rem",
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        full: "9999px",
      },
      boxShadow: {
        sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        DEFAULT: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      },
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },
    },
  },
  plugins: [],
}
```

---

## 9. Development Handoff

### 8.1 Component Specifications

- **Figma file**: Link to design file with all components
- **Code components**: Storybook stories for each component
- **Prop types**: TypeScript interfaces for all components
- **Accessibility checklist**: Per-component a11y requirements
- **Responsive breakpoints**: When component transforms at each breakpoint

### 8.2 API Integration Specs

- **Convex actions/mutations**: Names, parameters, return types
- **Next.js route handlers**: Methods, query params, body schemas
- **Webhook endpoints**: M-Pesa callback, NEMIS integration
- **Error handling**: Standard error response format

### 8.3 Browser Compatibility

- **Chrome**: 105+ (full support)
- **Firefox**: 102+ (full support)
- **Safari**: 15+ (full support, some CSS gaps)
- **Edge**: 105+ (full support)
- **Mobile**: iOS 15+, Android 10+

### 8.5 Performance Budgets

- **First Contentful Paint**: < 1.5s on 3G
- **Time to Interactive**: < 3.0s on 3G
- **Total Blocking Time**: < 150ms
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1

---

## 10. References & Related Documents

- `DECIMAL_CURRENT_STATE_AUDIT.md` - Project state and inventory
- `DECIMAL_TARGET_ARCHITECTURE.md` - Modular monolith design
- `DECIMAL_DATABASE_DESIGN.md` - Entity-relationship and tenancy
- `DECIMAL_IMPLEMENTATION_ROADMAP.md` - Phase backlog and dependencies
- `codebase_audit.md` - Gap analysis and priorities
- `DECIMAL_SECURITY_REPORT.md` - Security assessment
- `HANDOFF.md` - Project hand-off status
- `plan.txt` - 10-module CBE plan
- Tailwind CSS Docs: https://tailwindcss.com/docs
- Tailwind UI: https://tailwindui.com
- Inter Font: https://rsms.me/inter/
- WCAG 2.1 Guidelines: https://www.w3.org/WAI/WCAG/
- Material Design Guidelines: https://material.io/design

---
**Document Version**: 1.0
**Created**: 2026-12-27
**Related Documents**: All 5 docs in `/home/marvel/Decimal/docs/` folder
**Next**: No further documents - ready for Phase 2 development work