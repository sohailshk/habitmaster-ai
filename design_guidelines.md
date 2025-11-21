# HabitX-Prime Design Guidelines

## Design Approach

**Selected Approach**: Modern Productivity System with Data Visualization Focus

Drawing inspiration from **Linear** (clean, efficient), **Notion** (modular cards), and **Streaks** (habit tracking excellence), combined with Material Design principles for data-heavy interfaces.

**Core Principles**:
- Clarity over decoration - data must be instantly readable
- Modular card-based layouts for habit organization
- Generous spacing to reduce cognitive load
- Progressive disclosure for complex features
- Motivational, identity-affirming visual hierarchy

---

## Typography

**Font Stack** (Google Fonts via CDN):
- **Primary**: Inter (400, 500, 600, 700) - UI text, body content
- **Display**: Instrument Sans (600, 700) - Headlines, identity anchors
- **Data/Metrics**: JetBrains Mono (500) - Streak counts, numbers

**Hierarchy**:
- Hero Headlines: text-5xl md:text-6xl font-bold (Instrument Sans)
- Section Headers: text-3xl md:text-4xl font-semibold
- Card Titles: text-xl font-semibold
- Body Text: text-base leading-relaxed
- Micro-copy/Labels: text-sm font-medium
- Metric Numbers: text-4xl md:text-5xl font-bold (JetBrains Mono)

---

## Layout System

**Spacing Primitives**: Tailwind units of **2, 4, 6, 8, 12, 16, 20, 24**

**Grid Strategy**:
- Dashboard: 3-column grid (lg:grid-cols-3, md:grid-cols-2, base:grid-cols-1)
- Habit Cards: 2-column on tablet+ (md:grid-cols-2)
- Analytics: Flexible 2-3 column for charts
- Mobile: Always single column, full-width cards

**Container Widths**:
- Main content: max-w-7xl mx-auto
- Onboarding flows: max-w-2xl mx-auto
- Modal dialogs: max-w-lg

**Vertical Rhythm**:
- Section padding: py-12 md:py-20
- Card padding: p-6 md:p-8
- Component spacing: space-y-6 to space-y-8
- Tight groups: space-y-2 to space-y-4

---

## Component Library

### Navigation
**Top Navigation Bar**:
- Sticky header with blur backdrop effect
- Logo + app name left-aligned
- Icon-based quick actions (add habit, profile, settings) right-aligned
- Height: h-16, padding px-6

**Bottom Tab Bar** (Mobile):
- Fixed bottom navigation with 4-5 core sections
- Icons from Heroicons (outline default, solid when active)
- Labels: text-xs mt-1

### Cards & Containers

**Habit Cards**:
- Rounded corners: rounded-2xl
- Elevation: Subtle shadow (shadow-sm hover:shadow-md transition)
- Padding: p-6
- Border: border with subtle treatment
- Layout: Flex column with header (habit name + difficulty badge), progress bar, streak indicator, action buttons

**Stat Cards**:
- Compact: p-4 to p-6
- Large metric number (JetBrains Mono)
- Label below metric: text-sm opacity-70
- Optional icon: w-10 h-10 in top-right corner

**Onboarding Cards**:
- Centered: max-w-md mx-auto
- Generous padding: p-8 md:p-10
- Progress indicator at top
- Single primary action button at bottom

### Forms & Inputs

**Input Fields**:
- Height: h-12 for text inputs
- Padding: px-4 py-3
- Border radius: rounded-lg
- Border: 2px solid with focus states
- Label above: text-sm font-medium mb-2

**Buttons**:
- Primary: px-6 py-3, rounded-lg, font-semibold
- Secondary: Same size, outlined style
- Icon buttons: w-10 h-10, rounded-full
- Small buttons: px-4 py-2, text-sm

**Toggle Switches**: h-6 w-11 for standard toggles (habit completion)

### Data Visualizations

**Calendar Heatmap**:
- Grid of squares: Each day = rounded square (6x6 to 8x8 pixels)
- Intensity gradient: 4-5 levels from barely visible to fully saturated
- Tooltips on hover showing date + completion details
- Month labels above, weekday labels on left

**Progress Bars**:
- Height: h-2 for thin bars, h-3 for prominent
- Rounded: rounded-full
- Track + filled portion with smooth transition

**Streak Counter**:
- Large circular badge design
- Number centered: text-3xl font-bold (JetBrains Mono)
- "Day Streak" label below: text-xs uppercase tracking-wide

**Charts** (via Chart.js):
- Line charts for trend analysis
- Bar charts for weekly comparison
- Donut charts for category breakdown
- Consistent sizing: h-64 to h-80 containers

### Special Components

**Identity Anchor Section**:
- Full-width banner or hero card
- Large inspirational quote styling
- User's chosen identity statement: text-2xl md:text-3xl font-semibold
- Optional avatar/icon: w-16 h-16

**Tiny Habit Creator**:
- Step-by-step wizard layout
- Large, friendly form inputs
- "Tiny Version" prominently displayed with visual indicator (badge: "Start Here")
- Scaling slider with 3 size options visualized

**If-Then Builder**:
- Two-panel layout: "IF [trigger]" + "THEN [action]"
- Dropdown selects for cue types
- Visual connector between panels (arrow or line)

**Compounding Visualizer**:
- Animated graph showing exponential growth curve
- Time slider to project future results
- Before/after comparison cards

**Relapse Recovery Panel**:
- Non-judgmental tone in copy
- Shame-free messaging: "Everyone misses days"
- Micro fallback suggestions in pill buttons
- Quick restart action: Large "Resume Streak" button

### Modals & Overlays

**Modal Dialogs**:
- Centered with backdrop: backdrop-blur-sm
- Max width: max-w-lg to max-w-2xl
- Close button: Absolute top-right, p-2
- Action buttons at bottom-right

**Notification Toast**:
- Fixed top-right or bottom-center
- Auto-dismiss after 3-5 seconds
- Icon + message + optional action
- Slide-in animation

---

## Images

### Hero Section
**Large hero image**: Full-width background image showing someone achieving their goals (exercising, reading, meditating - lifestyle imagery that's aspirational but relatable)
- Treatment: Gradient overlay from transparent to solid at bottom
- Height: min-h-[60vh] on desktop, min-h-[50vh] on mobile
- Buttons overlaid with backdrop-blur-md background treatment

### Feature Icons
Use Heroicons (solid) for feature indicators throughout the app - no custom illustrations needed

### Empty States
Placeholder illustrations for empty habit lists, analytics without data - simple, friendly vector graphics (can use illustrations from unDraw or similar free resources)

---

## Animations

**Minimal & Purposeful**:
- Habit completion: Checkmark bounce + confetti burst (particle effect)
- Streak milestone: Number count-up animation
- Card hover: Subtle lift (translateY(-2px))
- Page transitions: Fade in content (duration-300)
- Progress bars: Width transition (transition-all duration-500)
- Chart animations: Staggered entrance on load

**NO**: Continuous animations, distracting parallax, auto-playing content

---

## Accessibility

- All interactive elements: min-height of 44px (touch target)
- Focus states: 2px offset ring on all interactive elements
- ARIA labels for icon-only buttons
- Keyboard navigation: Logical tab order, Enter to submit
- Form validation: Inline error messages, aria-invalid states
- Sufficient contrast ratios for all text (WCAG AA minimum)

---

**Mobile-First Breakpoints**:
- Mobile: base (< 640px)
- Tablet: md: (768px+)
- Desktop: lg: (1024px+)
- Wide: xl: (1280px+)