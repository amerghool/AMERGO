import {dockIcon} from './nav-art.js'
const screens={settings:['settings','الإعدادات'],stories:['units','مغامرات القصص'],
 login:['profile','تسجيل الدخول'],signup:['profile','إنشاء حساب طالب'],reset:['profile','استعادة كلمة المرور'],password:['profile','كلمة مرور جديدة'],unconfigured:['profile','الربط قيد الإعداد'],error:['profile','تعذر فتح الحساب'],onboard:['profile','اختيار المسار'],
 home:['home','خريطة التعلّم'],units:['units','التدريب'],review:['review','المراجعة'],progress:['progress','تقدّمي'],profile:['profile','حسابي'],
 club:['units','فصلي'],family:['profile','ولي الأمر'],arena:['arena','المنافسات'],den:['tutor','إنجازاتي'],rank:['progress','لوحة المتصدرين'],play:['play','ميدان الألعاب'],chapter:['units','خريطة الدرس'],learn:['units','شرح الدرس'],edit:['profile','تعديل المسار'],
 tests:['grammar','الاختبارات'],reading:['units','نصوص القراءة'],dictionary:['units','قاموس أميرجو'],arcade:['play','ألعاب أميرجو'],chess:['play','الشطرنج'],certificate:['progress','شهادة الإنجاز'],pronunciation:['review','تدريب النطق'],trial:['tutor','تجربة الصوت'],admin:['profile','لوحة المدير']
}
export function pageBar(route,back=true){
 const [id,label]=screens[route]||['home','أميرجو']
 return '<header class="section-title page-bar">'+dockIcon(id)+'<h1>'+label+'</h1>'+(back?'<button class="page-back" type="button" data-page-back aria-label="رجوع"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>رجوع</button>':'')+'</header>'
}
