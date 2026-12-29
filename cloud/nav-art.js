const art={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 bag:'M4 8h16l1 13H3ZM8 10V7a4 4 0 0 1 8 0v3',
 family:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21a7 6 0 0 1 14 0M16 5q6 3 0 7m1 3q5 1 5 6',
 settings:'M10 2h4l.6 2.6 2 .9L19 4.3l2 3.5-2 1.8v4.8l2 1.8-2 3.5-2.4-1.2-2 .9L14 22h-4l-.6-2.6-2-.9L5 19.7l-2-3.5 2-1.8V9.6L3 7.8l2-3.5 2.4 1.2 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 units:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 review:'M4 10a8 8 0 1 1 1 7M4 4v6h6m2-2v5l3 1',
 progress:'M4 20v-6m7 6V9m7 11V5M3 9l6-5 4 1 5-3',
 profile:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 play:'M8 6h8q4 0 5 6l1 6q-1 4-6-1H8q-5 5-6 1l1-6q1-6 5-6ZM6 12h4m-2-2v4m8-1h.1m2-3h.1',
 arena:'M6 4h12v5a6 6 0 1 1-12 0ZM6 6H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v5m-4 1h8',
 tutor:'M3 4h18v13H10l-6 4v-4H3ZM8 9h8m-8 4h4',
 words:'M3 19 10 4l7 15M6 14h8m2-4h5m-2.5-2.5v5',
 verbs:'M14 2 4 14h7l-1 8 10-12h-7Z',
 grammar:'M3 5h18M12 5v14m-4 0h8M3 5v3m18-3v3',
 listen:'M3 16v-5a9 9 0 0 1 18 0v5M3 12h5v8H5q-2 0-2-2Zm18 0h-5v8h3q2 0 2-2Z',
 check:'m4 12 5 5L20 6',flag:'M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1'
}
export const dockIcon=id=>'<svg class="dock-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+(art[id]||art.units)+'"/></svg>'
