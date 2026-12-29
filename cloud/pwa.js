let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;syncInstalled()});
export function installStatus(){return window.matchMedia?.('(display-mode: standalone)').matches||window.navigator?.standalone===true}
function syncInstalled(){document.documentElement.toggleAttribute('data-installed',installStatus())}
syncInstalled();window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change',syncInstalled);
export async function installApp(){
 if(installStatus())return 'amergo مثبت بالفعل.';
 if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();return (await p.userChoice).outcome==='accepted'?'تم طلب تثبيت amergo.':'يمكنك التثبيت لاحقًا.'}
 return 'على iPhone افتح Safari ثم مشاركة ← إضافة إلى الشاشة الرئيسية. على Android افتح قائمة Chrome واختر تثبيت التطبيق.';
}
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
