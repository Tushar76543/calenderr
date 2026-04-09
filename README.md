# Interactive Wall Calendar Component

A polished, interactive calendar component built with **React** and **Vite**, inspired by the aesthetics of a physical wall calendar. It features a day-range selector, a responsive layout, dark mode, and an integrated notes system with export/import.

## 🚀 Features

- **Wall Calendar Aesthetic:** Beautifully designed with a dominant hero image and minimalist grid interface.
- **Day Range Selector:** Easily pick a start and end date. The visual states clearly distinguish between start, end, and in-between dates.
- **Today Highlight:** Today's date is always visible with an accent ring so you never lose sight of the current day.
- **Note Indicators:** Small dots appear on dates that have saved notes, giving you a quick visual overview of which days have content.
- **Integrated Notes System:** Jot down notes specific to a selected date, a selected date range, or just general memos for the entire month. Uses local storage for persistence across reloads.
- **Export / Import Notes:** Download all your notes as a JSON file, or import a previously exported file to restore them.
- **Dark Mode:** Toggle between light and dark themes. Your preference is persisted across sessions via localStorage.
- **Fully Responsive:** Gracefully collapses into a stacked format on mobile and expands to a side-by-side orientation on desktop.
- **Premium UI:** Features glassmorphism, responsive hover states, smooth typography (Inter & Outfit fonts), micro-animations, and an inviting color palette.

## 🛠️ Technology Stack

- **React 18** for functional components and state management.
- **Vite** for fast, optimized builds.
- **Vanilla CSS** for all styling, ensuring lightweight and conflict-free styles with custom variables.

## 🏃‍♂️ How to Run Locally

1. **Clone the repository.**
2. Navigate into the project directory:
   ```bash
   cd striver
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and visit `http://localhost:5173/` (or the port Vite provides).

## 🧠 Approach & Design Decisions

- **Pure CSS Constraints:** Avoiding heavy CSS frameworks enabled absolute granular control over the design to achieve the "physical calendar" aesthetic smoothly. CSS custom properties were heavily utilized to enforce a consistent theme with dark mode support.
- **State Management:** Used React `useState` and `useEffect` to manually keep track of start/end dates, theme preference, and notes. Instead of relying on big calendar libraries like `react-day-picker` or date-fns, the logic is kept robust but native (`Date` object logic), demonstrating strong frontend foundations.
- **Storage Strategy:** Handled the contextual notes via `localStorage`. The keys are dynamically generated based on what is currently selected (e.g. month-level vs single-date-level vs range-level). This ensures users can attach distinct thoughts to distinct date ranges seamlessly.
- **Dark Mode Architecture:** Theme is toggled via a CSS class on `<html>`, overriding CSS custom properties. This approach is zero-JavaScript at render time (no style recalculations), performant, and easily extensible.
- **Accessibility:** ARIA roles on the calendar grid, descriptive aria-labels on all interactive elements, and keyboard-friendly controls ensure the component is usable by everyone.
- **SEO:** Proper meta tags (description, Open Graph, theme-color) and semantic HTML5 elements are used throughout.
