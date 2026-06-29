const GOAL_TOTAL = 150;
const GOAL_OUTDOOR = 100;
const GOAL_TREADMILL = 50;
const END_DATE = new Date('2026-08-31T23:59:59');
const STORE = 'summer150-pwa-v1';

const $ = id => document.getElementById(id);
let entries = JSON.parse(localStorage.getItem(STORE) || '[]');

function todayISO(){ return new Date().toISOString().slice(0,10); }
$('date').value = todayISO();

function save(){ localStorage.setItem(STORE, JSON.stringify(entries)); }
function km(n){ return Number(n).toLocaleString('de-DE', {maximumFractionDigits:2}); }
function clamp(v){ return Math.max(0, Math.min(100, v)); }

function imageToDataURL(file){
  return new Promise((resolve,reject)=>{
    if(!file) return resolve(null);
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => { img.src = reader.result; };
    reader.onerror = reject;
    img.onload = () => {
      const max = 1200;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', .78));
    };
    img.onerror = reject;
    reader.readAsDataURL(file);
  });
}

$('entryForm').addEventListener('submit', async e => {
  e.preventDefault();
  const proof = await imageToDataURL($('proof').files[0]);
  entries.push({
    id: crypto.randomUUID(), date: $('date').value, km: Number($('km').value),
    type: $('type').value, note: $('note').value.trim(), proof, created: Date.now()
  });
  entries.sort((a,b)=> b.date.localeCompare(a.date) || b.created - a.created);
  save(); e.target.reset(); $('date').value = todayISO(); render();
});

function render(){
  const outdoor = entries.filter(e=>e.type==='outdoor').reduce((s,e)=>s+e.km,0);
  const treadmill = entries.filter(e=>e.type==='treadmill').reduce((s,e)=>s+e.km,0);
  const total = outdoor + treadmill;
  const totalPct = clamp(total / GOAL_TOTAL * 100);
  const outdoorPct = clamp(outdoor / GOAL_OUTDOOR * 100);
  const treadmillPct = clamp(treadmill / GOAL_TREADMILL * 100);
  const left = Math.max(0, GOAL_TOTAL - total);
  const now = new Date();
  const daysLeft = Math.max(0, Math.ceil((END_DATE - now) / 86400000));
  const daily = daysLeft ? left / daysLeft : left;

  $('daysLeft').textContent = daysLeft;
  $('totalPercent').textContent = `${Math.round(totalPct)}%`;
  $('totalKm').textContent = `${km(total)} / ${GOAL_TOTAL} km`;
  $('outdoorKm').textContent = `${km(outdoor)} / ${GOAL_OUTDOOR} km`;
  $('treadmillKm').textContent = `${km(treadmill)} / ${GOAL_TREADMILL} km`;
  $('remainingKm').textContent = `${km(left)} km`;
  $('dailyNeed').textContent = `${km(daily)} km`;
  $('outdoorBar').style.width = `${outdoorPct}%`;
  $('treadmillBar').style.width = `${treadmillPct}%`;
  $('totalRing').style.strokeDashoffset = 364.4 - (364.4 * totalPct / 100);

  const overTreadmill = treadmill > GOAL_TREADMILL;
  const outdoorLeft = Math.max(0, GOAL_OUTDOOR - outdoor);
  $('paceText').textContent = total >= GOAL_TOTAL
    ? 'Wette geschafft. Sehr stark!'
    : `${km(left)} km fehlen noch. Davon idealerweise noch ${km(outdoorLeft)} km draußen. Du brauchst ab jetzt Ø ${km(daily)} km pro Tag.` + (overTreadmill ? ' Achtung: Laufband-Limit überschritten.' : '');

  const list = $('entries');
  if(!entries.length){ list.className='entries empty'; list.textContent='Noch keine Einträge.'; return; }
  list.className='entries'; list.innerHTML='';
  entries.forEach(e=>{
    const row = document.createElement('div'); row.className='entry';
    const info = document.createElement('div');
    info.innerHTML = `<strong>${km(e.km)} km · ${e.type === 'outdoor' ? 'Draußen' : 'Laufband'}</strong><span>${new Date(e.date+'T12:00').toLocaleDateString('de-DE', {weekday:'short', day:'2-digit', month:'2-digit'})}${e.note ? ' · '+escapeHTML(e.note) : ''}</span>`;
    row.appendChild(info);
    if(e.proof){ const img=document.createElement('img'); img.className='thumb'; img.src=e.proof; img.alt='Screenshot'; img.onclick=()=>openImage(e.proof); row.appendChild(img); }
    else { const spacer=document.createElement('span'); row.appendChild(spacer); }
    const del=document.createElement('button'); del.className='delete'; del.textContent='Löschen'; del.onclick=()=>{ entries=entries.filter(x=>x.id!==e.id); save(); render(); };
    row.appendChild(del); list.appendChild(row);
  });
}
function escapeHTML(str){ return str.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function openImage(src){ $('dialogImg').src=src; $('imageDialog').showModal(); }
$('closeDialog').onclick = () => $('imageDialog').close();
$('exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify(entries,null,2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'summer150-backup.json'; a.click(); URL.revokeObjectURL(a.href);
};

if('serviceWorker' in navigator){ window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js')); }
render();
