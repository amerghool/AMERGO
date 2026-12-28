let audio
document.querySelectorAll('[data-clip]').forEach(b=>b.onclick=async()=>{
 audio?.pause()
 audio=new Audio(b.dataset.clip)
 try{await audio.play();document.querySelector('#status').textContent=''}catch{document.querySelector('#status').textContent='تعذر تشغيل الصوت. جرّب مرة تانية.'}
})
