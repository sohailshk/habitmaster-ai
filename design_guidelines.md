# HabitX-Prime Design Guidelines

## Scientific Design Principles

**Cognitive Load Reduction**:
- Hick's Law: Limit navigation choices to 5 core items, hide secondary features
- Miller's Law: Max 7±2 visible items at once
- Gestalt's Proximity: Group related information, separate unrelated content
- Progressive Disclosure: Essential first, complexity hidden until needed

**Visual Hierarchy** (based on importance):
1. User identity/primary goal
2. Today's habits (immediate action)
3. Streaks and motivation
4. Historical data and analytics
5. Secondary features and settings

**Friction Reduction**:
- Single-click access to primary actions
- Consistent, predictable navigation
- No context switching between sections
- Clear visual feedback on every interaction

---

## Typography

**Font Stack** (Google Fonts via CDN):
- **Primary**: Inter (400, 500, 600, 700) - UI text, body content
- **Display**: Instrument Sans (600, 700) - Headlines, identity anchors
- **Data/Metrics**: JetBrains Mono (500) - Streak counts, numbers

**Hierarchy** (with contrast ratios ≥ 4.5:1):
- Page Headlines: text-4xl md:text-5xl font-bold (Instrument Sans) - brand identity
- Section Headers: text-2xl md:text-3xl font-semibold - page sections
- Card Titles: text-lg font-semibold - component headers
- Body Text: text-base leading-relaxed - primary content
- Micro-copy/Labels: text-sm font-medium text-muted-foreground - secondary info
- Metric Numbers: text-5xl md:text-6xl font-bold font-mono - key data points

---

## Layout System

**Spacing Primitives** (consistent multiples of 4px):
- Micro (2px): borders, minimal gaps
- Tiny (4px): internal padding within components
- Small (8px): tight component groups
- Medium (12-16px): standard spacing between components
- Large (24-32px): major section breaks
- XL (40-48px): page-level vertical rhythm

**Container Widths** (semantic sizing):
- Full width: Mobile-first single column
- max-w-2xl (42rem): Onboarding, focused flows
- max-w-4xl (56rem): Single habit/detail views
- max-w-7xl (80rem): Dashboard, multi-column layouts

**Grid System**:
- Mobile: 1 column, full padding
- Tablet (md): 2 columns, consistent gaps
- Desktop (lg): 3+ columns with max-w-7xl
- Always: Gap of 6 units (24px)

**Vertical Rhythm**: All spacing on 4px baseline grid

---

## Navigation System

**Header Navigation** (Sticky, always accessible):
- Left: App logo + name (Instrument Sans, text-lg)
- Center: Primary nav (responsive - icon only on mobile, text+icon on desktop)
- Right: Theme toggle + user actions
- Height: h-16 (64px) for comfortable touch targets
- Background: Semi-transparent with backdrop blur (backdrop-blur-sm)

**Primary Navigation Items** (Core 5 - Hick's Law):
1. Dashboard (home, overview)
2. Create Habit (+ primary action)
3. Templates (quick start)
4. Analytics (insights)
5. Achievements (motivation)

**Secondary Navigation** (Access via dropdown/menu):
- AI Coach
- Financial
- Settings

**Mobile Navigation**:
- Icons only in header (w-5 h-5)
- Icons show current page with visual indicator (different color/bg)
- Tooltips on hover/long-press

---

## Component Library

### Cards & Containers

**Habit Cards** (dashboard):
- Layout: Vertical stack (name, metric, progress, actions)
- Padding: p-4 (consistent 16px)
- Border: 1px solid with subtle color
- Background: Card background with no extra elevation
- Hover: Subtle elevation (box-shadow increase) with scale transform (1.02x)

**Stat Cards** (dashboard sidebar):
- Compact: p-6
- Primary metric: text-5xl font-bold font-mono (center aligned)
- Label: text-sm text-muted-foreground (below metric)
- Optional icon: w-12 h-12 in corner
- No border, minimal styling

**Content Cards** (pages):
- Consistent padding: p-6
- Clear title + description
- Organized content with proper section breaks (Separator)
- Action buttons at bottom-right or inline

**Onboarding Cards**:
- Centered: max-w-2xl mx-auto
- Padding: p-8
- Progress bar at top (shows step/totalSteps)
- Clear step indication
- Single primary action at bottom

### Forms & Inputs

**Input Fields**:
- Height: h-10 (40px) - proper touch target
- Padding: px-3 py-2
- Border: 1px solid, focused: 2px solid primary
- Border radius: rounded-md
- Label: text-sm font-medium mb-2 (above input)
- Spacing between fields: space-y-4

**Select/Dropdown**:
- Same height and styling as inputs
- Clear visual indicator for current selection
- All options clearly visible, no truncation

**Buttons** (consistent min-h-10):
- Primary: bg-primary, text-primary-foreground, px-4 py-2.5
- Secondary: bg-secondary, text-secondary-foreground, px-4 py-2.5
- Ghost: No background, hover: subtle elevation
- Icon buttons: w-10 h-10, centered content
- Always have visible focus indicator (ring-2)

**Text Areas**:
- Minimum height: h-24 (96px)
- Consistent with input styling
- Resize handle in bottom-right

### Data Visualizations

**Calendar Heatmap**:
- Grid of squares: 8x10 (80 days)
- Each day: w-3 h-3, rounded-sm
- Colors: 5 levels from muted to chart-2
- Hover tooltip with date
- Labels: Month (top), Day of week (left)

**Progress Bars**:
- Height: h-2 (thin, non-intrusive)
- Rounded: rounded-full
- Animated: transition-all duration-500

**Streak Counter**:
- Display: Large text (text-6xl) in center
- Context: Card with icon (Flame for fire emoji alternative)
- Label: text-sm uppercase

**Charts** (Recharts):
- Container: h-64
- Responsive: ResponsiveContainer with 100% width
- Legends below chart
- Tooltips on hover
- No 3D effects, flat design

### Special Components

**Identity Banner** (top of dashboard):
- Full width card with gradient background
- User's statement: text-3xl font-bold
- Icon: w-16 h-16 in top-left
- Padding: p-8
- Purpose: Constant reminder, top visual hierarchy

**Habit Loop Card**:
- 4 sections: Cue → Routine → Reward + If-Then (optional)
- Separated by Separator components
- Cue type clearly indicated
- Right-aligned section labels (text-sm font-medium text-muted-foreground)

**Completion History**:
- Reverse chronological order
- Compact display: date + time + badges
- Undo button on hover (visibility:hidden toggle, not display:none)
- Max height with scroll (max-h-64)

---

## Color Usage

**Light Mode**:
- Background: Warm white (210 5% 98%)
- Card: Slightly darker white (210 5% 96%)
- Text: Dark blue-gray (210 6% 12%)
- Primary: Vibrant blue (217 91% 48%)
- Muted: Cool gray (210 8% 86%)
- Success: Bright green (142 76% 36%)
- Warning: Orange (32 95% 42%)
- Danger: Red (0 84% 42%)

**Dark Mode**:
- Background: Deep blue-black (217 32% 6%)
- Card: Slightly lighter (217 32% 11%)
- Text: Bright, cool white (210 8% 95%)
- Primary: Bright blue (217 91% 58%)
- Muted: Cool gray (217 32% 20%)
- Charts: Brighter versions for contrast
- Borders: Subtle blue tint (217 32% 18%)

**Contrast Requirements**:
- Text on background: ≥ 7:1 (AAA standard)
- Button text: ≥ 4.5:1 (AA standard)
- Icons: ≥ 3:1 minimum

---

## Interaction Design

**Click/Touch Targets**: Minimum 44x44px (h-11, h-10 acceptable with padding)

**Hover States**:
- Desktop: Subtle elevation + 1-2% color shift
- Mobile: No hover, use active state on tap
- Duration: 150ms transition-all

**Active States**:
- Navigation: Highlighted with primary color + background
- Buttons: Darker color + slight scale (0.98x)
- Cards: Elevation increase + shadow expansion

**Loading States**:
- Show skeleton screens for data lists
- Disable buttons with opacity + cursor-not-allowed
- Loading spinners centered with message

**Empty States**:
- Large icon
- Helpful message explaining state
- CTA to create/add content
- Consistent styling across app

---

## Spacing Checklist

- ✅ All navigation buttons: min-h-10 minimum
- ✅ Card padding: Consistent p-4 or p-6
- ✅ Section gaps: space-y-6 to space-y-8
- ✅ Component groups: space-y-4 or space-x-2
- ✅ Tight sections: space-y-2
- ✅ Vertical rhythm: 4px baseline grid

---

## Consistency Checklist

- ✅ Input height consistency: All text inputs h-10
- ✅ Button height consistency: All buttons min-h-10
- ✅ Card padding: All cards p-6 or p-4
- ✅ Navigation: Always sticky, always 5 core items
- ✅ Colors: Same semantic usage throughout
- ✅ Typography: Hierarchy consistent across pages
- ✅ Spacing: Multiples of 4px only
