# Fitness Trainer App Design Guidelines

## Color Palette
**Primary Color:** #26267a (Dark blue/purple) - Used for main buttons, headers, and key actions
**Accent Color:** #fffc75 (Bright yellow) - Used for highlights, badges, and secondary elements

### Light Mode
- Primary: Deep blue-purple for authority and professionalism
- Accent: Bright yellow for energy and calls to attention
- Text on primary: White
- Text on accent: Dark blue-purple

### Dark Mode
- Primary: Slightly lighter blue-purple for visibility
- Accent: Muted yellow for balance
- Maintains strong contrast and readability

## Design Approach
**Reference-Based:** Drawing inspiration from Nike Training Club (bold typography, athletic energy), Strong app (clean workout tracking), and Strava (progress visualization). Emphasize motivation through bold visuals while maintaining functional clarity for data entry.

## Typography System
- **Headings:** Inter or Poppins (700-800 weight) for impact and energy
- **Body/Data:** Inter (400-500) for clarity in workout logs and measurements
- **Numbers/Stats:** Tabular figures, 600 weight for prominence
- **Hierarchy:** 
  - Page titles: text-4xl to text-5xl
  - Section headers: text-2xl to text-3xl
  - Workout names: text-xl font-semibold
  - Body/inputs: text-base
  - Data labels: text-sm uppercase tracking-wide

## Layout & Spacing System
**Core Units:** Use Tailwind spacing of 2, 3, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section spacing: gap-6 to gap-8
- Page margins: px-4 md:px-8
- Card gaps: space-y-4 or gap-6 in grids

## Page-Specific Layouts

### User Profile Page
**Hero Section (40vh):**
- Large background: User's latest progress photo or motivational fitness imagery (blurred/darkened overlay)
- Centered content: User name (text-4xl), current goal tagline (text-xl)
- Quick stats bar overlaying bottom: Weight, BMI, Streak (in rounded badges with blur backdrop)

**Content Grid (2-column on desktop, stack mobile):**
- Left column: Goals card, Measurements table, Photo upload gallery (masonry grid 2-3 cols)
- Right column: Active workout plan card, Active meal plan card, Recent activity feed

**Component Style:** Cards with rounded-xl borders, generous padding (p-6), subtle shadows

### Workouts Gallery Page
**Header:**
- Page title + filter/search bar (sticky top navigation)
- Category pills (All, Strength, Cardio, Flexibility) - horizontally scrollable

**Gallery Grid:**
- 1 column mobile, 2-3 columns tablet/desktop (md:grid-cols-2 lg:grid-cols-3)
- Workout cards with:
  - Top: Exercise preview image or icon representation (aspect-ratio-16/9)
  - Title (text-xl font-semibold)
  - Duration, difficulty badge, exercise count
  - Quick stats: Sets, estimated time
  - Prominent "Start Workout" button

### Individual Workout Page

**Two States: View Mode & Record Mode**

**View Mode:**
- Workout header: Name, description, total time estimate
- Exercise list as expandable accordions showing: Exercise name, sets × reps, rest time, equipment needed
- Fixed bottom bar: Large "Begin Workout" button (full width on mobile)

**Record Mode (Active State):**
- Fixed top progress bar showing exercise completion
- Current exercise in focus: Large card with timer, set counter
- Input grid per set: Weight input, Reps input, checkbox for completion
- Previous performance displayed above inputs for reference (text-sm muted)
- Swipe/navigation to next exercise
- Fixed bottom: "Complete Set" button + "Finish Workout" button

**Data Entry Optimization:**
- Large touch targets (min h-12)
- Number inputs with +/- buttons flanking input field
- Auto-advance on set completion
- Previous workout data pre-filled as suggestions

## Component Library

**Cards:** rounded-xl, p-6, shadow-sm, hover:shadow-md transition
**Buttons:** 
- Primary: rounded-lg px-6 py-3 font-semibold text-base
- Secondary: outlined variant with same dimensions
- Icon buttons: rounded-full p-3
**Inputs:** rounded-lg px-4 py-3 text-base, clear labels above
**Badges:** rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide
**Stats Display:** Grid of metric cards, each with large number (text-3xl) + small label (text-xs uppercase)

## Images Strategy

**Profile Page:**
- Hero: Full-width progress photo or gym/fitness environment (1920×800px)
- Photo Gallery: User's progress photos in masonry grid
- Placeholder: Athletic silhouette or geometric pattern

**Workouts Gallery:**
- Card thumbnails: Exercise demonstration or category icons (400×300px)
- Can use illustration style or photography consistently

**Individual Workout:**
- Exercise thumbnails: Small preview of proper form (optional, 200×200px)
- Focus on data, minimize imagery in record mode

## Navigation
**Bottom tab bar (mobile) / Side rail (desktop):**
- Profile, Workouts, Meal Plans, Progress icons
- Active state: filled icon + accent indicator
**Top nav:** Page title, action buttons (edit, settings)

## Interaction Patterns
- Pull-to-refresh on gallery/feed pages
- Swipe gestures for navigating exercises in workout
- Haptic feedback on set completion (where supported)
- Immediate visual feedback on data entry
- Auto-save all inputs (no explicit save button needed)

## Data Visualization
- Progress charts: Line graphs for weight/measurements over time
- Workout history: Calendar heatmap showing activity
- Achievement badges: Circular progress indicators

**Icons:** Heroicons via CDN for UI elements, exercise-specific icons can use Font Awesome's fitness collection