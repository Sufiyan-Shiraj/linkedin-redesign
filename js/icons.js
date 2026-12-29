/* Authentic 2026 LinkedIn UI SVG icons, reaction glyphs, brand marks, and org emblems */
(function () {
  "use strict";

  const ICONS = {
    linkedinLogo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34" width="34" height="34" focusable="false" aria-hidden="true"><path fill="#0a66c2" d="M34 2.5v29a2.5 2.5 0 0 1-2.5 2.5h-29A2.5 2.5 0 0 1 0 31.5v-29A2.5 2.5 0 0 1 2.5 0h29A2.5 2.5 0 0 1 34 2.5M10 13H5v16h5zm.45-5.5a2.88 2.88 0 0 0-2.86-2.9H7.5a2.9 2.9 0 0 0 0 5.8 2.88 2.88 0 0 0 2.95-2.81zM29 19.28c0-4.81-3.06-6.68-6.1-6.68a5.7 5.7 0 0 0-5.06 2.58h-.14V13H13v16h5v-8.51a3.32 3.32 0 0 1 3-3.58h.19c1.59 0 2.77 1 2.77 3.52V29h5z"/></svg>`,

    linkedinWordmark: `<span style="display:inline-flex;align-items:center;gap:1px;font-weight:800;font-size:13px;letter-spacing:-0.02em;color:#0a66c2;line-height:1;" aria-label="LinkedIn"><span>Linked</span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14" style="margin-left:2px;flex:0 0 14px;" focusable="false" aria-hidden="true"><rect width="16" height="16" rx="2" fill="#0a66c2"/><path fill="#fff" d="M4.8 6.2H2.9v6.9h1.9zM3.85 3.1a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM13.2 8.9c0-2-1.1-2.9-2.55-2.9a2.2 2.2 0 0 0-2 1.1h-.05v-.9H6.8v6.9h1.9V9.6c0-.9.4-1.5 1.25-1.5.75 0 1.35.45 1.35 1.5v3.5h1.9z"/></svg></span>`,

    linkedinInMini: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14" focusable="false" aria-hidden="true"><rect width="16" height="16" rx="2" fill="#0a66c2"/><path fill="#fff" d="M4.8 6.2H2.9v6.9h1.9zM3.85 3.1a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM13.2 8.9c0-2-1.1-2.9-2.55-2.9a2.2 2.2 0 0 0-2 1.1h-.05v-.9H6.8v6.9h1.9V9.6c0-.9.4-1.5 1.25-1.5.75 0 1.35.45 1.35 1.5v3.5h1.9z"/></svg>`,

    linkedinInGold: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14" focusable="false" aria-hidden="true"><rect width="16" height="16" rx="2" fill="#c37d16"/><path fill="#fff" d="M4.8 6.2H2.9v6.9h1.9zM3.85 3.1a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM13.2 8.9c0-2-1.1-2.9-2.55-2.9a2.2 2.2 0 0 0-2 1.1h-.05v-.9H6.8v6.9h1.9V9.6c0-.9.4-1.5 1.25-1.5.75 0 1.35.45 1.35 1.5v3.5h1.9z"/></svg>`,

    search: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6.75 1.25a5.5 5.5 0 0 1 4.382 8.821l3.398 3.399-1.06 1.06-3.399-3.398A5.5 5.5 0 1 1 6.75 1.25m0 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8"/></svg>`,

    homeOutline: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M21 9.136v7.514c0 .618 0 1.126-.033 1.539-.035.421-.109.81-.294 1.173a3 3 0 0 1-1.31 1.31c-.365.186-.753.26-1.174.295-.413.034-.921.033-1.539.033H7.35c-.618 0-1.126 0-1.538-.033-.422-.035-.81-.109-1.174-.294a3 3 0 0 1-1.31-1.31c-.186-.365-.26-.753-.295-1.174C3 17.776 3 17.268 3 16.65V9.136l.286-.225L12 2.045l8.714 6.866zm-16.5.729v6.785c0 .642 0 1.079.028 1.416.027.329.075.497.135.615.144.282.374.512.656.656.118.06.286.108.615.135.337.027.774.028 1.416.028H9.5v-6h5v6h2.15c.642 0 1.079 0 1.416-.028.329-.027.497-.075.615-.135.282-.144.512-.374.656-.656.06-.118.108-.286.135-.615.027-.337.028-.774.028-1.416V9.865L12 3.955zM11 19.5h2v-4.5h-2z"/></svg>`,

    homeFilled: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="m20.714 8.911.286.225v7.514c0 .618 0 1.126-.033 1.539-.035.421-.109.81-.294 1.173a3 3 0 0 1-1.31 1.31c-.365.186-.753.26-1.174.295-.413.034-.921.033-1.539.033H14.5v-6.5h-5V21H7.35c-.618 0-1.126 0-1.538-.033-.422-.035-.81-.109-1.174-.294a3 3 0 0 1-1.31-1.31c-.186-.365-.26-.753-.295-1.174C3 17.776 3 17.268 3 16.65V9.136l.286-.225L12 2.045z"/></svg>`,

    networkOutline: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8.25 2.5a4.5 4.5 0 0 1 2.69 8.107 6.27 6.27 0 0 1 3.093 3.273 4.5 4.5 0 0 1 1.163-.996 3.5 3.5 0 1 1 4.606 0A4.5 4.5 0 0 1 22 16.75V21H2v-4.75a6.25 6.25 0 0 1 3.559-5.643A4.5 4.5 0 0 1 8.25 2.5m0 9a4.75 4.75 0 0 0-4.75 4.75v3.25H13v-3.25a4.75 4.75 0 0 0-4.75-4.75m9.25 2.25a3 3 0 0 0-3 3v2.75h6v-2.75a3 3 0 0 0-3-3m0-5.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M8.25 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6"/></svg>`,

    networkFilled: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8.25 2.5a4.5 4.5 0 0 1 2.69 8.107A6.25 6.25 0 0 1 14.5 16.25V21H2v-4.75a6.25 6.25 0 0 1 3.559-5.643A4.5 4.5 0 0 1 8.25 2.5m9.25 4a3.5 3.5 0 0 1 2.302 6.134A4.5 4.5 0 0 1 22 16.5V21h-6v-4.75c0-1.56-.477-3.008-1.294-4.205A3.5 3.5 0 0 1 17.5 6.5"/></svg>`,

    jobsOutline: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M13.75 2a3 3 0 0 1 3 3v.5h5.255v11.15c0 .618 0 1.126-.033 1.539-.035.421-.109.81-.294 1.173a3 3 0 0 1-1.31 1.31c-.365.186-.752.26-1.174.295-.412.034-.921.033-1.539.033H6.35c-.618 0-1.126 0-1.538-.033-.422-.035-.81-.109-1.174-.294a3 3 0 0 1-1.31-1.31c-.186-.365-.26-.753-.295-1.174C2 17.776 2 17.268 2 16.65V5.5h5.25V5a3 3 0 0 1 3-3zm6.755 10.595q-.34.197-.729.303c-.405.108-.877.102-1.526.102H5.75c-.65 0-1.12.006-1.526-.102a3 3 0 0 1-.724-.3v4.052c0 .642 0 1.079.028 1.416.027.329.075.497.135.615.144.282.374.512.656.656.118.06.286.108.615.135.337.027.774.028 1.416.028h11.305c.642 0 1.079 0 1.416-.028.329-.027.497-.075.614-.135.283-.144.513-.374.657-.656.06-.118.108-.286.135-.615.027-.337.028-.774.028-1.416zM3.5 9.25c0 .746.006.972.05 1.139a1.5 1.5 0 0 0 1.061 1.06c.167.045.393.051 1.139.051h12.5c.746 0 .972-.006 1.139-.05a1.5 1.5 0 0 0 1.06-1.061c.045-.167.051-.393.051-1.139h.005V7H3.5zm6.75-5.75A1.5 1.5 0 0 0 8.75 5v.5h6.5V5a1.5 1.5 0 0 0-1.5-1.5z"/></svg>`,

    jobsFilled: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M13.75 2a3 3 0 0 1 3 3v.5h5.25v5.15a2.5 2.5 0 0 1-2.5 2.5H4.5A2.5 2.5 0 0 1 2 10.65V5.5h5.25V5a3 3 0 0 1 3-3zm-3.5 1.5A1.5 1.5 0 0 0 8.75 5v.5h6.5V5a1.5 1.5 0 0 0-1.5-1.5zM2 12.92V17a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4v-4.08a4 4 0 0 1-2.5.88h-15a4 4 0 0 1-2.5-.88"/></svg>`,

    messagingOutline: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 8.75a1 1 0 1 1 0 2 1 1 0 0 1 0-2m4 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2m4 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/><path d="M13.864 2a8.136 8.136 0 0 1 3.568 15.447L10.25 20.95V17.5h-.5a7.75 7.75 0 0 1 0-15.5zM9.75 3.5a6.25 6.25 0 1 0 0 12.5h2v2.549l5.023-2.45A6.635 6.635 0 0 0 13.864 3.5z"/></svg>`,

    messagingFilled: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M13.864 2a8.136 8.136 0 0 1 3.568 15.447L10.25 20.95V17.5h-.5a7.75 7.75 0 0 1 0-15.5zM8 8.75a1 1 0 1 0 0 2 1 1 0 0 0 0-2m4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2m4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2"/></svg>`,

    notificationsOutline: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a6.75 6.75 0 0 1 6.75 6.75v2.365a4.4 4.4 0 0 0 1.29 3.114l.96.96V18h-5.259a3.75 3.75 0 0 1-7.482 0H3v-2.31l.96-.961a4.4 4.4 0 0 0 1.29-3.114V9.25A6.75 6.75 0 0 1 12 2.5M9.765 18a2.25 2.25 0 0 0 4.47 0zM12 4a5.25 5.25 0 0 0-5.25 5.25v2.365a5.9 5.9 0 0 1-1.729 4.174l-.521.522v.189h15v-.19l-.521-.52a5.9 5.9 0 0 1-1.729-4.175V9.25C17.25 6.35 14.9 4 12 4"/></svg>`,

    notificationsFilled: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a6.75 6.75 0 0 1 6.75 6.75v2.365a4.4 4.4 0 0 0 1.29 3.114l.96.96V18H3v-2.31l.96-.961a4.4 4.4 0 0 0 1.29-3.114V9.25A6.75 6.75 0 0 1 12 2.5M8.259 19h7.482a3.75 3.75 0 0 1-7.482 0"/></svg>`,

    gridBusiness: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M3 4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zm7 2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1zm8-3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1zM3 13a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1zm7 0a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1zm7 0a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1zM3 20a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1zm7 0a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1zm7 0a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1z"/></svg>`,

    premiumSquare: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="#E7A33E" d="M20.01 20.01c.63-.63.99-1.48.99-2.38V6.38C21 4.51 19.49 3 17.62 3H6.38c-.9 0-1.75.36-2.38.99l16.02 16.02z"/><path fill="#C37D16" d="M3.99 3.99C3.36 4.62 3 5.48 3 6.38v11.25c0 1.87 1.51 3.38 3.38 3.38h11.25c.9 0 1.75-.36 2.38-.99z"/></svg>`,

    premiumSquareSm: `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="#E7A33E" d="M20.01 20.01c.63-.63.99-1.48.99-2.38V6.38C21 4.51 19.49 3 17.62 3H6.38c-.9 0-1.75.36-2.38.99l16.02 16.02z"/><path fill="#C37D16" d="M3.99 3.99C3.36 4.62 3 5.48 3 6.38v11.25c0 1.87 1.51 3.38 3.38 3.38h11.25c.9 0 1.75-.36 2.38-.99z"/></svg>`,

    caretDown: `<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 11 3.5 6.5h9z"/></svg>`,
    eyeOpen: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/></svg>`,
    puzzleIconZip: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#f16529"/><path d="M10 12h18a4 4 0 0 1 0 8H12a4 4 0 0 0 0 8h18" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="10" cy="12" r="2.2" fill="#f16529"/><circle cx="30" cy="28" r="2.2" fill="#f16529"/></svg>`,
    puzzleIconSumbreak: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#f4f6fb" stroke="#d9dce3"/><circle cx="13" cy="13" r="6" fill="#d9a7f3"/><circle cx="27" cy="13" r="6" fill="#89d4e4"/><circle cx="13" cy="27" r="6" fill="#89d4e4"/><circle cx="27" cy="27" r="6" fill="#7be0a0"/><path d="M13 13v14M27 13v14" stroke="#64748b" stroke-width="1.2" opacity=".45"/></svg>`,
    puzzleIconQueens: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#fff" stroke="#d9dce3"/><rect x="6" y="6" width="9" height="9" fill="#f7c948"/><rect x="15.5" y="6" width="9" height="9" fill="#e5e7eb"/><rect x="25" y="6" width="9" height="9" fill="#93c5fd"/><rect x="6" y="15.5" width="9" height="9" fill="#e5e7eb"/><rect x="15.5" y="15.5" width="9" height="9" fill="#f7c948"/><rect x="25" y="15.5" width="9" height="9" fill="#a7f3d0"/><rect x="6" y="25" width="9" height="9" fill="#fca5a5"/><rect x="15.5" y="25" width="9" height="9" fill="#a7f3d0"/><rect x="25" y="25" width="9" height="9" fill="#f7c948"/></svg>`,
    puzzleFillLegend: `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="6" fill="#fff" stroke="#5f9b41" stroke-width="2"/><path d="M8 24V10a2 2 0 0 1 4 0v12a2 2 0 0 0 4 0V10a2 2 0 0 1 4 0v12a2 2 0 0 0 4 0V8" fill="none" stroke="#5f9b41" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    cursorPointer: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 3a1.5 1.5 0 0 1 3 0v7.5l1.1-.4a1.5 1.5 0 0 1 2 .9l.4.9.9-.2a1.5 1.5 0 0 1 1.8 1l.7 2.2c.6 2 .1 4.2-1.4 5.6L16 21.8H9.2L5 16.5a1.5 1.5 0 0 1 2.2-2L9 16z" fill="#fff" stroke="#191919" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    chevronUpDown: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 4-4 4 4"/></svg>`,
    chevronDown: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>`,
    chevronUp: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 4-4 4 4"/></svg>`,
    chevronRight: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>`,
    chevronLeft: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 4-4 4 4 4"/></svg>`,
    arrowRight: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`,

    verified: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M8 1.5 2.5 3.6v4.1c0 3.3 2.3 5.8 5.5 6.8 3.2-1 5.5-3.5 5.5-6.8V3.6L8 1.5Z" stroke="#666666" stroke-width="1.3" stroke-linejoin="round"/><path d="m5.5 8 1.7 1.7 3.4-3.4" stroke="#666666" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

    video: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="m15.5 12-6 4V8z"/><path d="M17.15 3.5c.618 0 1.126 0 1.539.033.421.035.81.109 1.173.294a3 3 0 0 1 1.31 1.31c.186.365.26.753.295 1.175.034.412.033.92.033 1.538v8.3c0 .618 0 1.126-.033 1.539-.035.421-.109.81-.294 1.173a3 3 0 0 1-1.31 1.31c-.365.186-.753.26-1.174.295-.413.034-.921.033-1.539.033H6.85c-.618 0-1.126 0-1.538-.033-.422-.035-.81-.109-1.174-.294a3 3 0 0 1-1.31-1.31c-.186-.365-.26-.753-.295-1.174-.033-.413-.033-.921-.033-1.539v-8.3c0-.618 0-1.126.033-1.538.035-.422.109-.81.294-1.174a3 3 0 0 1 1.31-1.31c.365-.186.753-.26 1.175-.295.412-.033.92-.033 1.538-.033zM6.85 5c-.642 0-1.079 0-1.416.028-.329.027-.497.075-.615.135a1.5 1.5 0 0 0-.656.656c-.06.118-.108.286-.135.615C4.001 6.77 4 7.208 4 7.85v8.3c0 .642 0 1.079.028 1.416.027.329.075.497.135.615.144.282.374.512.656.656.118.06.286.108.615.135.337.027.774.028 1.416.028h10.3c.642 0 1.079 0 1.416-.028.329-.027.497-.075.615-.135.282-.144.512-.374.656-.656.06-.118.108-.286.135-.615.027-.337.028-.774.028-1.416v-8.3c0-.642 0-1.079-.028-1.416-.027-.329-.075-.497-.135-.615a1.5 1.5 0 0 0-.656-.656c-.118-.06-.286-.108-.615-.135C18.23 5.001 17.792 5 17.15 5z"/></svg>`,

    photo: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M9.75 6.75a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5m0 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5"/><path d="M18.496 4.004q.383.005.693.03c.421.034.81.108 1.173.293a3 3 0 0 1 1.31 1.31c.186.365.26.753.295 1.175.034.412.033.92.033 1.538v7.3c0 .618 0 1.126-.033 1.539-.035.421-.109.81-.294 1.173a3 3 0 0 1-1.31 1.31c-.365.186-.753.26-1.174.295-.413.034-.921.033-1.539.033H6.35c-.618 0-1.126 0-1.538-.033-.422-.035-.81-.109-1.174-.294a3 3 0 0 1-1.31-1.31c-.186-.365-.26-.753-.295-1.174C2 16.776 2 16.268 2 15.65v-7.3c0-.618 0-1.126.033-1.538.035-.422.109-.81.294-1.174a3 3 0 0 1 1.31-1.31c.365-.186.753-.26 1.175-.295C5.224 4 5.732 4 6.35 4h11.3zm-8.055 13.103-.472.343-2.957-2.464-3.257 2.849c.142.212.336.385.564.502.118.06.286.108.615.135.337.027.774.028 1.416.028h11.3c.642 0 1.079 0 1.416-.028.329-.027.497-.075.615-.135a1.5 1.5 0 0 0 .551-.485l-5.208-4.078zM6.35 5.5c-.642 0-1.079 0-1.416.028-.329.027-.497.075-.615.135a1.5 1.5 0 0 0-.656.656c-.06.118-.108.286-.135.615-.027.337-.028.774-.028 1.416v7.3l.002.414 3.004-2.629.482-.42.492.409 2.551 2.125 4.57-3.32.458-.333.446.348 4.992 3.91q.002-.229.003-.504v-7.3c0-.642 0-1.079-.028-1.416-.027-.329-.075-.497-.135-.615a1.5 1.5 0 0 0-.656-.656c-.118-.06-.286-.108-.615-.135a9 9 0 0 0-.593-.024L17.65 5.5z"/></svg>`,

    article: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M21 20H3v-1.5h18z"/><path d="M8.65 7c.618 0 1.126 0 1.538.033.422.035.81.109 1.174.294a3 3 0 0 1 1.31 1.31c.186.365.26.753.295 1.175.034.412.033.92.033 1.538v1.3c0 .618 0 1.126-.033 1.538-.035.422-.109.81-.294 1.174a3 3 0 0 1-1.31 1.31c-.365.186-.753.26-1.175.295C9.776 17 9.268 17 8.65 17h-1.3c-.618 0-1.126 0-1.538-.033-.422-.035-.81-.109-1.174-.294a3 3 0 0 1-1.31-1.31c-.186-.365-.26-.753-.295-1.175C3 13.776 3 13.268 3 12.65v-1.3c0-.618 0-1.126.033-1.538.035-.422.109-.81.294-1.174a3 3 0 0 1 1.31-1.31c.365-.186.753-.26 1.175-.295C6.224 7 6.732 7 7.35 7zm-1.3 1.5c-.642 0-1.079 0-1.416.028-.329.027-.497.075-.615.135a1.5 1.5 0 0 0-.656.656c-.06.118-.108.286-.135.615-.027.337-.028.774-.028 1.416v1.3c0 .642 0 1.079.028 1.416.027.329.075.497.135.615.144.282.374.512.656.656.118.06.286.108.615.135.337.027.774.028 1.416.028h1.3c.642 0 1.079 0 1.416-.028.329-.027.497-.075.615-.135.282-.144.512-.374.656-.656.06-.118.108-.286.135-.615.027-.337.028-.774.028-1.416v-1.3c0-.642 0-1.079-.028-1.416-.027-.329-.075-.497-.135-.615a1.5 1.5 0 0 0-.656-.656c-.118-.06-.286-.108-.615-.135C9.73 8.501 9.292 8.5 8.65 8.5z"/><path d="M21 15h-6v-1.5h6zm0-4.5h-6V9h6zm0-5H3V4h18z"/></svg>`,

    like: `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8.914 1a2.47 2.47 0 0 1 2.361 1.747c.57 1.86 1.063 3.075 1.897 3.979.818.886 2.044 1.552 4.258 2.1l.57.14v8.696h-1.677c-.942 0-1.53.27-2.188.593-.676.33-1.468.745-2.648.745H5.433a2.09 2.09 0 0 1-2.088-2.088v-.746a2.08 2.08 0 0 1-.893-1.707v-1.225a2.97 2.97 0 0 1-.891-2.12 2.98 2.98 0 0 1 2.979-2.98h2.357a21 21 0 0 1-.155-.89C6.577 6.15 6.44 4.656 6.56 3.098 6.657 1.833 7.753 1 8.914 1M3.061 11.114c0 .481.23.91.592 1.182l.3.225v1.938c0 .253.16.47.392.553l.5.176v1.724c0 .325.263.588.588.588h6.054c.792 0 1.298-.255 1.988-.593.707-.346 1.55-.745 2.848-.745h.177v-6.03c-2.034-.563-3.42-1.296-4.43-2.39-1.086-1.176-1.657-2.69-2.23-4.554a.97.97 0 0 0-.926-.688c-.486 0-.829.334-.858.713-.11 1.408.015 2.78.17 3.808a19 19 0 0 0 .302 1.56l.022.083.006.024.257.947H4.54a1.48 1.48 0 0 0-1.48 1.48z"/></svg>`,

    likeFilled: `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8.914 1a2.47 2.47 0 0 1 2.361 1.747c.57 1.86 1.063 3.075 1.897 3.979.818.886 2.044 1.552 4.258 2.1l.57.14v8.696h-1.677c-.942 0-1.53.27-2.188.593-.676.33-1.468.745-2.648.745H5.433a2.09 2.09 0 0 1-2.088-2.088v-.746a2.08 2.08 0 0 1-.893-1.707v-1.225a2.97 2.97 0 0 1-.891-2.12 2.98 2.98 0 0 1 2.979-2.98h2.357a21 21 0 0 1-.155-.89C6.577 6.15 6.44 4.656 6.56 3.098 6.657 1.833 7.753 1 8.914 1"/></svg>`,

    comment: `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M1 9a7 7 0 0 1 7-7h3.7a7.3 7.3 0 0 1 3.047 13.935L8.25 18.92V16H8a7 7 0 0 1-7-7m1.5 0A5.5 5.5 0 0 0 8 14.5h1.75v2.08l4.371-2.009A5.8 5.8 0 0 0 11.7 3.5H8A5.5 5.5 0 0 0 2.5 9"/></svg>`,

    repost: `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17.5 12.55c0 .547.001 1.004-.03 1.375-.03.38-.098.736-.27 1.073a2.75 2.75 0 0 1-1.202 1.202c-.337.172-.693.24-1.073.27-.371.031-.828.03-1.375.03H7.815l1.632 1.63-1.06 1.061-3.448-3.444L8.387 12.3l1.06 1.06L7.81 15h5.74c.573 0 .958 0 1.254-.024.287-.024.424-.067.514-.113.236-.12.426-.31.546-.546.046-.09.09-.227.113-.514.024-.296.024-.68.024-1.253V7.917h1.5zm-2.523-8.296L11.53 7.7l-1.06-1.06L12.11 5H6.45c-.572 0-.957 0-1.253.024-.287.024-.424.067-.514.113a1.25 1.25 0 0 0-.546.546c-.046.09-.09.227-.113.514C4 6.493 4 6.877 4 7.45v4.633H2.5V7.45c0-.547-.001-1.004.03-1.375.03-.38.098-.736.27-1.073A2.75 2.75 0 0 1 4.002 3.8c.337-.172.693-.24 1.073-.27.371-.031.828-.03 1.375-.03h5.65l-1.63-1.63L11.53.81z"/></svg>`,

    send: `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="m12.164 19.384-4.217-7.831-7.83-4.216 18.07-6.023zM3.884 7.662l4.48 2.413L9.971 8.47l1.06 1.06-1.606 1.606 2.413 4.48 3.977-11.93-11.93 3.976z"/></svg>`,

    sendSm: `<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12.164 19.384-4.217-7.831-7.83-4.216 18.07-6.023zM3.884 7.662l4.48 2.413L9.971 8.47l1.06 1.06-1.606 1.606 2.413 4.48 3.977-11.93-11.93 3.976z"/></svg>`,

    close: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13.53 3.53 9.06 8l4.47 4.47-1.061 1.06-4.47-4.47-4.47 4.47-1.06-1.06L6.939 8l-4.47-4.47 1.06-1.06L8 6.94l4.47-4.47z"/></svg>`,

    ellipsis: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M11.401 8a1.4 1.4 0 1 1 2.8 0 1.4 1.4 0 0 1-2.8 0M6.6 8a1.4 1.4 0 1 1 2.802 0A1.4 1.4 0 0 1 6.6 8M1.8 8a1.4 1.4 0 1 1 2.802 0 1.4 1.4 0 0 1-2.801 0z"/></svg>`,

    plus: `<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8.75 7.25h5.5v1.5h-5.5v5.5h-1.5v-5.5h-5.5v-1.5h5.5v-5.5h1.5z"/></svg>`,

    check: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 5"/></svg>`,

    bookmark: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M11.226 1.002q.221.003.406.018c.255.02.52.067.776.198a2 2 0 0 1 .874.874c.131.257.178.521.198.776.02.246.02.545.02.882v11.492L8 12.347l-5.5 2.895V3.75c0-.337 0-.636.02-.882.02-.255.067-.52.198-.776a2 2 0 0 1 .874-.874c.257-.131.521-.178.776-.198C4.614 1 4.912 1 5.25 1h5.5z"/></svg>`,

    bookmarkOutline: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M3.25 2.25h9.5v12.25L8 11.75l-4.75 2.75z"/></svg>`,

    groups: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5.5 3a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5m5.5.75a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5M1.5 12.25A3.25 3.25 0 0 1 4.75 9h1.5a3.25 3.25 0 0 1 3.25 3.25V13h-8zm9.5-2.75a2.75 2.75 0 0 1 3.5 2.65V13H10.5v-.75a4.2 4.2 0 0 0-.62-2.2z"/></svg>`,

    newsletters: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M5 6h6M5 9h6M5 11.5h3.5"/></svg>`,

    events: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M2 6.5h12M5.5 1.75v2.5M10.5 1.75v2.5"/></svg>`,

    globe: `<svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1M2.3 8a5.7 5.7 0 0 1 .4-2.1L5.8 9v1a1.5 1.5 0 0 0 1.5 1.5v1.9A5.7 5.7 0 0 1 2.3 8m9.7 3.6a1.5 1.5 0 0 0-1.3-.8H9.5v-2a.8.8 0 0 0-.8-.8H5.4V6.4h1.3a.8.8 0 0 0 .8-.8V4.4h1.3A1.5 1.5 0 0 0 10.3 3v-.2A5.7 5.7 0 0 1 12 11.6"/></svg>`,

    info: `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm-3.25 4.75h-1.5v4.5h1.5zm0-2.5h-1.5v1.5h1.5z"/></svg>`,

    compose: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 9v3.5a1.5 1.5 0 0 1-1.5 1.5H3.5A1.5 1.5 0 0 1 2 12.5V5a1.5 1.5 0 0 1 1.5-1.5H7"/><path d="M11.6 2.1a1.4 1.4 0 0 1 2 2L7.7 10l-2.5.6.6-2.5z"/></svg>`,

    link: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M6.8 9.2a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2L7.6 4.2"/><path d="M9.2 6.8a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l1.2-1.2"/></svg>`,

    code: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 4.5-3.5 3.5 3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3l-2 10"/></svg>`,

    eyeOff: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M6.7 6.8a2 2 0 0 0 2.5 2.5M4.5 4.7C2.9 5.7 1.8 7 1.5 8c1 2.6 3.5 4.5 6.5 4.5 1.1 0 2.1-.25 3-.7M7.1 3.6c.3-.05.6-.1.9-.1 3 0 5.5 1.9 6.5 4.5-.3.8-.8 1.5-1.4 2.1"/></svg>`,

    thumbDown: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 3v6l-2.6 4.5a1 1 0 0 1-1.8-.6l.3-2.9H3.2a1.2 1.2 0 0 1-1.2-1.4l.7-4.4A1.5 1.5 0 0 1 4.2 3zM10.5 3h3v6h-3"/></svg>`,

    flag: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M3 14V2.5h8.5L10 6l1.5 3.5H3"/></svg>`,

    edit: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 2.1a1.5 1.5 0 0 1 2.1 2.1L5.2 12.7l-2.9.7.7-2.9z"/></svg>`,

    trash: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5h11M6 4.5V2.8h4v1.7M4.5 4.5l.6 9h5.8l.6-9"/></svg>`,

    alertOctagon: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M5.4 2h5.2L14 5.4v5.2L10.6 14H5.4L2 10.6V5.4zM8 5v3.5M8 10.8v.2"/></svg>`,

    userPlus: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.2" cy="5.2" r="2.5"/><path d="M1.8 13a4.4 4.4 0 0 1 8.8 0M12.5 5v5M10 7.5h5"/></svg>`,

    clock: `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/></svg>`,

    smile: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><path d="M8.5 14.5a4.2 4.2 0 0 0 7 0"/></svg>`,

    celebrateBadge: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.1 2.2 3-.3.8 2.9 2.6 1.6-1 2.8 1 2.8-2.6 1.6-.8 2.9-3-.3L12 21.5l-2.1-2.2-3 .3-.8-2.9-2.6-1.6 1-2.8-1-2.8 2.6-1.6.8-2.9 3 .3z"/><path d="M9 12h6M9 9.5h6M9 14.5h4" stroke-linecap="round"/></svg>`,

    eye: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/></svg>`,

    star: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="m8 2 1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.45 4.29 13.4 5 9.27 2 6.35l4.15-.6z"/></svg>`,

    starFilled: `<svg viewBox="0 0 16 16" width="18" height="18" fill="#c37d16" stroke="#c37d16" stroke-width="1" stroke-linejoin="round" aria-hidden="true"><path d="m8 2 1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.45 4.29 13.4 5 9.27 2 6.35l4.15-.6z"/></svg>`,

    paperclip: `<svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.8 8.8-5.9 5.9a3.2 3.2 0 1 1-4.5-4.5l6.4-6.4a2.1 2.1 0 1 1 3 3l-6.4 6.4a1 1 0 1 1-1.5-1.5l5.4-5.4"/></svg>`,

    bell: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M8 2a4.5 4.5 0 0 1 4.5 4.5v2l1.2 2.2H2.3L3.5 8.5v-2A4.5 4.5 0 0 1 8 2zM6.4 12.7a1.6 1.6 0 0 0 3.2 0"/></svg>`,

    play: `<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="m8 5.5 11 6.5-11 6.5z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>`,

    list: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.1M2.5 8h.1M2.5 12h.1"/></svg>`,
    shield: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.5 2.5 3.6v4.1c0 3.3 2.3 5.8 5.5 6.8 3.2-1 5.5-3.5 5.5-6.8V3.6z"/><path d="m5.5 8 1.7 1.7 3.4-3.4" stroke-linecap="round"/></svg>`,
    building: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2" width="11" height="12" rx="1"/><path d="M5.5 5h1.5M9 5h1.5M5.5 8h1.5M9 8h1.5M6.7 14v-3h2.6v3"/></svg>`,
    helpCircle: `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M7.8 7.5a2.3 2.3 0 0 1 4.4.8c0 1.4-2.2 1.8-2.2 3.2M10 14.2v.1" stroke-linecap="round"/></svg>`,
    settingsGear: `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="2.7"/><path d="M10 2.5l1.2 1.9 2.2-.3.6 2.1 2.1.9-.6 2.1L16.5 11l-1.5 1.6.1 2.2-2.2.4-1.2 1.8-2-1-2 1-1.2-1.8-2.2-.4.1-2.2L3.5 11l1-1.8-.6-2.1 2.1-.9.6-2.1 2.2.3z"/></svg>`,
    userSingle: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><circle cx="8" cy="5.2" r="2.7"/><path d="M2.5 13.5a5.5 5.5 0 0 1 11 0" stroke-linecap="round"/></svg>`,
    mail: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.4"/><path d="m2.5 4.2 5.5 4.3 5.5-4.3" stroke-linecap="round"/></svg>`,
    phone: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><path d="M3.2 2.5h2.5l1 3-1.6 1.2a9 9 0 0 0 4.2 4.2l1.2-1.6 3 1v2.5a1 1 0 0 1-1.1 1C6.8 13.2 2.8 9.2 2.2 3.6a1 1 0 0 1 1-1.1z"/></svg>`,
    collab: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><circle cx="5.8" cy="8" r="3.6"/><circle cx="10.2" cy="8" r="3.6"/></svg>`,
    refresh: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9L13.5 5.5M13.5 2.5v3h-3"/></svg>`
  };

  const REACTIONS = {
    like: {
      id: "like",
      label: "Like",
      color: "#0a66c2",
      bg: "#378fe9",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#378fe9"/><path fill="#fff" d="M10.9 6.6c.4 0 .8.3.9.8.2.8.4 1.6.9 2.2.4.5 1 .8 2 .9l.4.1v6.2h-5.3c-.7 0-1.2-.5-1.2-1.2v-1c0-.2-.1-.4-.3-.5a1.2 1.2 0 0 1-.4-1.3c-.1-.2-.2-.5-.2-.8 0-.9.7-1.6 1.6-1.6h1.2l-.1-.7c-.1-.7-.2-1.5-.1-2.2 0-.5.3-.9.6-.9M6.2 10.6h1.4v6.2H6.2z"/></svg>`
    },
    celebrate: {
      id: "celebrate",
      label: "Celebrate",
      color: "#44712e",
      bg: "#6dae4f",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#6dae4f"/><path fill="#fff" d="M11 6.2l.8 2.2m3.4-.9l-1.3 1.8m3.4 2.1l-2 .3M8.2 8l1.2 1.7" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path fill="#fff" d="M7.5 15.8c0-1.5 1.8-4.1 3.7-5.1l.9 1.6-1.5 2.4 2.7-1.4.8 1.6c-1.8 2-4.2 3-5.6 2.1a1.4 1.4 0 0 1-1-1.2z"/></svg>`
    },
    support: {
      id: "support",
      label: "Support",
      color: "#7c5fa8",
      bg: "#a887d8",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#9a7bcc"/><path fill="#f5e9ff" d="M12 16.5s-4.5-2.7-4.5-5.7a2.5 2.5 0 0 1 4.5-1.4 2.5 2.5 0 0 1 4.5 1.4c0 3-4.5 5.7-4.5 5.7z"/><path fill="#fff" d="M9.6 15.8c1.5.7 3.3.7 4.8 0-.4.9-1.3 1.5-2.4 1.5s-2-.6-2.4-1.5z"/></svg>`
    },
    love: {
      id: "love",
      label: "Love",
      color: "#b24020",
      bg: "#df704d",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#df704d"/><path fill="#fff" d="M12 17.2s-5.3-3.2-5.3-6.8a2.9 2.9 0 0 1 5.3-1.6 2.9 2.9 0 0 1 5.3 1.6c0 3.6-5.3 6.8-5.3 6.8z"/></svg>`
    },
    insightful: {
      id: "insightful",
      label: "Insightful",
      color: "#915907",
      bg: "#f5bb5c",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f5bb5c"/><path fill="#fff" d="M12 6a4 4 0 0 0-2.4 7.2c.4.3.7.8.7 1.3v.6h3.4v-.6c0-.5.3-1 .7-1.3A4 4 0 0 0 12 6zm-1.5 10.4h3v1a1.5 1.5 0 0 1-3 0z"/></svg>`
    },
    funny: {
      id: "funny",
      label: "Funny",
      color: "#3b8ea5",
      bg: "#7ec8d9",
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#63b3c9"/><circle cx="9.2" cy="10" r="1.2" fill="#173b47"/><circle cx="14.8" cy="10" r="1.2" fill="#173b47"/><path fill="#fff" d="M7.5 13h9a4.5 4.5 0 0 1-9 0z"/></svg>`
    }
  };

  function orgLogoSvg(org, size = 48) {
    const bg = org?.brandColor || "#38434f";
    const acc = org?.accentColor || "#9eb5ca";
    const style = org?.logoStyle || "diamond";
    let mark = "";
    switch (style) {
      case "diamond":
        mark = `<path d="M24 10 38 24 24 38 10 24Z" fill="${acc}" fill-opacity="0.9"/><path d="M24 16 32 24 24 32 16 24Z" fill="${bg}"/>`;
        break;
      case "waves":
        mark = `<path d="M10 28c4-6 8-6 14 0s10 6 14 0v10H10z" fill="${acc}" fill-opacity="0.95"/><path d="M10 20c4-6 8-6 14 0s10 6 14 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
        break;
      case "grid":
        mark = `<rect x="11" y="11" width="11" height="11" rx="2" fill="${acc}"/><rect x="26" y="11" width="11" height="11" rx="2" fill="#fff" fill-opacity="0.9"/><rect x="11" y="26" width="11" height="11" rx="2" fill="#fff" fill-opacity="0.9"/><rect x="26" y="26" width="11" height="11" rx="2" fill="${acc}"/>`;
        break;
      case "bars":
        mark = `<rect x="12" y="22" width="6" height="15" rx="1.5" fill="${acc}"/><rect x="21" y="14" width="6" height="23" rx="1.5" fill="#fff"/><rect x="30" y="18" width="6" height="19" rx="1.5" fill="${acc}" fill-opacity="0.8"/>`;
        break;
      case "arch":
        mark = `<path d="M12 36V22a12 12 0 0 1 24 0v14h-6V22a6 6 0 0 0-12 0v14z" fill="#fff"/><circle cx="24" cy="26" r="4" fill="${acc}"/>`;
        break;
      case "hex":
        mark = `<path d="M24 9 37 16.5v15L24 39 11 31.5v-15z" fill="${acc}"/><circle cx="24" cy="24" r="6" fill="${bg}"/>`;
        break;
      case "shield":
        mark = `<path d="M24 9 37 14v10.5c0 7.5-5.5 12.6-13 15.2-7.5-2.6-13-7.7-13-15.2V14z" fill="${acc}" fill-opacity="0.92"/><path d="m18.5 24 3.8 3.8 7.5-7.6" fill="none" stroke="${bg}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case "pillars":
        mark = `<path d="M10 17 24 10l14 7v3H10zM13 22h4v12h-4zm9 0h4v12h-4zm9 0h4v12h-4zM10 35h28v3H10z" fill="${acc}"/>`;
        break;
      default:
        mark = `<text x="24" y="30" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="system-ui, sans-serif">${org?.initials || "CO"}</text>`;
    }
    return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="vl-org-svg" aria-hidden="true"><rect width="48" height="48" rx="4" fill="${bg}"/>${mark}</svg>`;
  }

  window.VL_ICONS = ICONS;
  window.VL_REACTIONS = REACTIONS;
  window.VL_REACTION_ORDER = ["like", "celebrate", "support", "love", "insightful", "funny"];
  window.vlOrgLogoSvg = orgLogoSvg;
})();
