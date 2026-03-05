## Packages
framer-motion | Smooth transitions between payment steps and micro-interactions
lucide-react | Essential icons for banking, cards, and UI elements
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to merge Tailwind classes without style conflicts
react-hook-form | Form state management
@hookform/resolvers | Zod validation resolver for forms
date-fns | Date formatting for dashboard

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
}

API expects amount in cents. The UI should display and accept values in standard currency (ZAR) and multiply by 100 before submitting to the backend.
Mocking bank flows by transitioning straight to a "processing" and "success" screen after method selection and mock authentication.
