import {dockIcon} from './nav-art.js'
import {gameModes} from './arcade.js'
import {unitsFor} from './units.js'

export function playground(node,grade,term,activeUnit){
 const units=unitsFor(grade,term)
 const unit=units.some(u=>u.number===activeUnit)?activeUnit:units[0]?.number??0
 node.className='game-library'
 node.innerHTML='<label class="game-unit">'+(term===1?'اختر الوحدة':'تمارين عامة غير مرتبطة بالمنهج الرسمي')+
  (units.length?'<select aria-label="الوحدة">'+units.map(u=>'<option value="'+u.number+'" '+(u.number===unit?'selected':'')+'>الوحدة '+u.number+'</option>').join('')+'</select>':'')+'</label>'+
  '<div class="game-list">'+gameModes.map(({id,title,tip,icon})=>'<button class="game-option" data-game-mode="'+id+'" data-unit="'+unit+'"><span class="game-symbol">'+dockIcon(icon,30)+'</span><span><b>'+title+'</b><small>'+tip+'</small></span>'+dockIcon('chev',20)+'</button>').join('')+'</div>'+
  '<div class="game-break"><button class="game-option" data-chess="yes"><span class="game-symbol">'+dockIcon('chess',30)+'</span><span><b>استراحة شطرنج</b><small>تحدٍّ اختياري خارج المنهج</small></span>'+dockIcon('chev',20)+'</button></div>'
 const picker=node.querySelector('select')
 if(picker)picker.onchange=()=>node.querySelectorAll('[data-game-mode]').forEach(b=>b.dataset.unit=picker.value)
}
