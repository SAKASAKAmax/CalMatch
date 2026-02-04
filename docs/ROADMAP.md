# 🗺️ CalMatch Development Roadmap

## Phase 1: UX Polish (Immediate Priority)
**Goal**: Make the app feel responsive, modern, and trustworthy.

- [x] **Dev Environment Setup**: Separate Prod/Dev DBs and Vercel environments.
- [ ] **Toast Notifications**: Replace native `alert()` with specific toast UI (using `sonner`).
    - *Status*: Implemented in `events/[id]/page.tsx`, waiting for deployment verification.
- [ ] **Loading Skeletons**: Add Skeleton UI for the calendar component to improve perceived performance.
- [ ] **Account Redirect**: Show a "Please login" message before redirecting from protected pages.

## Phase 2: Core Feature Enhancements
**Goal**: Improve the scheduling capability.

- [ ] **Google Calendar "Busy" Visualization**: Show logged-in user's existing GCal plans as grayed-out blocks to prevent double-booking.
- [ ] **Timezone Support**: Auto-convert times for users in different regions.
- [ ] **Event Finalization**:
    - Allow the owner to "Confirm" a specific slot.
    - Send email notifications (via Resend) upon confirmation.

## Phase 3: Long-term Value
**Goal**: Increase retention and ease of use.

- [ ] **Guest Onboarding**: Explicit "Enter your name" modal when a guest opens a shared link.
- [ ] **GCal Auto-sync**: Automatically create GCal events upon confirmation.
- [ ] **Dashboard/History**: "My Events" page listing past and active schedules.

## Development Workflow
1.  **Branch**: Create feature branches (e.g., `feat/loading-skeleton`) from `main`.
2.  **Develop**: Use local environment connected to `CalMatch-Dev` DB.
3.  **Preview**: Push to GitHub to create Vercel Preview.
4.  **Merge**: Merge to `main` to deploy to Production.
