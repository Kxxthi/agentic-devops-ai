# Design System Documentation

## Agentic DevOps AI - Frontend Design System

A modern, enterprise-grade design system for the AI DevOps Automation Platform.

---

## Color Palette

### Primary Colors (Soft Indigo/Blue)
- **Primary Default**: `#6366f1` (Indigo 500)
- **Primary Light**: `#818cf8` (Indigo 400)
- **Primary Dark**: `#4f46e5` (Indigo 600)

### Secondary Colors (Muted Teal)
- **Secondary Default**: `#14b8a6` (Teal 500)
- **Secondary Light**: `#2dd4bf` (Teal 400)
- **Secondary Dark**: `#0d9488` (Teal 600)

### Accent Colors (Violet)
- **Accent Purple**: `#8b5cf6` (Violet 500)
- **Accent Purple Light**: `#a78bfa` (Violet 400)
- **Accent Purple Dark**: `#7c3aed` (Violet 600)

### Background Colors
- **Background**: `#f8fafc` (Slate 50)
- **Background Secondary**: `#f1f5f9` (Slate 100)
- **Background Tertiary**: `#e2e8f0` (Slate 200)
- **Background Card**: `#ffffff` (White)

### Status Colors
- **Success**: Emerald green (`#10b981`)
- **Warning**: Amber (`#f59e0b`)
- **Error**: Red (`#ef4444`)
- **Info**: Blue (`#3b82f6`)

---

## Typography

### Font Family
- **Primary**: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
- **Monospace**: JetBrains Mono, Fira Code, Consolas, monospace

### Font Sizes
- **xs**: 0.75rem (12px)
- **sm**: 0.875rem (14px)
- **base**: 1rem (16px)
- **lg**: 1.125rem (18px)
- **xl**: 1.25rem (20px)
- **2xl**: 1.5rem (24px)
- **3xl**: 1.875rem (30px)

---

## Spacing System

Based on a 4px grid:
- **xs**: 0.25rem (4px)
- **sm**: 0.5rem (8px)
- **md**: 1rem (16px)
- **lg**: 1.5rem (24px)
- **xl**: 2rem (32px)
- **2xl**: 3rem (48px)

---

## Border Radius

- **sm**: 0.25rem (4px)
- **DEFAULT**: 0.375rem (6px)
- **md**: 0.5rem (8px)
- **lg**: 0.75rem (12px)
- **xl**: 1rem (16px)
- **2xl**: 1.25rem (20px)
- **full**: 9999px (Pill/Circle)

---

## Shadows

### Card Shadows
- **Default**: `0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)`
- **Hover**: `0 10px 40px -3px rgba(0, 0, 0, 0.1), 0 4px 12px -2px rgba(0, 0, 0, 0.05)`

### Soft Shadows
- **Soft**: `0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)`
- **Soft-lg**: `0 10px 40px -3px rgba(0, 0, 0, 0.1), 0 20px 40px -2px rgba(0, 0, 0, 0.05)`

### Glow Effects
- **Primary**: `0 0 20px rgba(99, 102, 241, 0.3)`
- **Secondary**: `0 0 20px rgba(20, 184, 166, 0.3)`
- **Accent**: `0 0 20px rgba(139, 92, 246, 0.3)`

---

## Layout

### Sidebar
- **Width (Expanded)**: 256px (w-64)
- **Width (Collapsed)**: 80px (w-20)
- **Background**: White with border
- **Animation**: Smooth 300ms transition

### Main Content
- **Padding**: 1.5rem (24px)
- **Background**: Gradient from slate-50 to slate-100

### Header
- **Height**: 64px (h-16)
- **Background**: White with backdrop blur
- **Sticky**: Yes, stays at top

---

## Components

### Button

**Variants**:
- `primary` - Indigo gradient with glow
- `secondary` - Teal gradient with glow
- `accent` - Violet gradient with glow
- `outline` - Transparent with border
- `ghost` - No background, text only
- `danger` - Red background
- `success` - Emerald background
- `warning` - Amber background

**Sizes**:
- `sm`: 24px height
- `md`: 32px height
- `lg`: 40px height
- `icon`: Square, padding only

**Features**:
- Hover scale animation (1.02)
- Tap scale animation (0.98)
- Loading spinner state
- Icon support (left/right)
- Full width option

### Card

**Features**:
- White background with subtle border
- Hover shadow animation
- Optional title with icon
- Padding options (default: p-5)
- Framer Motion entrance animation

### Badge

**Variants**:
- `success` / `AUTO_SAFE` - Emerald background
- `warning` - Amber background
- `error` / `AUTO_RESTRICTED` - Red background
- `info` / `INFO_ONLY` - Blue background
- `primary` - Indigo background
- `secondary` - Teal background
- `purple` / `SUGGEST_ONLY` - Violet background

**Sizes**:
- `sm`: Small, compact
- `md`: Default size
- `lg`: Larger, more prominent

**Features**:
- Optional dot indicator
- Framer Motion entrance animation

### Toast

**Types**:
- `success` - Emerald accent
- `error` - Red accent
- `warning` - Amber accent
- `info` - Blue accent

**Features**:
- Auto-dismiss (5 seconds default)
- Manual dismiss button
- Slide-in animation
- Backdrop blur effect
- Stacking in top-right corner

### Skeleton Loader

**Variants**:
- `rect` - Rectangle (default)
- `circle` - Circular
- `text` - Text lines
- `card` - Card shape

**Pre-built Components**:
- `SkeletonCard` - Card placeholder
- `SkeletonTable` - Table placeholder
- `SkeletonText` - Text placeholder

### Modal

**Features**:
- Multiple sizes: `sm`, `md`, `lg`, `xl`, `full`
- Animated open/close transitions
- Close on overlay click (configurable)
- Custom footer content
- Escape key to close

**Usage**:
```
jsx
<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Confirm Action"
  size="md"
>
  <p>Content here</p>
</Modal>

<Modal.Confirm
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  onConfirm={handleConfirm}
  title="Delete Item"
  message="Are you sure you want to delete this item?"
/>
```

### Dropdown

**Components**:
- `Dropdown` - Base dropdown with custom trigger
- `Select` - Single select dropdown
- `SearchableSelect` - Select with search functionality

**Features**:
- Multiple alignment options (`left`, `right`, `center`)
- Custom trigger element
- Search/filter options
- Keyboard navigation

**Usage**:
```
jsx
<Select
  value={selectedValue}
  onChange={setSelectedValue}
  options={[
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
  ]}
  placeholder="Select an option"
/>

<SearchableSelect
  value={selectedValue}
  onChange={setSelectedValue}
  options={longOptionsList}
  placeholder="Search..."
/>
```

### DataTable

**Features**:
- Sortable columns
- Searchable/filterable
- Pagination with customizable page sizes
- Row selection (single/multi)
- Row click handlers
- Loading state with skeleton rows
- Empty state
- Custom column rendering
- Export functionality

**Usage**:
```
jsx
<DataTable
  columns={[
    { key: 'name', header: 'Name' },
    { key: 'status', header: 'Status', render: (val) => <Badge>{val}</Badge> },
    { key: 'actions', header: 'Actions', render: (_, row) => <Button>Edit</Button> },
  ]}
  data={tableData}
  loading={isLoading}
  pagination
  searchable
  selectable
  onRowClick={(row) => handleRowClick(row)}
/>
```

### Input

**Components**:
- `Input` - Text input with icons and states
- `Textarea` - Multi-line text input
- `Checkbox` - Animated checkbox
- `Radio` - Radio button
- `Toggle` - Switch/toggle component
- `FormGroup` - Form field wrapper
- `FormLabel` - Label component
- `FormError` - Error message

**Features**:
- Icon support (left/right)
- Password visibility toggle
- Error/success states
- Label and required indicators
- Disabled state
- Focus states

### Tabs

**Components**:
- `Tabs` - Tab container
- `Tabs.List` - Tab list/headers
- `Tabs.Trigger` - Individual tab button
- `Tabs.Content` - Tab panel content
- `Accordion` - Accordion component
- `AccordionItem` - Accordion section

**Features**:
- Animated transitions between tabs
- Multiple variants (default, border, pills)
- Single or multiple accordion open
- Smooth expand/collapse animations

### Progress

**Components**:
- `Progress` - Linear progress bar
- `ProgressCircle` - Circular progress indicator

**Features**:
- Multiple sizes (`sm`, `md`, `lg`)
- Multiple variants (`primary`, `secondary`, `success`, `warning`, `error`)
- Animated progress
- Optional label

### Avatar

**Features**:
- Image or initials fallback
- Multiple sizes (`sm`, `md`, `lg`, `xl`)
- Status indicator (`online`, `offline`, `busy`, `away`)
- Avatar group with overflow

**Usage**:
```
jsx
<Avatar src="/avatar.jpg" alt="John" size="md" status="online" />

<Avatar.Group>
  <Avatar fallback="JD" />
  <Avatar fallback="AB" />
  <Avatar fallback="CD" />
</Avatar.Group>
```

### Tooltip

**Features**:
- Multiple positions (`top`, `bottom`, `left`, `right`)
- Animated show/hide
- Hover interactions

---

## Animations

### Framer Motion

The project uses Framer Motion for advanced animations. Key patterns:

```
jsx
import { motion } from 'framer-motion';

// Entrance animation
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>

// Hover animation
<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>
  Click me
</motion.button>

// Layout animation (for sidebar)
<motion.div layoutId="activeIndicator" />
```

### CSS Animations

Pre-defined CSS classes:
- `animate-fade-in` - Simple fade
- `animate-fade-in-up` - Fade + slide up
- `animate-fade-in-down` - Fade + slide down
- `animate-slide-in-right` - Slide from right
- `animate-slide-in-left` - Slide from left
- `animate-scale-in` - Scale entrance
- `animate-pulse-soft` - Subtle pulse
- `animate-float` - Floating effect

---

## Visual Effects

### Glassmorphism

```
css
.glass {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

### Gradients

```
css
/* Primary gradient */
.gradient-primary {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
}

/* Mesh background */
.gradient-mesh {
  background: 
    radial-gradient(at 40% 20%, rgba(99, 102, 241, 0.1) 0px, transparent 50%),
    radial-gradient(at 80% 0%, rgba(20, 184, 166, 0.1) 0px, transparent 50%),
    radial-gradient(at 0% 50%, rgba(139, 92, 246, 0.1) 0px, transparent 50%),
    linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}
```

### Text Gradients

```
css
.text-gradient {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

---

## Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px
- **Wide**: > 1280px

---

## Usage Examples

### Basic Button
```
jsx
import Button from './components/Button';

<Button variant="primary" size="md">
  Get Started
</Button>
```

### Card with Badge
```
jsx
import Card from './components/Card';
import Badge from './components/Badge';

<Card title="Pipeline Status">
  <div className="flex items-center justify-between">
    <span>Build #1234</span>
    <Badge label="Success" type="success" />
  </div>
</Card>
```

### Loading State
```
jsx
import { SkeletonCard } from './components/Skeleton';

<SkeletonCard />
```

---

## Dependencies

- **React 18** - UI framework
- **Tailwind CSS 3** - Utility-first CSS
- **Framer Motion** - Animation library
- **Lucide React** - Icon library
- **Recharts** - Chart library

---

## Best Practices

1. Use semantic HTML elements
2. Maintain consistent spacing using the spacing system
3. Use Framer Motion for complex animations, CSS for simple ones
4. Ensure all interactive elements have focus states
5. Test responsive behavior at all breakpoints
6. Use the color palette consistently - avoid arbitrary colors
7. Prefer the component library over custom CSS when possible

---

## Visual Inspiration

- Linear.app - Clean, modern interface
- Vercel Dashboard - Minimalist design
- GitHub Actions UI - Developer-friendly
- Datadog - Data visualization
- Notion - Clean layout style

---

*Last Updated: 2024*
