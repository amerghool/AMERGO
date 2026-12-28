import {Scene,OrthographicCamera,WebGLRenderer,DirectionalLight,HemisphereLight,Group,Mesh,MeshStandardMaterial,BoxGeometry,CylinderGeometry,ConeGeometry,IcosahedronGeometry,TorusGeometry} from 'three'
const colors=['#328bf5','#4eb877','#189fc2','#b2d7ea','#7254bd','#ed8550']
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(gl){
 const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(620,420,false)
 const camera=new OrthographicCamera(-5.7,5.7,4,-3.75,.1,80)
 camera.position.set(7,5.7,11);camera.lookAt(0,.45,0)
 const templates=[]
 function create(n){
  const scene=new Scene(),root=new Group(),light=new DirectionalLight(0xfff4e0,2.7)
  light.position.set(-3,7,4);scene.add(root,light,new HemisphereLight(0xffffff,0xc5cfff,1.95))
  function mesh(g,color,x,y,z){
   const m=new Mesh(g,new MeshStandardMaterial({color,flatShading:true,roughness:.77}))
   m.position.set(x,y,z);root.add(m);return m
  }
  const cyl=(a,b,h,c,x,y,z)=>mesh(new CylinderGeometry(a,b,h,10),c,x,y,z)
  const ball=(r,c,x,y,z)=>mesh(new IcosahedronGeometry(r,1),c,x,y,z)
  const box=(w,h,d,c,x,y,z)=>mesh(new BoxGeometry(w,h,d),c,x,y,z)
  const cone=(r,h,c,x,y,z)=>mesh(new ConeGeometry(r,h,7),c,x,y,z)
  const top=colors[n-1]
  cyl(3.85,2.7,1.1,'#4e5277',0,-1.03,0);cyl(2.72,.7,.84,'#393754',0,-2,0)
  cyl(4,3.84,.45,top,0,-.25,0)
  for(let i=0;i<9;i++){
   const t=i*2.4,x=Math.cos(t)*(i?2.62:0),z=Math.sin(t)*(i?2.62:0),h=i?1.15+(i%3)*.38:3.2
   if(n===1){
    box(.95,h,.95,i%2?'#1041ab':'#b3ecff',x,h/2,z)
    for(let j=.32;j<h;j+=.5)box(.6,.18,.06,'#ffca5e',x,j,z+.48)
    cyl(.09,.1,.8,'#ff8445',x,h+.35,z)
   }else if(n===2){
    cyl(.15,.22,1,'#88443e',x,.38,z)
    cone(.9,h,'#147357',x,.54+h/2,z);cone(.7,h*.9,i%2?'#88d746':'#33b879',x,1+h/2,z)
   }else if(n===3){
    for(let j=-1;j<=1;j++){const stem=cyl(.12,.18,h*.7,i%2?'#ff8665':'#ffbc54',x+j*.24,h*.31,z);stem.rotation.z=-j*.42}
    ball(.18,'#d4fbff',x,h+.25,z)
   }else if(n===4){
    cone(1.4,h*1.22,'#508aba',x,h*.61,z);cone(.78,h*.66,'#ffffff',x,h*.91,z)
   }else if(n===5){
    const y=h*.72,r=i?.42:1.25
    ball(r,i%2?'#9dcaff':'#ff9c37',x,y,z)
    if(i===0||i%3===0)mesh(new TorusGeometry(r*1.45,r*.085,6,36),'#ffedba',x,y,z).rotation.x=1.23
   }else{
    cyl(.56,.63,h,'#ffe1a2',x,h/2,z)
    cone(.8,1,'#c34155',x,h+.48,z)
    box(.2,.54,.14,'#563b65',x,h*.58,z+.55)
   }
  }
  return {scene,root}
 }
 let active,frame,then=0
 const animate=t=>{
  if(!active?.isConnected)return
  if(t-then>50){
   const n=Number(active.dataset.world)
   const {scene,root}=templates[n]??=create(n)
   root.rotation.y=.32*Math.sin(t/3300);root.position.y=Math.sin(t/600)*.09
   renderer.render(scene,camera);then=t
  }
  frame=requestAnimationFrame(animate)
 }
 const seen=new Set()
 const io=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting)seen.add(e.target);else seen.delete(e.target)
  cancelAnimationFrame(frame);active=[...seen].find(el=>el.isConnected)
  if(active){active.append(canvas);frame=requestAnimationFrame(animate)}
 },{threshold:.2})
 const update=()=>{
  cancelAnimationFrame(frame);io.disconnect();seen.clear();canvas.remove()
  if(!document.body.classList.contains('reduce')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('[data-world]').forEach(el=>io.observe(el))
 }
 window.addEventListener('journey-view',update);update()
}
