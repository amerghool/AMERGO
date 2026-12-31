const art={
 home:'M4 10 12 3l8 7v10h-5v-6H9v6H4z',
 units:'M12 6Q7 3 3 5v14q5-2 9 1 4-3 9-1V5q-4-2-9 1v14',
 map:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
 lesson:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
 review:'M4 11a8 8 0 1 1 2 6M4 5v6h6m2-3v5l3 1',
 progress:'M4 20v-6m5 6V10m6 10V6m5 14V3',
 profile:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0z',
 play:'M8 6h8q4 0 5 6l1 5q-1 4-6-1H8q-5 5-6 1l1-5q1-6 5-6ZM6 12h4m-2-2v4m8-1h.1m2-3h.1',
 arena:'M6 4h12v5a6 6 0 1 1-12 0ZM6 6H3q0 6 4 7m11-7h3q0 6-4 7m-5 2v5m-4 1h8',
 tutor:'M3 4h18v13H10l-6 4v-4H3ZM7 9h10m-10 4h6',
 words:'M3 19 9 5l6 14M5 14h8m4-4h4m-2-2v4',
 verbs:'M13 3 5 13h6l-1 8 9-11h-6z',
 grammar:'M3 5h18M12 5v14m-4 0h8M3 5v3m18-3v3',
 listen:'M3 16v-5a9 9 0 0 1 18 0v5M3 12h5v8H5q-2 0-2-2zm18 0h-5v8h3q2 0 2-2z',
 check:'m5 12 4 4L19 6',flag:'M5 21V4q4-3 8-1t7 0v11q-4 2-7 0t-8 1',
 bag:'M4 8h16l1 13H3zM8 8V7a4 4 0 0 1 8 0v1',
 family:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21a7 6 0 0 1 14 0M16 5q6 3 0 7m1 3q5 1 5 6',
 settings:'M10 3h4l1 3 3 1 3 4-2 3v4l-4 1-3 2-3-2-4-1v-4l-2-3 3-4 3-1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
 mic:'M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-4 0h8',
 flame:'M12 3c-1 5-6 7-6 12a6 6 0 0 0 12 0c0-2-1-5-3-7 0 3-2 4-3 4 1-3 0-6 0-9z',
 star:'m12 3 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1z',
 chev:'m15 5-7 7 7 7',back:'M4 12h16m-7-7 7 7-7 7',close:'M6 6l12 12M18 6 6 18',down:'m6 9 6 6 6-6',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 11v6m0-10h.01',
 volume:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zm13 0 5 6m0-6-5 6',
 match:'M4 6h6v5H4zM14 13h6v5h-6zM10 8h3a3 3 0 0 1 3 3v2',
 letters:'M3 20 8 4l5 16M5 14h6m5-3h5m-2.5-2.5v5',
 memory:'M3 5h7v7H3zM14 5h7v7h-7zM3 16h7v5H3zM14 16h7v5h-7z',
 chess:'M6 20h12v-3H6zM8 17l2-6-4 1 1-4 5-5 5 3 2 5-2 6zM11 7h.01',
 puzzle:'M4 4h6a3 3 0 1 0 6 0h4v6a3 3 0 1 1 0 6v4h-6a3 3 0 1 0-6 0H4v-6a3 3 0 1 0 0-6z',
 chest:'M4 11h16v9H4zm0 0V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3m-8 0v4'
}
const aliases={book:'units',repeat:'review',user:'profile',bolt:'verbs',stories:'tutor',rank:'arena',den:'star',club:'family',all:'lesson'}
export const dockIcon=(id,size=24,extra='')=>{
 const key=aliases[id]||id
 return '<svg class="dock-mark icon-'+(art[key]?key:'units')+(extra?' '+extra:'')+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+(art[key]||art.units)+'"/></svg>'
}
