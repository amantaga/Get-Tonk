# Fitness Trainer App Design Guidelines

## Design Inspiration
**Reference:** amanfit.com - Ultra-minimalist, bold, no-hype design aesthetic
**Philosophy:** Clean, direct, results-focused with maximum visual impact

## Color Palette
**Primary Color:** #26267a (Dark blue/purple) - Used for page headers, sidebar, main buttons, and key actions
**Accent Color:** #fffc75 (Bright yellow) - Used for headlines on dark backgrounds, badges, and highlights

### Light Mode
- Primary: Deep blue-purple (#26267a) for headers, sidebar, buttons
- Accent: Bright yellow for highlights, badges on dark backgrounds
- Text on primary backgrounds: White
- Text on accent: Dark blue-purple
- Card backgrounds: White with subtle primary-tinted borders

### Dark Mode
- Primary: Slightly lighter blue-purple for visibility
- Accent: Muted yellow for balance
- Maintains strong contrast and readability

## Layout Philosophy
**Key Principle:** Dark blue headers/sidebars with yellow accents on important elements

### Page Structure
1. **Page Header** - Blue (#26267a) background with yellow headline text
2. **Content Area** - Light background with blue/yellow accented elements
3. **Sidebar** - Blue background with yellow active states

### Header Pattern (All Main Pages)
```
<div className="bg-primary">
  <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
    <h1 className="text-4xl md:text-5xl font-extrabold text-accent">Page Title</h1>
    <p className="text-white/70 text-lg">Page description</p>
  </div>
</div>
```

## Typography System
- **Page Headlines:** text-4xl to text-5xl, font-extrabold, text-accent (on blue backgrounds)
- **Section Headers:** text-xl to text-2xl, font-bold
- **Body Text:** text-base, default foreground
- **Labels:** text-xs uppercase tracking-wide text-muted-foreground
- **Font Weight Hierarchy:** extrabold → bold → semibold → medium → regular

## Component Styling

### Cards
- Border: border-primary/20
- Background: bg-card (default)
- Padding: p-4 to p-6
- Active/highlighted: border-accent, bg-accent/10

### Buttons
- Primary: bg-primary text-white hover:bg-primary/90
- Accent/CTA: bg-accent text-primary hover:bg-accent/90
- Outline: border-primary/30 text-primary hover:bg-primary/10
- On dark backgrounds: border-white/30 text-white hover:bg-white/10

### Badges
- Category/Type: bg-accent text-primary
- Status: bg-accent text-primary (for completed/active)
- Secondary: bg-white/20 text-white (on dark backgrounds)
- Outline: border-primary/30 text-primary

### Stat Cards
- Icon container: bg-primary with white icon
- Card border: border-primary/20
- Value: text-2xl to text-3xl font-bold
- Trend positive: text-accent

### Sidebar Navigation
- Background: bg-primary
- Text: text-white/80 hover:text-white
- Active item: bg-accent text-primary
- Logo icon: bg-accent text-primary

## Landing Page
- Full blue background (bg-primary)
- Yellow headlines (text-accent)
- Numbered steps with large yellow numbers
- CTA buttons: bg-accent text-primary

## Icons
- On blue backgrounds: text-white or text-accent
- In icon containers: bg-primary text-white OR bg-accent text-primary
- Lucide React for UI elements

## Interaction States
- Hover on cards: hover-elevate
- Buttons: Built-in hover states, no custom hover colors needed
- Active/selected: bg-accent text-primary

## Spacing Guidelines
- Page padding: px-4 md:px-8
- Max content width: max-w-6xl for main pages, max-w-4xl for forms
- Section spacing: py-8 to py-12
- Card gaps: gap-4 to gap-6

## Images & Media
- Workout cards: Blue gradient backgrounds with white icons
- Profile hero: Blue background with accent glow effects
- No placeholder images needed - use icon-based design
