(()=>{'use strict';
const $=id=>document.getElementById(id),KEY='cel_repertoire_v1';
let items=[];
try{items=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(items))items=[];}catch{items=[];}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>localStorage.setItem(KEY,JSON.stringify(items));
const status=t=>{const el=$('repStatus');if(el)el.textContent=t;};
function render(){const root=$('repItems');if(!root)return;root.innerHTML='';if(!items.length){root.innerHTML='<p class="note">Пока ничего не сохранено. Выбери интересную позицию на доске и сохрани её.</p>';return;}
items.forEach((it,i)=>{const card=document.createElement('div');card.className='variation';const head=document.createElement('div');head.innerHTML='<b>'+esc(it.name||'Без названия')+'</b><span class="badge">'+(it.type==='line'?'Вариант':'Ключевая позиция')+'</span><p class="note">'+esc(it.openingName||'')+' · '+new Date(it.created).toLocaleDateString('ru-RU')+'</p><p>'+esc(it.note||'')+'</p><p class="note">'+(it.type==='line'?esc(it.pgn||'PGN отсутствует'):'FEN: '+esc(it.fen||''))+'</p>';
const actions=document.createElement('div');actions.className='controls';
const open=document.createElement('button');open.textContent='Открыть на доске';open.onclick=()=>{try{if(it.type==='line')window.CEL.loadPgn(it.pgn);else window.CEL.loadFen(it.fen);document.querySelector('[data-tab="study"]').click();status('Позиция загружена на доску.');}catch(e){status('Не удалось открыть: '+e.message);}};
const copy=document.createElement('button');copy.textContent='Копировать';copy.onclick=async()=>{const v=it.type==='line'?it.pgn:it.fen;try{await navigator.clipboard.writeText(v);status('Скопировано.');}catch{status(v);}};
const del=document.createElement('button');del.textContent='Удалить';del.onclick=()=>{items.splice(i,1);save();render();};
actions.append(open,copy,del);card.append(head,actions);root.append(card);});
}
function add(type){if(!window.CEL)return;const name=$('repName').value.trim()||((type==='line'?'Вариант ':'Позиция ')+ (items.length+1));const note=$('repNote').value.trim();const item={id:Date.now()+'_'+Math.random().toString(36).slice(2,7),type,name,note,fen:window.CEL.getFen(),pgn:type==='line'?window.CEL.getPgn():null,opening:window.CEL.getOpening(),openingName:window.CEL.getOpeningName(),created:Date.now()};items.unshift(item);save();render();status(type==='line'?'Вариант сохранён в локальном репертуаре.':'Ключевая позиция сохранена.');}
$('savePosition')?.addEventListener('click',()=>add('position'));
$('saveLine')?.addEventListener('click',()=>add('line'));
$('clearRep')?.addEventListener('click',()=>{if(confirm('Удалить все сохранённые позиции и варианты?')){items=[];save();render();status('Репертуар очищен.');}});
$('importPgn')?.addEventListener('click',()=>{const p=$('pgnText').value.trim();if(!p){status('Вставь PGN в поле или выбери файл.');return;}try{window.CEL.loadPgn(p);status('PGN загружен на доску. Теперь можно сохранить вариант.');}catch(e){status('Ошибка PGN: '+e.message);}});
$('pgnFile')?.addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;$('pgnText').value=await file.text();status('Файл прочитан. Нажми «Загрузить PGN на доску».');});
$('exportPgn')?.addEventListener('click',()=>{const p=window.CEL?.getPgn()||'';if(!p){status('В текущей позиции нет ходов для экспорта.');return;}const blob=new Blob([p+'\n'],{type:'application/x-chess-pgn'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='chess-opening-lab.pgn';a.click();URL.revokeObjectURL(url);status('PGN экспортирован.');});
window.addEventListener('cel-repertoire-open',render);render();
})();