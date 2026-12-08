const p = (d, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;

export const I = {
  star: p('M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z'),
  starFill: p('M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'),
  more: p('M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z'),
  back: p('M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'),
  plus: p('M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z'),
  sort: p('M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3L5 6.99h3V14h2V6.99h3L9 3z'),
  close: p('M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'),
  chevRight: p('M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z'),
  chevLeft: p('M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z'),
  chevDown: p('M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z'),
  notes: p('M14 17H4v2h10v-2zm6-8H4v2h16V9zM4 15h16v-2H4v2zM4 5v2h16V5H4z'),
  clock: p('M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z'),
  calendar: p('M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z'),
  subtask: p('M19 15l-6 6-1.42-1.42L15.17 16H4V4h2v10h9.17l-3.59-3.58L13 9l6 6z'),
  target: p('M19.07 4.93l-1.41 1.41C19.1 7.79 20 9.79 20 12c0 4.42-3.58 8-8 8s-8-3.58-8-8c0-4.08 3.05-7.44 7-7.93v2.02C8.16 6.57 6 9.03 6 12c0 3.31 2.69 6 6 6s6-2.69 6-6c0-1.66-.67-3.16-1.76-4.24l-1.41 1.41C15.55 9.9 16 10.9 16 12c0 2.21-1.79 4-4 4s-4-1.79-4-4c0-1.86 1.28-3.41 3-3.86v2.14c-.6.35-1 .98-1 1.72 0 1.1.9 2 2 2s2-.9 2-2c0-.74-.4-1.38-1-1.72V2h-1C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-2.76-1.12-5.26-2.93-7.07z'),
  book: p('M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z'),
  tasks: p('M22 5.18L10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zm-2.21 5.04c.13.57.21 1.17.21 1.78 0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44C16.1 2.67 14.13 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61z'),
  rules: p('M1 21h12v2H1v-2zM5.24 8.07l2.83-2.83 14.14 14.14-2.83 2.83L5.24 8.07zM12.32 1l5.66 5.66-2.83 2.83-5.66-5.66L12.32 1zM3.83 9.48l5.66 5.66-2.83 2.83L1 12.31l2.83-2.83z'),
  trash: p('M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'),
  circle: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  checkCircle: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="var(--accent)"/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="var(--on-accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

export const stickman = () => `
<svg class="stick" viewBox="0 0 30 44" aria-hidden="true">
  <g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none">
    <circle cx="15" cy="7" r="5"/>
    <line x1="15" y1="12" x2="15" y2="27"/>
    <line class="arm arm1" x1="15" y1="16" x2="7" y2="23"/>
    <line class="arm arm2" x1="15" y1="16" x2="23" y2="23"/>
    <line class="leg leg1" x1="15" y1="27" x2="9" y2="41"/>
    <line class="leg leg2" x1="15" y1="27" x2="21" y2="41"/>
  </g>
</svg>`;

export const flag = () => `
<svg class="flagsvg" viewBox="0 0 36 48" aria-hidden="true">
  <line x1="7" y1="4" x2="7" y2="46" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
  <path class="cloth" d="M8 5 L33 11.5 L8 19 Z" fill="var(--flag)"/>
  <circle cx="7" cy="4" r="2.2" fill="currentColor"/>
</svg>`;

// Dağ sahnesi: tırmanıcı .trail yolu boyunca JS ile yürütülür (app.js → paintScene).
export const mountainScene = (extra = '') => `
<svg class="mtn" viewBox="0 0 340 140" ${extra} aria-hidden="true">
  <rect class="sky" width="340" height="140" fill="#1b2140"/>
  <g class="stars" fill="#e8eaed">
    <circle cx="30" cy="20" r="1"/><circle cx="62" cy="38" r=".8"/><circle cx="118" cy="16" r="1.1"/>
    <circle cx="176" cy="30" r=".8"/><circle cx="300" cy="22" r="1"/><circle cx="322" cy="50" r=".8"/><circle cx="284" cy="8" r=".7"/>
  </g>
  <circle class="sun" cx="78" cy="130" r="13" fill="#f6c343"/>
  <polygon points="0,140 0,96 58,78 108,106 168,62 226,102 290,68 340,92 340,140" fill="#2a3354"/>
  <polygon points="24,140 150,78 190,96 250,34 340,140" fill="#44527a"/>
  <polygon points="150,78 136,85 146,84 152,88 160,83 168,86" fill="#5b6a94"/>
  <polygon points="250,34 237,49 246,46 252,53 261,47 266,51" fill="#e8eaed"/>
  <path class="trail" d="M30 137 L120 124 L92 112 L170 100 L148 88 L214 78 L234 60 L250 36"
        fill="none" stroke="#cfd8e3" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="2 4" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="trail-done" d="M30 137 L120 124 L92 112 L170 100 L148 88 L214 78 L234 60 L250 36"
        fill="none" stroke="#f6c343" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 999"/>
  <g class="flag-g">
    <line x1="256" y1="40" x2="256" y2="15" stroke="#e8eaed" stroke-width="1.8" stroke-linecap="round"/>
    <path class="cloth" d="M257 15 L274 20.5 L257 26 Z" fill="#f6c343"/>
  </g>
  <g class="climber" transform="translate(30 137)">
    <g class="climber-body" stroke="#e8eaed" stroke-width="1.7" stroke-linecap="round" fill="none">
      <rect x="-4.6" y="-10.5" width="3.4" height="5.5" rx="1.2" fill="#f28b82" stroke="none"/>
      <line class="leg leg1" x1="0" y1="-4" x2="-2.2" y2="0"/>
      <line class="leg leg2" x1="0" y1="-4" x2="2.2" y2="0"/>
      <line x1="0" y1="-4" x2="0" y2="-10.5"/>
      <line class="arm arm1" x1="0" y1="-9.5" x2="-2.6" y2="-6"/>
      <line class="arm arm2" x1="0" y1="-9.5" x2="2.8" y2="-6.2"/>
      <circle cx="0" cy="-13.3" r="2.6" fill="#e8eaed" stroke="none"/>
      <path d="M-2.9 -14.4 Q0 -17.6 2.9 -14.4 Z" fill="#8ab4f8" stroke="none"/>
    </g>
  </g>
</svg>`;
