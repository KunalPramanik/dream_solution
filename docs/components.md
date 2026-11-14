# Component Library & Design System Documentation

Welcome to the **M/S Dream Solutions** Component Catalog. All components are authored to satisfy **WCAG 2.1 AA** accessibility standards, eliminate raw hex styles, and guarantee 100% readability across both Light and Dark themes.

---

## 1. Design Tokens Reference

All design tokens are defined in `styles/tokens.css` and imported globally.

### 1.1 Color Tokens

| Token | Light Theme | Dark Theme | Purpose |
|---|---|---|---|
| `--color-bg` | `#F7F8FA` | `#0B0F17` | App background |
| `--color-surface` | `#FFFFFF` | `#121826` | Card, container, and dialog surface |
| `--color-surface-2` | `#EEF1F5` | `#1A2233` | Table headers, chip surfaces, hover states |
| `--color-surface-raised`| `#FFFFFF` | `#1F2940` | Modals, drawers, command palette |
| `--color-border` | `#838E9F` | `#566782` | Input borders, dividers (≥ 3:1 vs bg) |
| `--color-border-strong`| `#5A687D` | `#6C7A97` | Active borders, focused boundaries |
| `--color-border-subtle`| `#CBD2DC` | `#3A4560` | Subtle hairline dividers |
| `--color-text` | `#0F172A` | `#E8EDF5` | High-contrast body text (≥ 15:1) |
| `--color-text-muted` | `#475569` | `#A3AEC2` | Secondary labels, timestamps (≥ 7:1) |
| `--color-primary` | `#0B5FD1` | `#5B9DFF` | Primary interactive brand action |
| `--color-on-primary` | `#FFFFFF` | `#06101F` | Text on primary button (≥ 5.8:1) |
| `--color-accent` | `#0A7C74` | `#2EE6D6` | Secondary accent highlights |
| `--color-success` | `#0F7B3F` | `#4ADE80` | Success badges, indicators |
| `--color-success-bg` | `#E3F5EA` | `#0F2A1B` | Success badge background |
| `--color-warning` | `#8A5300` | `#FBBF24` | Warning badges, pending flags |
| `--color-warning-bg` | `#FFF1D6` | `#33270A` | Warning badge background |
| `--color-danger` | `#C0262D` | `#FF7B7B` | Destructive actions, validation errors |
| `--color-danger-bg` | `#FDE8E9` | `#3A1517` | Error badge background |

### 1.2 Spacing & Radii

- **Spacing:** `--space-1` (2px) through `--space-11` (64px)
- **Radii:** `--radius-sm` (4px), `--radius-md` (8px), `--radius-lg` (12px), `--radius-xl` (16px), `--radius-full` (9999px)
- **Z-Index Scale:** `--z-base` (0), `--z-sticky` (10), `--z-drawer` (30), `--z-modal` (40), `--z-toast` (50), `--z-tooltip` (60)

---

## 2. Form Components

### 2.1 `Field` Wrapper (UX-02)
Connects labels, inputs, helper hints, and validation errors programmatically via `aria-invalid` and `aria-describedby`.

```jsx
import { Field, Input } from "@/components/ui";

<Field
  label="Registered Mobile Number"
  required
  hint="Enter your 10-digit primary number without country code"
  error={errors.phone}
>
  <Input
    type="tel"
    placeholder="9832000000"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
  />
</Field>
```

### 2.2 `MoneyInput` (ADR-007)
Enforces integer paise precision in state while rendering formatted Indian Rupees (₹) with comma groupings.

```jsx
import { MoneyInput } from "@/components/ui";

// State holds integer paise: 150000 = ₹1,500.00
const [advancePaise, setAdvancePaise] = useState(150000);

<MoneyInput
  valuePaise={advancePaise}
  onChange={(paise) => setAdvancePaise(paise)}
  placeholder="0.00"
/>
```

### 2.3 `PhoneInput`
Provides automated Indian phone masking (`+91` prefix) and numeric input mode.

```jsx
<PhoneInput
  value={mobile}
  onChange={(digits) => setMobile(digits)}
  placeholder="9832000000"
/>
```

### 2.4 `FileDrop` (SEC-06)
Drag-and-drop file uploader with visual active state, client-side 5 MB file size limit enforcement, and file type restrictions.

```jsx
<FileDrop
  label="Upload Aadhaar or Voter ID"
  accept=".jpg,.jpeg,.png,.pdf"
  onFileSelect={(file) => handleFileUpload(file)}
/>
```

---

## 3. Feedback & Navigation

### 3.1 `Badge` & `Chip`
Status badges mapped to strict semantic color + icon + text pairs per `02_DESIGN_SYSTEM.md` §3.4:
- `active`, `approved`, `paid` -> Success green + check-circle
- `pending`, `submitted` -> Warning yellow + clock
- `danger`, `rejected`, `failed` -> Danger red + x-circle
- `info`, `neutral` -> Info blue / Neutral gray

```jsx
<Badge status="active" label="VERIFIED OPERATOR" />
<Badge status="pending" label="INVOICE UNPAID" />
<Badge status="danger" label="AUDIT MISMATCH" />
```

### 3.2 `Skeleton`, `EmptyState`, and `ErrorState` (UX-03)
Illustrated, token-colored states for seamless UX transitions:

```jsx
// Skeleton Loader
<Skeleton width="100%" height={40} />

// Empty State
<EmptyState
  title="No deployments found"
  description="Register a new polling station or commercial venue to begin."
  actionLabel="Register Venue"
  onAction={() => handleNewVenue()}
/>

// Error State
<ErrorState
  title="Failed to load telemetry"
  message="Hardware gateway is unreachable. Check network connection."
  supportCode="ERR_GW_TIMEOUT_504"
  onRetry={() => refetch()}
/>
```

### 3.3 `Table` & `Pagination` (BE-05)
Accessible data table with sortable columns, sticky headers, and standard pagination.

```jsx
<Table
  columns={[
    { key: "id", title: "Asset Tag", sortable: true },
    { key: "model", title: "Model / Description" },
    { key: "status", title: "Status", render: (st) => <Badge status={st} /> },
  ]}
  data={assets}
  pagination={{
    page: 1,
    pageSize: 20,
    totalCount: 140,
    totalPages: 7,
    onPageChange: (p) => setPage(p),
  }}
/>
```

### 3.4 `CommandPalette` (`Ctrl+K`)
Linear-style fuzzy keyboard command hub supporting keyboard navigation (`Up/Down/Enter/Escape`), category badges, and hotkey hints.

```jsx
<CommandPalette
  isOpen={open}
  onClose={() => setOpen(false)}
  items={[
    { id: "deployments", title: "Deployments & Venues", category: "Operations", shortcut: "F2" },
    { id: "manifest", title: "Hardware Manifest", category: "Inventory", shortcut: "F3" },
  ]}
/>
```
