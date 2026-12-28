const art={
 home:'<path fill="#ffb221" d="M6 15L18 6l12 9v14q0 4-4 4H10q-4 0-4-4Z"/><path fill="#ff6453" d="M2 15 16 3q2-2 4 0l14 12-4 5L18 10 6 20Z"/><path fill="#773f37" d="M14 33v-8a4 4 0 0 1 8 0v8Z"/>',
 units:'<path fill="#116edc" d="M2 8q8-3 16 2 8-5 16-2v23q-9-3-16 1-7-4-16-1Z"/><path fill="#53c9ff" d="M4 5q7-2 13 2v21q-6-4-13-2ZM32 5q-7-2-13 2v21q6-4 13-2Z"/><path stroke="white" stroke-width="2.5" d="M7 12l7 1m-7 4 7 1m8-5 7-1m-7 6 7-1"/>',
 review:'<path fill="#10bd92" d="M30 10V3l5 15H20l6-4A9 9 0 1 0 26 23l6 2A15 15 0 1 1 30 10Z"/><circle cx="17" cy="18" r="5" fill="#70e4bd"/>',
 progress:'<path stroke="#ffa01f" stroke-width="4" fill="none" d="M10 9H3q0 10 12 10m11-10h7q0 10-12 10M18 21v8"/><path fill="#ffcc27" d="M7 4h22v9a11 11 0 1 1-22 0Z"/><path fill="white" d="M18 6q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7"/><rect x="9" y="28" width="18" height="5" rx="2" fill="#f08a18"/>',
 profile:'<circle cx="18" cy="18" r="16" fill="#e1d6ff"/><circle cx="18" cy="13" r="7" fill="#9361ef"/><path fill="#7647dc" d="M6 28q12-16 24 0-12 12-24 0"/>',
 tutor:'<rect x="2" y="2" width="32" height="32" rx="11" fill="#1557ed"/><path fill="#ff9627" d="M18 5Q21 15 31 18Q21 21 18 31Q15 21 5 18Q15 15 18 5"/>',
 arena:'<path fill="#ff6859" d="M18 2 32 7v10q0 10-14 17Q4 27 4 17V7Z"/><path fill="#ffda6e" d="M20 6 10 20h7l-1 9 10-14h-7Z"/>',
 play:'<path fill="#139bbd" d="M10 7h16q6 0 8 19-1 9-11-1H13Q3 35 2 26 4 7 10 7"/><path stroke="white" stroke-width="3" d="M7 16h9m-4.5-4.5v9"/><circle cx="23" cy="18" r="2.4" fill="#ffd83c"/><circle cx="28" cy="14" r="2.4" fill="#ff9075"/>'
}
export const dockIcon=id=>'<svg class="dock-mark" viewBox="0 0 36 36" aria-hidden="true">'+art[id]+'</svg>'
