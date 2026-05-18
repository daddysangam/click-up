// ╔══════════════════════════════════════════════════════════════╗
// ║  SITE CONFIGURATION                                           ║
// ║  Edit this file to update:                                    ║
// ║  • Booking link        → bookingUrl                           ║
// ║  • Popup copy          → ctaSkip / exitIntent                 ║
// ║  • Revenue counter     → revenue.*                            ║
// ║  • Brand name / email  → brandName / email                    ║
// ╚══════════════════════════════════════════════════════════════╝

const SITE_CONFIG = {

  // ── Where "Book a call" buttons send visitors ─────────────────
  // Replace with your Calendly, Cal.com, or booking page URL.
  bookingUrl: 'https://calendly.com/your-link',

  // ── Brand ─────────────────────────────────────────────────────
  brandName: 'InboxAgency',
  email: 'hello@inboxagency.com',

  // ── Revenue counter settings ──────────────────────────────────
  // Controls the sticky "Potential email revenue unlocked" badge.
  revenue: {
    revenuePerSecond: 28,       // $ added per second spent on page
    revenuePerScrollPct: 1150,  // $ added per 1% of page scrolled
    maxRevenue: 380000,         // upper cap so it stays believable
    dropAmount: 8200,           // $ that drops when a CTA is skipped
    dropDuration: 3800,         // ms the drop persists before recovering
    counterLabel: 'Potential email revenue unlocked',
    counterDisclaimer: 'Illustrative sample metric.',
  },

  // ── CTA skip popup ────────────────────────────────────────────
  // Appears (with cooldown) when a "Book a call" button is
  // scrolled past without being clicked.
  ctaSkip: {
    headline: 'Missed another chance to increase your email revenue.',
    body: 'Every week without optimized email is revenue left on the table.',
    ctaLabel: 'Book a call',
    cooldownSeconds: 45,
  },

  // ── Exit-intent popup ─────────────────────────────────────────
  // Appears once per session when the user tries to leave.
  exitIntent: {
    headline: "Are you sure you don't want to increase your email revenue?",
    body: "Your visitors are leaving, carts are being abandoned, and buyers are waiting for the right message. Let's fix the emails that should already be working for you.",
    ctaLabel: 'Book a call',
    dismissLabel: "I'll keep losing revenue",
  },
};
