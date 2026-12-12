/* AFMBP-2776 (owner, 12-09): the How Bolt works spin phone's call-outs and timing, from the Claude Design
   handoff (prototype/spec.js, the owner's approved copy; "|word|" = blue, "\n" = a line break on computers).
   Screens are the handoff's captures at 2x as WebP (assets/spin-phone/); the "clean" plates have the
   elements that animate on landing erased (spin-phone-anim.js lists them). spin-phone.js reads this. */
/* AFMBP-2776 call-out spec. Every geometry value is in app-screen points on the
   402 x 874 screen (origin = screen top-left, x right, y down).
   target  : the feature the arrow points at (screen points).
   wide    : labels left/right of the phone (>= 1000px). side + y (label centre line, screen points) + gap (px from the screen edge).
   compact : labels above/below the phone (< 1000px). side + x (label centre, screen points) + its own nearer target. Omitted = not shown (2 per screen).
   bend    : arrow curvature, signed fraction of the arrow's length (control point pushed sideways).
   text    : "|word|" marks the yellow/blue emphasis word; "\n" = line break (wide only). DRAFT words. */
export const SCREEN_W = 402, SCREEN_H = 874
export const SCREENS = [
  { id: "calls", name: "Calls", img: "assets/spin-phone/clean/calls.webp", full: "assets/spin-phone/calls.webp" },
  { id: "call-detail", name: "Call detail", img: "assets/spin-phone/clean/call-detail.webp", full: "assets/spin-phone/call-detail.webp" },
  { id: "schedule", name: "Schedule", img: "assets/spin-phone/clean/schedule.webp", full: "assets/spin-phone/schedule.webp" },
  { id: "customers", name: "Customers", img: "assets/spin-phone/clean/customers.webp", full: "assets/spin-phone/customers.webp" },
]
export const CALLOUTS = {
  calls: [
    { id: "calls-urgent", text: "Detects |emergencies|", feature: "the Urgent chip", target: [125, 227],
      wide: { side: "left", y: 150, gap: 44, bend: 0.22 }, compact: { side: "top", x: 105, bend: -0.1, target: [125, 227] } },
    { id: "calls-leads", text: "Qualifies |leads|", feature: "the Leads chip", target: [329, 245],
      wide: { side: "right", y: 150, gap: 44, bend: -0.22 } },
    { id: "calls-list", text: "Marks important calls", feature: "the call list", target: [346, 392],
      wide: { side: "right", y: 480, gap: 44, bend: 0.2 }, compact: { side: "bottom", x: 340, bend: 0.12, target: [346, 566] } },
  ],
  "call-detail": [
    { id: "detail-summary", text: "Quick summaries", feature: "Summary", target: [358, 322],
      wide: { side: "right", y: 300, gap: 44, bend: -0.2 }, compact: { side: "top", x: 250, bend: -0.1, target: [200, 296] } },
    { id: "detail-reply", text: "|One-tap replies|", feature: "the On my way quick reply", target: [30, 505],
      wide: { side: "left", y: 520, gap: 44, bend: 0.2 } },
    { id: "detail-transcript", text: "Call transcripts", feature: "Transcript", target: [340, 689],
      wide: { side: "right", y: 690, gap: 44, bend: 0.2 }, compact: { side: "bottom", x: 300, bend: 0.12, target: [340, 689] } },
  ],
  schedule: [
    { id: "sched-jobs", text: "Auto scheduling", feature: "the job blocks", target: [90, 345],
      wide: { side: "left", y: 330, gap: 44, bend: -0.2 }, compact: { side: "top", x: 130, bend: 0.1, target: [200, 296] } },
    { id: "sched-detail", text: "Optimized\n|bookings & routing|", feature: "one job block", target: [372, 425],
      wide: { side: "right", y: 430, gap: 44, bend: 0.2 }, compact: { side: "bottom", x: 270, bend: 0.12, target: [260, 688] } },
  ],
  customers: [ // AFMBP-2834 (owner, 12-11): "Customer records" (was "Automatic customer records"), "Sorted customer list" (was "Automatic customer sorting")
    { id: "cust-list", text: "Customer |records|", feature: "the customer list", target: [40, 400],
      wide: { side: "left", y: 400, gap: 44, bend: 0.2 }, compact: { side: "top", x: 130, bend: 0.1, target: [110, 330] } },
    { id: "cust-badges", text: "|Sorted| customer list", feature: "the Lead / Active badges", target: [334, 495],
      wide: { side: "right", y: 520, gap: 44, bend: -0.2 }, compact: { side: "bottom", x: 390, bend: 0.08, target: [338, 495] } },
  ],
}
// Timing sheet (seconds inside one 5.8 s screen cycle)
export const T = { cycle: 5.8, spin: [0, 0.5], chalk: [1.15, 4.3], hold: [4.3, 5.4], wipe: [5.4, 5.8],
  arrow: 0.3, cps: 0.032, gap: 0.08 } // cps = seconds per letter of handwriting (another 30% slower)
