// PDF page of the first listening transcript in the Ministry term-one unit.
const scripts={
 7:[[105,16],[105,30],[106,44],[107,62],[107,76],[108,90]],
 8:[[104,16],[104,30],[105,44],[106,61],[106,75],[107,90]],
 9:[[104,16],[105,30],[105,44],[106,62],[107,75],[107,88]]
}
export function bookAudio(profile,lesson,book){
 const entry=profile.term===1&&scripts[profile.grade]?.[lesson?.unit-1]
 if(!entry||!book?.officialBookUrl)return ''
 const [pdf,print]=entry
 return '<aside class="official-listening"><strong>'+(lesson.n===2?'قطعة الاستماع في الكتاب':'استماع الوحدة · الدرس الثاني')+'</strong><span>التمرين ص '+print+' · نص الوزارة في صفحة PDF '+pdf+'</span><a class="primary" target="_blank" rel="noopener noreferrer" href="'+book.officialBookUrl+'#page='+pdf+'">افتح النص الأصلي ↗</a></aside>'
}
