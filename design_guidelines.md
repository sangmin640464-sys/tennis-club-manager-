# Tennis Club Management App - Design Guidelines

## Design Approach
**Selected System**: Material Design 3 with modern dashboard patterns
**Justification**: Utility-focused management tool requiring clear information hierarchy, efficient workflows, and professional appearance. Drawing inspiration from Linear's clean aesthetics and Notion's organized layouts.

## Core Design Principles
- **Clarity First**: Information should be immediately scannable
- **Efficient Workflows**: Minimize clicks for common tasks
- **Professional & Sporty**: Clean design with subtle athletic energy
- **Mobile-Responsive**: Members access on-the-go

## Typography System
- **Primary Font**: Inter (Google Fonts) - clean, modern, highly legible
- **Headings**: 
  - H1: 2xl (24px), font-semibold
  - H2: xl (20px), font-semibold
  - H3: lg (18px), font-medium
- **Body**: base (16px), font-normal
- **Small Text**: sm (14px) for metadata, captions
- **Numbers/Stats**: font-mono for dates, times, court numbers

## Layout & Spacing System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, py-8)
- **Container**: max-w-7xl with px-4
- **Card Padding**: p-6 (desktop), p-4 (mobile)
- **Section Spacing**: mb-8 between major sections
- **Grid Gaps**: gap-4 for tight layouts, gap-6 for comfortable spacing

## Component Library

### Navigation
- **Sidebar** (Desktop): Fixed left sidebar, w-64, with icon + label navigation
- **Bottom Tab Bar** (Mobile): Fixed bottom, 4-5 primary actions
- **Main Sections**: Dashboard, Courts, Members, Events, Payments, Settings

### Dashboard Cards
- **Stats Cards**: Grid of 4 cards showing: Active Members, Today's Bookings, Revenue, Upcoming Events
- **Quick Actions**: Prominent buttons for "Book Court", "Add Member", "New Event"
- **Today's Schedule**: Timeline view of court bookings
- **Recent Activity**: List of latest member actions

### Court Booking Interface
- **Calendar View**: Week view as default, toggle to day/month
- **Court Grid**: Visual grid showing all courts with time slots
- **Booking Status**: Color-coded (Available, Booked, Maintenance)
- **Filter Controls**: By court type, time range, member

### Data Tables
- **Member List**: Sortable columns (Name, Status, Membership Type, Expiry, Actions)
- **Booking History**: Date, Court, Member, Duration, Status
- **Row Actions**: Edit, Delete, View Details icons on hover
- **Pagination**: Bottom of table, showing range

### Forms
- **Input Fields**: Outlined style with floating labels
- **Buttons**: Primary (solid), Secondary (outlined), Tertiary (text)
- **Validation**: Inline error messages below fields
- **Multi-step Forms**: Progress indicator at top for complex flows

### Modals & Overlays
- **Confirmation Dialogs**: Centered, max-w-md, clear Yes/No actions
- **Detail Panels**: Slide-in from right for viewing member/booking details
- **Quick Add**: Small modal for rapid court bookings

## Icons
**Library**: Heroicons (via CDN) - consistent, clean, professional

## Images
**Profile Avatars**: Circular, consistent sizes (w-10 for lists, w-20 for profiles)
**Court Photos**: Optional thumbnail images in booking interface
**Empty States**: Friendly illustrations for "No bookings today", "No members found"
**Login/Welcome**: Tennis-themed hero image (court view, equipment) - subtle, not overwhelming

## Accessibility
- All interactive elements keyboard navigable
- ARIA labels for icon-only buttons
- Sufficient contrast ratios (WCAG AA minimum)
- Focus indicators visible on all focusable elements
- Form labels always visible (not placeholder-only)

## Responsive Behavior
- **Desktop (1024px+)**: Sidebar + main content area
- **Tablet (768-1023px)**: Collapsible sidebar, compact layouts
- **Mobile (<768px)**: Bottom navigation, stacked layouts, full-width cards

## Key Screens Structure
1. **Dashboard**: Stats overview, quick actions, today's schedule
2. **Court Booking**: Interactive calendar/grid, filtering
3. **Member Management**: Searchable table, add/edit forms
4. **Payment Tracking**: Transaction history, outstanding balances
5. **Settings**: Club profile, court configuration, user preferences

**Design Philosophy**: Clean, efficient, and purpose-built for daily club operations with zero unnecessary decoration.