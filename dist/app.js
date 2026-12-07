import {teamMembers,memberByName,portrait,family,families,events,cashierOf,filterEvents,today} from './audit.js';
import { act, checkAlerts, clock, find, fresh, inShowcase, itemStates, orderable, orderOpen, people, salePrice, seller, sellers, personFor, shops, withExamples } from './store.js';
import {scene, finger} from './signs.js';
import { icon } from './icons.js';
import qrcode from './assets/qrcode.mjs';
import { perspectives, scenarios } from './studio.js';

const root = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const storageKey = 'dalandan360-demo-v1';
const studioKey = 'dalandan360-studio-v2';
const labKey = 'dalandan360-exploration-v2';
let branch=localStorage.getItem('dalanda-boutique')==='almadies'?'almadies':'plateau';
const shopKey=key=>branch==='plateau'?key:key+'-almadies';
const readState = key => {
  try {
    const state=withExamples(JSON.parse(localStorage.getItem(shopKey(key))) || fresh(branch));
    state.branch=branch;
    state.shop=shops[branch];
    return state;
  } catch { return fresh(branch); }
};
let studio = location.hash === '#demonstration' ? 'lobby' : '';
let s = readState(storageKey);
s.demo = null;
let page = 'home';
let visit = null;
let mobileMenu = false;
let filters = { search:'', counter:'all', status:'all', period:'week' };
const comfortKey='dalandan360-comfort';
const comfort={large:false,still:false};
try{Object.assign(comfort,JSON.parse(localStorage.getItem(comfortKey)));}catch{}
function setComfort(){
  document.documentElement.classList.toggle('large-type',!!comfort.large);
  document.documentElement.classList.toggle('still',!!comfort.still);
}
setComfort();
function comfortButton(){
  return btn('Aa','comfort',{style:'comfort-key',attrs:'aria-label="Aa · Taille du texte et animations" title="Taille du texte et animations"'});
}
function comfortDialog(){
  modal('Confort de lecture',`<div class="comfort-options">
    ${[['large','Texte plus grand','eye'],['still','Réduire les animations','spark']].map(([k,label,i])=>
      `<label>${icon(i,23)}${label}<input type="checkbox" data-comfort="${k}" ${comfort[k]?'checked':''}></label>`).join('')}
    <small>Ce choix reste sur cet appareil.</small>${btn('Terminer','close',{ico:'check',style:'primary'})}</div>`);
}
const taskPrompts={
  "choose": "Touchez la photo du bijou à essayer. Vous pouvez en choisir plusieurs.",
  "send": "Votre choix est prêt. Touchez Envoyer mon choix, à côté de la photo du vendeur.",
  "sent": "Le vendeur a reçu votre choix.",
  "out": "Vérifiez la photo et le code. Touchez Scanner la sortie pour montrer le bijou.",
  "shift": "Commencez le service pour sortir le bijou.",
  "viewing": "Le client achète ? Touchez Oui pour envoyer en caisse. Sinon, touchez Non pour scanner le retour en vitrine.",
  "return": "La vente est annulée. Remettez le bijou en vitrine, puis touchez Scanner le retour.",
  "done": "Le retour est enregistré. Touchez Terminer.",
  "checkout": "Le bijou est en caisse. Le caissier prend la suite.",
  "scan": "Touchez Scanner le bijou. Sans lecteur, touchez Code démo, puis Vérifier.",
  "pay": "Touchez Encaisser. Choisissez le paiement, puis confirmez pour faire la facture.",
  "manager": "Touchez une vendeur pour voir ses ventes. À traiter montre les demandes et les alertes.",
  "admin": "Touchez un portrait pour voir les actions de la personne. Le journal montre les actions de toute l’équipe."
};
const helpClip=id=>btn('Écouter','listen',{id,ico:'speaker',style:'listen-btn',attrs:`aria-pressed="false" aria-label="Écouter l’aide" title="${esc(taskPrompts[id])}"`});
let audioClip=null;
function endAudio(){
  if(audioClip){audioClip.pause();audioClip=null;}
  const b=root.querySelector('[data-cmd=listen]');
  if(b){b.innerHTML=icon('speaker',18)+' Écouter';b.setAttribute('aria-pressed','false');if(b.hasAttribute('aria-label'))b.setAttribute('aria-label','Écouter l’aide');}
}
async function listen(control){
  if(audioClip){endAudio();return;}
  const {id,index,review}=s.demo||{};
  const path=control.dataset.id?'help-'+control.dataset.id:(id==='till'?'sale-'+(index+4):id+'-'+index)+'-'+(review?'result':'instruction');
  const clip=new Audio('./assets/audio/'+path+'.mp3');
  audioClip=clip;
  control.setAttribute('aria-pressed','true');if(control.hasAttribute('aria-label')) control.setAttribute('aria-label','Arrêter l’aide');
  control.innerHTML=icon('speaker',18)+' Arrêter';
  clip.onended=()=>{if(audioClip===clip)endAudio();};
  try{await clip.play();}catch{if(audioClip===clip){endAudio();notify('Audio indisponible. La consigne reste à l’écran.','error');}}
}

let toastTimer;
let dialogTrigger;
const save = () => {
  if (!visit && studio!=='lobby') localStorage.setItem(shopKey(studio==='guided'?studioKey:studio==='explore'?labKey:storageKey),JSON.stringify(s));
};
const esc = input => String(input ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const formatAmount = new Intl.NumberFormat('fr-FR');
const digits = value => formatAmount.format(value).replaceAll('\u202f','\u00a0');
const money = value => digits(value) + ' FCFA';
const date = value => new Intl.DateTimeFormat('fr-SN',{ timeZone:'Africa/Dakar',day:'2-digit',month:'short',year:'numeric' }).format(value);
const time = value => new Intl.DateTimeFormat('fr-SN',{ timeZone:'Africa/Dakar',hour:'2-digit',minute:'2-digit',hourCycle:'h23' }).format(value);
const dateTime = value => date(value) + ' · ' + time(value);
const C = ['Vitrine A','Vitrine B'];
const images = { ring:'Bague Émeraude', cuff:'Bracelet Teranga', necklace:'Collier Ndar', earrings:'Créoles Saly', gem:'Solitaire Lumière' };
const thumb = (p, cls = '') => `<div class="photo ${cls}"><img src="./assets/${esc(p.image)}.webp" alt="${esc(p.name || p.item || images[p.image])}" loading="lazy"></div>`;
const badge = (label, color = 'gray') => `<span class="badge ${color}">${esc(label)}</span>`;
const state = p => badge(...itemStates[p.status]);
const btn = (label, cmd, { ico, visual, id = '', style = 'secondary', attrs = '' } = {}) =>
  `<button type="button" class="btn ${style}" data-cmd="${cmd}" data-id="${esc(id)}" ${attrs}>${visual?scene(visual):ico ? icon(ico,17) : ''}${esc(label)}</button>`;
const nav = (label, key, ico) => btn(label,'nav',{ id:key, ico, style:'quiet' });
const empty = (title, body, ico = 'check') => `<div class="empty"><span class="tile">${icon(ico,24)}</span><strong>${esc(title)}</strong>${body ? `<p>${esc(body)}</p>` : ''}</div>`;
const sectionHead = (title, desc, action = '') => `<div class="section-head"><div><h1>${esc(title)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}</div>${action}</div>`;
const panelHead = (title, desc = '', action = '') => `<div class="panel-head"><div><h2>${esc(title)}</h2>${desc ? `<p>${esc(desc)}</p>` : ''}</div>${action}</div>`;
const panel = (title, body, desc = '', action = '') => `<section class="panel">${panelHead(title,desc,action)}${body}</section>`;
const table = (headers, rows) => rows.length ? `<div class="table-scroll" tabindex="0" role="region" aria-label="Tableau de données"><table><thead><tr>${headers.map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : empty('Aucune donnée pour le moment');
const options = (list, val) => list.map(entry => {
  const [value,label] = Array.isArray(entry) ? entry : [entry,entry];
  return `<option value="${esc(value)}"${String(value) === String(val)?' selected':''}>${esc(label)}</option>`;
}).join('');
const select = (name, list, val, attrs = '') => `<select name="${name}" ${attrs}>${options(list,val)}</select>`;
const field = (label, control) => `<label class="field"><span>${esc(label)}</span>${control}</label>`;
const input = (name, value = '', attrs = 'required') => `<input name="${name}" value="${esc(value)}" ${attrs}>`;
const selectItems = (name, list, val) => select(name,list.map(p=>[p.id,`${p.id} · ${p.name}`]),val,'required');
const grouped = [
  ['Boutique',[['home','Accueil','grid'],['stock','Stock','gem'],['counter','Vente','scan'],['cashier','Caisse','wallet'],['alerts','Alertes','bell']]],
  ['Gestion',[['clients','Clients','users'],['repairs','Réparations','tool'],['inventory','Comptage','clip'],['team','Pointage','calendar'],['reports','Comptabilité','chart'],['online','Boutique en ligne','bag']]],
  ['Administration',[['ledger','Bilan','chart'],['profiles','Équipe','users'],['permissions','Accès','shield'],['journal','Journal','book'],['settings','Paramètres','settings']]],
];
const tabs = Object.fromEntries(grouped.flatMap(g=>g[1]).map(([key,name])=>[key,name]));
const moduleIcon=k=>grouped.flatMap(g=>g[1]).find(x=>x[0]===k)?.[2];
const access = {
  manager: Object.keys(tabs).filter(k=>!['counter','permissions'].includes(k)),
  admin: ['home','profiles','ledger','journal','permissions','clients','settings'],
  seller: ['home','stock','counter','alerts','clients','repairs','inventory','team'],
  cashier: ['home','cashier'],
};
const openAlerts = () => s.alerts.filter(a=>a.open);
function clockFace(due, since) {
  const left=Math.max(0,due-clock(s));
  const seconds=Math.ceil(left/1000);
  return {
    digits:`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`,
    percent:Math.min(100,100*left/Math.max(1,due-since)),
    status:left===0?'Délai dépassé':left<=60000?'Une minute ou moins':'Temps restant',
    tone:left===0?'over':left<=60000?'soon':'running',
  };
}
function timer(p) {
  const checkout=p.status==='checkout', label=checkout?'Encaisser':'Finir l’essayage';
  const face=clockFace(p.due,p.started);
  return `<div class="countdown ${checkout?'till-clock':'showcase-clock'} ${face.tone}" data-due="${p.due}" data-since="${p.started}" style="--left:${face.percent}%">
    <span class="dial" aria-hidden="true">${icon('clock',22)}</span>
    <span><strong role="timer" aria-label="Temps restant pour ${label.toLowerCase()} en minutes et secondes" class="countdown-digits">${face.digits}</strong>
    <small class="countdown-status">${face.status}</small></span>
    <span class="until">${label}<small>Limite ${time(p.due)}</small></span></div>`;
}
function refreshTimers() {
  for (const timer of document.querySelectorAll('[data-due]')) {
    const face=clockFace(Number(timer.dataset.due),Number(timer.dataset.since));
    if (!timer.classList.contains(face.tone)) {
      timer.classList.remove('running','soon','over');
      timer.classList.add(face.tone);
    }
    timer.style.setProperty('--left',face.percent+'%');
    const digits=timer.querySelector('.countdown-digits');
    if (digits.textContent!==face.digits) digits.textContent=face.digits;
    const status=timer.querySelector('.countdown-status');
    if (status.textContent!==face.status) status.textContent=face.status;
  }
}
function notify(message, type = '') {
  toast.textContent = message;
  toast.className = 'visible ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> { toast.className=''; },4800);
}
const brand=()=>'<img class="dalanda-logo" src="./assets/dalanda-logo.jpeg" alt="DALANDA">';
function menus() {
  return grouped.map(([group, links])=> {
    const allowed = links.filter(([key])=>access[s.role].includes(key));
    return allowed.length ? `<div class="nav-group"><p>${group}</p>${allowed.map(([key,label,ico])=>`<button type="button" data-cmd="nav" data-id="${key}" ${page===key?'aria-current="page"':''}>${icon(ico,19)}<span>${label}</span>${key==='alerts'&&openAlerts().length?`<b>${openAlerts().length}</b>`:''}</button>`).join('')}</div>` : '';
  }).join('');
}
function quickNav() {
  const starter = {manager:['home','ledger','profiles','stock','alerts'],admin:['home','ledger','journal','permissions','settings'],seller:['home','counter','stock','alerts'],cashier:['home','cashier']};
  return `<nav class="mast-nav" aria-label="Accès rapides">${starter[s.role].map(key=>`<button type="button" data-cmd="nav" data-id="${key}" ${page===key?'aria-current="page"':''}>${icon(grouped.flatMap(g=>g[1]).find(x=>x[0]===key)[2],18)}<span>${tabs[key]}</span>${key==='alerts'&&openAlerts().length?`<b>${openAlerts().length}</b>`:''}</button>`).join('')}</nav>`;
}
function shell(content) {
  return `<div class="layout">
    ${mobileMenu?`<button class="overlay" type="button" data-cmd="menu" aria-label="Fermer la navigation"></button>`:''}
    <aside id="sidebar" class="sidebar ${mobileMenu?'open':''}">
      <div class="drawer-head"><button class="brand" data-cmd="nav" data-id="home">${brand()}</button><button class="icon-btn" data-cmd="menu" aria-label="Fermer les modules">${icon('close')}</button></div>
      <nav aria-label="Modules">${menus()}</nav>
    </aside>
    <div class="workspace" ${mobileMenu?'inert':''}>
      <header class="masthead">
        <div class="mast-top"><button class="brand" data-cmd="nav" data-id="home">${brand()}</button>
        <div class="top-right">
          ${s.offline ? badge('Hors ligne','gold') : ''}
          ${comfortButton()}${btn('Mode démo','guide',{ico:'play',style:'mast-demo'})}
          ${shopSelect()}${chatButton()}${accountMenu()}
        </div></div>
        <div class="mast-bottom">${quickNav()}<button class="btn hamburger" data-cmd="menu" aria-expanded="${mobileMenu}" aria-controls="sidebar">${icon('menu',18)}<span>Tous les modules</span></button></div>
      </header>
      <main id="main" tabindex="-1">${content}<footer class="page-footer"><span>Sen Gold · Données fictives</span><span>Heure de Dakar</span></footer></main>
    </div>
  </div>`;
}
function metric(label, value, ico, tint, meta) {
  return `<article class="metric"><div class="metric-top"><span class="tile ${tint}">${icon(ico,21)}</span><span>${esc(label)}</span></div><strong>${esc(value)}</strong><small>${esc(meta)}</small></article>`;
}
function salesChart() {
  const totals=Array.from({length:7},(_,i)=>{
    const at=clock(s)-(6-i)*86400000;
    return {day:new Date(at).toLocaleDateString('fr-SN',{weekday:'short',timeZone:'Africa/Dakar'}),amount:amountPaid(s.receipts.filter(r=>date(r.at)===date(at)))};
  });
  const max=Math.max(1000000,...totals.map(x=>x.amount));
  return `<div class="chart-total"><strong>${money(totals.reduce((sum,x)=>sum+x.amount,0))}</strong><span>sur la période</span></div>
    <div class="chart" role="img" aria-label="${totals.map(x=>x.day+' '+money(x.amount)).join(', ')}">
      <div class="chart-axis"><span>${(max/1000000).toLocaleString('fr-FR',{maximumFractionDigits:1})} M</span><span>${(max/2000000).toLocaleString('fr-FR',{maximumFractionDigits:1})} M</span><span>0</span></div>
      <div class="chart-bars">${totals.map((x,i)=>`<div class="chart-col"><div class="bar ${i===totals.length-1?'current':''}" style="--height:${100*x.amount/max}%" title="${x.day} · ${money(x.amount)}"></div><span>${x.day}</span></div>`).join('')}</div>
    </div>`;
}
const amountPaid=rows=>rows.reduce((sum,r)=>sum+r.amount,0);
const saleCount=n=>n+' vente'+(n===1?'':'s');
function saleRows(rows) {
  if(!rows.length) return empty('Aucune vente encaissée','','receipt');
  return `<div class="ledger-list">${rows.map(r=>`<article class="ledger-row">
    ${thumb(find(s,r.item)||{name:r.name,image:'gem'})}
    <div><strong>${esc(r.name)}</strong><small>${esc(r.item)} · ${esc(r.actor)}</small></div>
    <div class="paid-amount"><strong>${money(r.amount)}</strong><small>${esc(r.method)} · ${date(r.at)===date(clock(s))?time(r.at):dateTime(r.at)}</small></div>
    ${btn('Facture','receipt',{id:r.id,ico:'receipt',style:'quiet',attrs:`aria-label="Facture ${esc(r.id)}, ${esc(r.name)}"`})}</article>`).join('')}</div>`;
}
function liveLabel(p) {
  if(s.orders.some(o=>o.item===p.id&&o.status==='Retirée'))return 'Retiré · commande en ligne';
  if(p.status==='checkout') return p.verified?'Scanné · à payer':'En caisse · à scanner';
  if(s.orders.some(o=>o.item===p.id&&['Réservée','Prête'].includes(o.status))) return 'Réservé en ligne';
  return p.status==='viewing'?'En essai':itemStates[p.status][0];
}
function stockRows(list) {
  return list.length?`<div class="ledger-list">${list.map(p=>`<article class="ledger-row live-row tone-${p.status}">
    ${thumb(p)}<div><strong>${esc(p.name)}</strong><small>${esc(p.id)} · ${['viewing','checkout','return'].includes(p.status)?esc(p.actor):esc(p.counter)}</small>
    <span class="where">${icon(phases[p.status]?.[1]||'gem',15)}${liveLabel(p)}</span></div>
    ${p.due?timer(p):`<b>${money(salePrice(p))}</b>`}
    ${btn('Voir','trackItem',{id:p.id,ico:'eye',style:'quiet',attrs:`aria-label="Voir ${esc(p.name)}, ${esc(p.id)}"`})}</article>`).join('')}</div>`:empty('Aucun bijou à cette étape','','check');
}
function activityBoard() {
  ledgerPeriod ||= s.receipts.some(r=>date(r.at)===date(clock(s)))?'today':'all';
  const paid=s.receipts.filter(r=>ledgerPeriod==='all'||date(r.at)===date(clock(s)));
  const unsold=s.items.filter(p=>p.status!=='sold');
  const groups={paid,unsold,...storeGroups()};
  for(const k of ['viewing','checkout']) byDeadline(groups[k]);
  const collected=s.orders.filter(o=>o.status==='Retirée');
  const view=ledgerStage==='paid';
  const rows=ledgerSeller?paid.filter(r=>r.actor===ledgerSeller):paid;
  const list=groups[ledgerStage];
  const returns=s.journal.filter(e=>e.label==='Retour en vitrine');
  const noSale=ledgerStage==='unsold'?list.map(p=>({p,e:returns.find(e=>e.detail.startsWith(p.id+' ·'))})).filter(({p,e})=>p.status==='display'&&e):[];

  const staff=[{name:'',initials:'',sales:paid},...sellers.map(person=>({...person,sales:paid.filter(r=>r.actor===person.name)}))];
  const loans=s.loans.filter(l=>l.status==='Demandé').length;
  const overdue=unsold.filter(p=>p.due&&p.due<=clock(s));
  const pending=s.priceRequests.filter(r=>r.status==='En attente').length;
  return `<section class="board" aria-label="Suivi des ventes">
    <div class="board-head"><div><small>Sen Gold · ${esc(s.shop)} · ${date(clock(s))}</small><h1>Ventes & stock</h1></div>
    <div class="actions">${pending&&s.role==='manager'?btn(pending+' remise'+(pending>1?'s':'')+' à vérifier','requests',{visual:'tag',style:'discount-action'}):''}
    ${loans&&s.role==='manager'?btn(loans+' prêt'+(loans>1?'s':'')+' à vérifier','reviewLoans',{ico:'clip'}):''}
    ${overdue.length?btn(overdue.length+' en retard','lateItems',{ico:'clock',style:'late-link'}):''}</div></div>
    ${stageBar({paid,unsold},view?'paid':'unsold','ledgerStage')}
    <div class="board-body">
    ${view?`<div class="board-filter"><h2>Ventes encaissées</h2>${select('sales-period',[['today',"Aujourd’hui"],['all','Toutes les dates']],ledgerPeriod,'data-sales-period aria-label="Dates des ventes"')}</div>
    <div class="staff-pills" role="group" aria-label="Ventes par vendeur">${staff.map(({name,initials,sales},i)=>
      `<button type="button" class="staff-key person-${i}" data-cmd="ledgerSeller" data-id="${esc(name)}" aria-pressed="${name===ledgerSeller}">
        ${initials?portrait({initials}):`<span class="staff-pic">${icon('users',22)}</span>`}<span><span>${esc(name||'Toute l’équipe')} · ${saleCount(sales.length)}</span><strong>${money(amountPaid(sales))}</strong></span>
        ${name===ledgerSeller?icon('check',18):''}</button>`).join('')}</div>
    ${!currentStep()&&ledgerSeller?staffLink(memberByName(ledgerSeller),icon('users')+' Profil de '+esc(ledgerSeller),'btn quiet'):''}${saleRows(rows)}`:
    `<div class="board-filter"><h2>${ledgerStage==='unsold'?'Stock actuel':phases[ledgerStage][0]} · ${list.length}</h2>${select('stockView',[['unsold','Tous les bijoux'],...Object.keys(storeGroups()).map(k=>[k,phases[k][0]+' · '+groups[k].length])],ledgerStage,'data-stock-view aria-label="Étape du bijou"')}</div>
    ${ledgerStage==='unsold'?'<p>Inclut les bijoux en essai et en caisse.</p>':''}${noSale.length?fold('Remis en vitrine sans vente',noSale.map(({p,e})=>`<div class="returned-item">${thumb(p)}<div><strong>${esc(p.name)}</strong><small>${esc(p.id)} · ${esc(e.actor)} · ${dateTime(e.at)}</small></div></div>`).join(''),{ico:'return',count:noSale.length}):''}
    ${stockRows(list)}`}
    ${collected.length&&view?fold('Retraits web · hors caisse',collected.map(o=>`<p>${esc(find(s,o.item)?.name)} · ${esc(o.id)} · ${dateTime(o.collectedAt||o.at)}</p>`).join(''),{ico:'bag',count:collected.length}):''}
    </div></section>`;
}
function greeting(title,text='',action='') {
  return `<div class="welcome"><div><h1>${esc(title)}</h1>${text?`<p>${text}</p>`:''}</div>${action}</div>`;
}
function sellerTally(paid) {
  const total=amountPaid(paid);
  return sellers.map(a=>{
    const rows=paid.filter(r=>r.actor===a.name),sum=amountPaid(rows);
    return `<button type="button" class="seller-tally" data-cmd="sellerTotals" data-id="${esc(a.name)}">
      ${portrait(a)}<span class="total-line"><strong>${esc(a.name)}</strong><small>${saleCount(rows.length)}</small>
      <span class="share-line"><i style="width:${total?100*sum/total:0}%"></i></span></span>
      <b>${money(sum)}</b>${icon('chevron',18)}</button>`;
  }).join('');
}
function salesHero() {
  const rows=s.receipts.filter(r=>today(s,r.at));
  return `<section class="shop-sales"><button class="income" type="button" data-cmd="seeLedger" data-id="paid">
    <span>${icon('wallet')} Encaissé aujourd’hui</span>
    <strong>${digits(amountPaid(rows))} <small>FCFA</small></strong>
    <span>${saleCount(rows.length)} · Voir les factures ${icon('arrow',19)}</span></button>
    <h2>Par vendeur</h2>${sellerTally(rows)}</section>`;
}
function nextJobs() {
  const late=s.items.filter(p=>p.due&&p.due<=clock(s));
  const attention=[
    [openAlerts().length,'Alertes ouvertes','bell','nav','alerts',late.length?late.length+' en retard':'Vérifier'],
    [s.priceRequests.filter(r=>r.status==='En attente').length,'Remises','tag','requests','','Décider'],
    [s.loans.filter(l=>l.status==='Demandé').length,'Prêts','clip','reviewLoans','','Décider'],
    [s.items.filter(p=>p.status==='return').length,'Retours en vitrine','return','seeLedger','return','Vérifier'],
    [s.orders.filter(orderOpen).length,'Commandes','bag','nav','online','Suivre']
  ].filter(([n])=>n);
  if(!openAlerts().length&&late.length)attention.unshift([late.length,'Bijoux en retard','bell','lateItems','','Voir']);
  return `<section class="todo-list"><h2>À traiter</h2>${attention.length?attention.map(([n,label,ico,cmd,key,hint])=>
    `<button class="next-job job-${ico}" type="button" data-cmd="${cmd}" data-id="${key}">
      ${['bell','bag'].includes(ico)?illustration(ico==='bell'?'bell':'parcel'):`<span class="job-symbol">${icon(ico,23)}</span>`}<span><strong>${label}</strong><small>${hint}</small></span><b>${n}</b>${icon('chevron',18)}
    </button>`).join(''):empty('Tout est à jour','Aucune demande à traiter.')}</section>`;
}
const storeGroups=()=>({
  display:s.items.filter(p=>p.status==='display'),viewing:s.items.filter(p=>p.status==='viewing'),checkout:s.items.filter(p=>p.status==='checkout'),
  return:s.items.filter(p=>p.status==='return'),reserve:s.items.filter(p=>p.status==='reserve'),loan:s.items.filter(p=>p.status==='loan')
});
function shopMap() {
  const groups=storeGroups(), total=Object.values(groups).reduce((a,list)=>a+list.length,0);
  return `<section class="shop-map"><header><h2>Où sont les bijoux ?</h2>${btn(total+' non vendus','seeLedger',{id:'unsold',ico:'gem',style:'quiet'})}</header>
    <div class="location-list">${Object.entries(groups).filter(([k,list],i)=>i<3||list.length).map(([k,list])=>
    `<button type="button" class="tone-${k}" data-cmd="seeLedger" data-id="${k}">
      <span>${['display','viewing','checkout','return'].includes(k)?scene({display:'display',viewing:'out',checkout:'sent',return:'back'}[k]):icon(phases[k][1],25)}</span><strong>${list.length}</strong><span>${phases[k][0]}</span></button>`).join('')}</div></section>`;
}
function managerHome() {
  if(currentStep())return activityBoard();
  const widgets=s.prefs.widgets;
  return `<div class="dashboard-v7">${greeting('Bonjour, Amadou',stamp(),'<div class="actions">'+helpClip('manager')+btn('Profils de l’équipe','nav',{id:'profiles',ico:'users'})+'</div>')}
    <div class="shop-pair">${salesHero()}${nextJobs()}</div>
    ${widgets.includes('metrics')?shopMap():''}
    ${widgets.includes('activity')?recentEvents():''}
    ${widgets.includes('alerts')&&openAlerts().length?fold('Détail des alertes',openAlerts().slice(0,3).map(a=>alertCard(a,true)).join('')+nav('Toutes les alertes','alerts'),{ico:'bell'}):''}
    ${widgets.includes('sales')?fold('Ventes sur 7 jours',salesChart(),{ico:'chart'}):''}</div>`;
}
function stamp(){
  return icon('pin',16)+' '+esc(s.shop)+' · '+date(clock(s));
}
function adminHome() {
  const paid=s.receipts.filter(r=>today(s,r.at));
  const pending=(s.issues||[]).filter(i=>i.status==='Ouvert').length;
  return `<div class="dashboard-v7 admin-view">${greeting('Administration',stamp(),'<div class="actions">'+helpClip('admin')+(pending?btn(pending+' incidents','nav',{id:'settings',ico:'bell'}):'')+'</div>')}
    <div class="admin-glance">${[
      ['seeLedger','paid','Encaissé aujourd’hui',money(amountPaid(paid)),'wallet'],
      ['seeLedger','unsold','Non vendus',s.items.filter(p=>p.status!=='sold').length+' bijoux','gem'],
      ['todayEvents','','Journal du jour',events(s).filter(e=>today(s,e.at)).length+' actions','book']
    ].map(([cmd,id,label,value,ico])=>`<button type="button" data-cmd="${cmd}" data-id="${id}"><span>${icon(ico,24)}</span><span>${label}<strong>${value}</strong></span>${icon('chevron',19)}</button>`).join('')}</div>
    ${roster()}${recentEvents()}</div>`;
}
const illustration = (name, type='operations-art') => `<span class="${type}"><img src="./assets/op-${name}.webp" alt="" loading="lazy"></span>`;
function permissions(){
  const abilities={client:'Choisir les bijoux à essayer.',seller:'Scanner, vendre et demander une remise.',cashier:'Vérifier le bijou et faire payer.',manager:'Gérer le stock, les ventes et les remises.',admin:'Consulter les profils, le journal et régler les délais.'};
  return greeting('Qui peut faire quoi ?', 'Ouvrez un rôle pour voir ses rubriques.')+
    `<div class="role-rights">${Object.entries(perspectives).map(([key,p])=>{
      const persons=teamMembers.filter(a=>a.key===key);
      return `<details><summary>${persons[0]?portrait(persons[0]):rolePicture('client')}<span><strong>${p.label}</strong><small>${abilities[key]}</small></span>${icon('chevron')}</summary>
      <div>${(access[key]||[]).map(k=>`<span>${icon(moduleIcon(k),18)}${tabs[k]}${key==='admin'&&k==='clients'?' · lecture seule':''}</span>`).join('')||'<span>Catalogue</span>'}</div>
      ${key==='client'?'':`<footer>${persons.map(a=>staffLink(a,'Profil de '+a.name+' '+icon('arrow',18),'btn quiet')).join('')}</footer>`}</details>`;
    }).join('')}</div>`;
}
function staffHome() { return staffDashboard(); }
function alertCard(a, compact = false) {
  const p = find(s,a.item);
  const checkout=a.type==='Encaissement en attente';
  return `<article class="alert-card notice-card">${illustration(a.open?'bell':'receipt')}<div><strong>${esc(a.type)}</strong><p>${esc(p?.name)} · ${esc(a.item)}</p><small>${esc(a.actor)} · ${checkout?'Caisse':esc(a.counter)} · Échéance ${time(a.at)}</small>
    ${a.open?`<p class="notice-action">${checkout?'Vérifiez si le client a payé.':'Vérifiez où se trouve le bijou.'}</p>`:a.reason?`<p class="reason">${esc(a.reason)}</p>`:''}</div>
    ${a.open&&s.role==='manager'?btn('Vérifier','alertForm',{id:a.id,ico:'eye'}):!compact?badge(a.open?'À vérifier':'Traitée',a.open?'rose':'green'):''}</article>`;
}
function movementType(label) {
  if (/alerte|signalement/i.test(label)) return ['Attention','bell','notice'];
  if (/commande|réserv/i.test(label)) return ['Commande','parcel','order'];
  if (/vente encaissée|caisse|dépôt client|rachat/i.test(label)) return ['Caisse','receipt','cash'];
  if (/pointée|absence/i.test(label)) return ['Équipe',null,'team'];
  if (/vente notifiée|synchronisation/i.test(label)) return ['Passage','scan','transfer'];
  if (/comptage|réception|stock|prix/i.test(label)) return ['Stock','display','stock'];
  return ['Bijou','scan','jewel'];
}
function journalList(events) {
  return `<ol class="event-list movement-list">${events.map(e=>{
    const [label,art,tone]=movementType(e.label);
    return `<li class="movement-${tone}">${art?illustration(art):`<span class="tile">${icon('users',19)}</span>`}
      <div><span class="movement-kind">${label}</span><strong>${esc(e.label)}</strong><p>${esc(e.detail)}</p></div>
      <span class="event-meta"><time datetime="${new Date(e.at).toISOString()}">${time(e.at)}</time><small>${date(e.at)} · ${esc(e.actor)}</small></span></li>`;
  }).join('')}</ol>`;
}
function priceTag(value,label,old) {
  return `<div class="price-tag"><small>${esc(label)}</small><strong>${money(value)}</strong>${old>value?`<del>${money(old)}</del>`:''}</div>`;
}
function stock() {
  const normalize = x=>x.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const items=s.items.filter(p=>(filters.counter==='all'||p.counter===filters.counter)&&(filters.status==='all'||p.status===filters.status)&&normalize(p.name+' '+p.id+' '+p.type).includes(normalize(filters.search)));
  return sectionHead('Bijoux & stock','Chaque pièce, de la réception à la vente.',s.role==='manager'?btn('Réceptionner une pièce','stockAddForm',{ico:'plus',style:'primary'}):'')+
    `<div class="toolbar"><label class="search">${icon('search',18)}${input('search',filters.search,'type="search" data-filter="search" placeholder="Rechercher un bijou…" aria-label="Rechercher un bijou"')}</label>
    ${select('counter',[['all','Tous les emplacements'],...C,'Almadies'],filters.counter,'data-filter="counter" aria-label="Emplacement"')}
    ${select('status',[['all','Tous les statuts'],...Object.entries(itemStates).map(([k,v])=>[k,v[0]])],filters.status,'data-filter="status" aria-label="Statut"')}</div>
    <div id="stock-results" class="product-grid">${items.length?items.map(p=>`<article class="product-card">${thumb(p)}<div class="product-content"><div class="product-meta"><span>${esc(p.id)}</span>${state(p)}</div><h2>${esc(p.name)}</h2><p>${esc(p.counter)} · ${p.weight} g</p><div class="product-bottom"><strong>${money(p.price)}</strong>${btn('Fiche','piece',{id:p.id})}</div></div></article>`).join(''):empty('Aucun bijou trouvé','Modifiez la recherche ou les filtres.','search')}</div>`;
}
function discountButton(p) {
  const request=s.priceRequests.find(r=>r.item===p.id&&r.status==='En attente');
  const discount=request?`<span class="discount-status">${icon('clock',17)} Remise en attente · ${money(request.price)}</span>`
    :salePrice(p)>1?btn('Demander une remise','priceRequestForm',{id:p.id,visual:'tag',style:'discount-action'}):'';
  return discount;
}
function fold(title, body, { ico='grid', count, open=false } = {}) {
  return `<details class="work-fold" ${open?'open':''}><summary>${icon(ico,21)}<span>${esc(title)}</span>${count===undefined?'':badge(count)}${icon('chevron',19)}</summary>${body}</details>`;
}
let returnedId='', focusId='', stage='', ledgerStage='paid', ledgerSeller='', ledgerPeriod='';
const phases={reserve:['En réserve','box'],loan:['En prêt','clip'],
  chosen:['Choix du client','eye'], display:['En vitrine','window'], viewing:['En essai','gem'],
  return:['À remettre','return'], checkout:['En caisse','wallet'], scan:['À scanner','scan'],
  pay:['À encaisser','wallet'], paid:['Vendus','receipt'], unsold:['Non vendus','window']
};
function stageBar(groups,selected,cmd) {
  return `<div class="stage-bar" role="group" aria-label="Voir les bijoux par étape">${Object.entries(groups).map(([key,list])=>
    `<button type="button" class="stage-key tone-${key}" data-cmd="${cmd}" data-id="${key}" aria-pressed="${key===selected}">
      ${cmd==='taskStage'?scene({chosen:'photo',display:'display',viewing:'out',checkout:'sent',scan:'scan',pay:'pay',return:'back'}[key]):icon(phases[key][1],21)}<span>${phases[key][0]}${['viewing','checkout','scan','pay'].includes(key)&&list.some(p=>p.due<=clock(s))?'<small>En retard</small>':''}</span><b>${list.length}</b></button>`).join('')}</div>`;
}
const byDeadline=list=>list.sort((a,b)=>a.due-b.due);
function taskCard(p,key) {
  const step=currentStep(), till=page==='cashier'||s.role==='cashier', locked=s.role==='manager';
  let title,caption,main='',other='',art;
  const guidedReturn=key==='viewing'&&step?.action==='scan'&&step.data?.id===p.id;
  const action=(label,cmd,ico)=>{
    const visual={scan:key==='return'||key==='viewing'?'back':'out',notifyForm:'sent',verifyForm:'scan',payForm:'pay',handoff:'sent'}[cmd];
    return btn(label,cmd,{id:p.id,ico,visual,style:'bench-primary'+(visual==='back'?' return-action':'')});
  };
  if (key==='chosen'||key==='display') {
    title=key==='chosen'?'Le client veut essayer':returnedId===p.id?'Remis en vitrine':'Prêt à essayer';
    caption=s.shift?`Le scan lance les ${s.prefs.viewing} min d’essayage.`:'Commencez le service pour sortir le bijou.';
    main=s.shift?action('Scanner la sortie','scan','scan'):action('Commencer le service','shift','clock');
    other=btn('Demander un prêt','loanRequestForm',{id:p.id,ico:'clip',style:'quiet'});
    art='scan';
    if(!step&&returnedId===p.id){
      art='display';caption='Retour enregistré · '+p.counter;
      main=action('Terminer','doneReturn','check');other='';
    }
  } else if(key==='viewing') {
    title='Le client le prend ?';caption='';
    main=action('Oui · Envoyer en caisse','notifyForm','wallet');
    if(guidedReturn){
      title='Remettre en vitrine';caption=p.counter;
      main=action('Scanner le retour','scan','return');
    } else {
      other=btn('Non · Scanner le retour','scan',{id:p.id,visual:'back',style:'return-action'})+discountButton(p);
    }
  } else if(key==='return') {
    title='Remettre en vitrine';caption=p.route?.reason||'Vente annulée à la caisse.'; art='display';
    if(!till) main=action('Scanner le retour','scan','return');
  } else if(key==='checkout'||locked) {
    title=p.verified?'Paiement en attente':'Scan en attente';caption='Le caissier prend la suite.';
    if(!locked) {
      other=discountButton(p);
      if(studio==='explore') main=action('Voir côté caisse','handoff','arrow');
    }
  } else if(key==='scan'||key==='pay') {
    title=key==='scan'?'Vérifier le bijou':'Faire payer le client';caption='';
    main=key==='scan'?action('Scanner le bijou','verifyForm','scan'):action('Encaisser','payForm','wallet');
    other=btn('Annuler la vente','cancelForm',{id:p.id,style:'quiet'});
  }
  if(till&&s.priceRequests.some(r=>r.item===p.id&&r.status==='En attente')) caption='Remise en attente · prix actuel affiché.';
  const help=key==='chosen'||key==='display'?(returnedId===p.id?'done':s.shift?'out':'shift'):(locked?'checkout':key);
  const label=p.status==='checkout'?'À payer':'Prix du bijou';
  return `<article data-item="${esc(p.id)}" class="bench tone-${guidedReturn?'return':key}" aria-label="${esc(p.name)}">
    ${['viewing','checkout','return'].includes(p.status)||(p.route?.returnedAt&&!s.selected.includes(p.id))?saleRoute(p,false,false,guidedReturn):
      (s.shift&&returnedId!==p.id&&(!step||step.action==='scan'&&!s.demo.review))?saleRoute({...p,route:{},verified:false},false,true):''}
    <div class="bench-piece">${thumb(p)}<div><small>${esc(p.counter)} · ${esc(p.id)}</small><h3>${esc(p.name)}</h3>
      ${p.status==='checkout'||till?`<small class="sent-by">${memberByName(p.actor)?portrait(memberByName(p.actor)):icon("users",17)} ${esc(p.actor)} · ${time(p.route?.sentAt||p.started)}</small>`:''}
      ${p.customer&&p.status==='checkout'?`<small>Client · ${esc(p.customer)}</small>`:''}
      ${priceTag(salePrice(p),label,p.status==='checkout'?p.price:undefined)}${step?'':helpClip(help)}</div></div>
    <div class="bench-action"><div class="bench-title">${art?illustration(art):''}<div><h3>${title}</h3>${caption?`<small>${esc(caption)}</small>`:''}</div></div>
      ${p.due?timer(p):''}${main}${other?`<div class="bench-other">${other}</div>`:''}</div>
  </article>`;
}
function taskFlow(groups,first) {
  const step=currentStep(), target=focusId||(stage?'':step?.data?.id);
  const keys=Object.keys(groups);
  const current=keys.find(k=>groups[k].some(p=>p.id===target)) || (keys.includes(stage)?stage:first);
  const list=groups[current], p=list.find(p=>p.id===target)||list[0];
  const picker=list.length>1?select('item',list.map(x=>[x.id,x.name+' · '+x.id+(x.due?(x.due<=clock(s)?' · en retard':' · '+time(x.due)):'')]),p.id,'class="pick-list" aria-label="Choisir le bijou" data-pick'):'';
  const stages=keys.map(key=>[key,phases[key][0]+' · '+groups[key].length]);
  const stagePicker=select('task-stage',stages,current,'aria-label="Étape des bijoux à afficher" data-task-stage');
  const menu=`<div class="task-switcher">${stageBar(groups,current,'taskStage')}
    <div class="task-selects">${stagePicker}${picker}</div></div>`;
  if(!p) return menu+empty('Aucun bijou · '+phases[current][0],current==='scan'?'Le vendeur envoie le bijou depuis le comptoir.':'',phases[current][1]);
  return menu+`<div class="focus-stack">${list.length>1?`<div class="piece-picker" role="group" aria-label="Choisir le bijou">
    ${list.map(x=>`<button type="button" data-cmd="taskPiece" data-id="${esc(x.id)}" aria-pressed="${p===x}">${thumb(x)}
      <span><strong>${esc(x.name)}</strong><small>${esc(x.id)}${x.due?' · '+(x.due<=clock(s)?'En retard':'avant '+time(x.due)):''}</small></span></button>`).join('')}</div>`:''}
    ${taskCard(p,current)}</div>`;
}
const chooseSeller=()=>select('seller',sellers.map(a=>[a.initials,a.name]),seller(s).initials,'data-seller aria-label="Changer de vendeur"');
function counter() {
  const own=s.items.filter(p=>p.actor===seller(s).name);
  const choices=s.items.filter(p=>p.status==='display'&&s.selectionShared&&s.selected.includes(p.id));
  const groups={
    ...(choices.length?{chosen:choices}:{}),
    display:s.items.filter(p=>p.status==='display'&&!choices.includes(p)),
    viewing:byDeadline(own.filter(p=>p.status==='viewing')),
    checkout:byDeadline(own.filter(p=>p.status==='checkout')),
    ...(own.some(p=>p.status==='return')?{return:own.filter(p=>p.status==='return')}:{})
  };
  const first=groups.return?'return':choices.length?'chosen':groups.viewing.length?'viewing':'display';
  const offline=s.offline?panel('Scans à envoyer',table(['Bijou','Action','Heure'],s.offlineScans.map(x=>[esc(x.id),esc(x.label),time(x.at)])),'',btn('Rétablir la connexion','connection',{ico:'wifi'})):'';
  return sectionHead('Comptoir','',`<div class="work-tools">
    ${studio?'':chooseSeller()}
    ${btn('Catalogue','chooseCatalog',{ico:'eye'})}
    ${s.shift?btn('Lecteur QR','scanForm',{ico:'scan'}):''}</div>`)+
    offline+taskFlow(groups,first)+fold('Mes ventes',saleRows(s.receipts.filter(r=>r.actor===seller(s).name)),{ico:'receipt',count:s.receipts.filter(r=>r.actor===seller(s).name).length})+
    fold('Prêts',loansPanel(),{ico:'clip',count:s.loans.length})+
    `<div class="counter-session">${badge(s.shift?'En service':'Hors service',s.shift?'green':'gray')}${s.shift?btn('Fin du service','shift',{ico:'clock',style:'quiet'}):nav('Mon pointage','team')}</div>`;
}
function choiceRail(selected){
  const n=selected.length,sent=s.selectionShared&&n>0,step=currentStep();
  // Keep the controls in the same place, even when the selection changes.
  const send=n>0&&!sent;
  const photos=n?selected.slice(0,2).map(p=>`<img src="./assets/${esc(p.image)}.webp" alt="">`).join(''):scene('photo');
  return `<div class="choice-rail ${n?'has-choice':''} ${sent?'sent-choice':''}">
    <span class="choice-count" role="status"><i>${n?icon('check',17):'1'}</i><span class="mini-photos">${photos}</span>
    ${n?(n===1?'1 bijou choisi':n+' bijoux choisis'):'Touchez une photo'}${!n&&!step?finger:''}</span>
    <span class="path-arrow" aria-hidden="true">${icon('arrow',21)}</span>
    ${send?`<button type="button" class="send-choice" data-cmd="sendSelection"><i>2</i>${portrait(seller(s))} Envoyer mon choix ${step?'':finger}</button>`:
      sent&&studio?`<button type="button" class="send-choice" data-cmd="${studio==='guided'?'continueRole':'exploreRole'}" data-id="seller">${portrait(seller(s))}<span>Envoyé · Voir côté vendeur</span>${icon('arrow',21)}</button>`:
      `<span class="next-choice"><i>${sent?icon('check',17):'2'}</i>${portrait(seller(s))} ${sent?'Choix envoyé':'Envoyer au vendeur'}</span>`}
  </div>`;
}
function catalog(embedded = false) {
  const items=inShowcase(s,s.catalogCounter);
  const selected=items.filter(p=>s.selected.includes(p.id));
  const heading=embedded?'h2':'h1', main=embedded?'section':'main';
  return `<div class="catalog ${embedded?'catalog-embedded':''}"><header><div class="brand"><span class="brand-symbol">${icon('gem',22)}</span><span><strong>SEN GOLD</strong><small>${esc(s.catalogCounter)} · Démo</small></span></div>${embedded?'':btn('Retour vendeur','exitCatalogForm',{ico:'shield'})}</header><${main} ${embedded?'aria-label="Catalogue"':'id="main" tabindex="-1"'}><div class="choice-head"><${heading} class="catalog-title">${'Quels bijoux voulez-vous essayer ?'}</${heading}>${currentStep()?'':helpClip(s.selectionShared?'sent':selected.length?'send':'choose')}</div>${choiceRail(selected)}
    <div class="product-grid ${items.length===3?'three-jewels':''}">${items.map(p=>{
      const marked=selected.includes(p);
      return `<button type="button" class="jewel-choice" data-cmd="select" data-id="${esc(p.id)}" aria-pressed="${marked}" aria-label="${marked?'Retirer':'Essayer'} ${esc(p.name)}">
        <span class="jewel-visual" ><img src="./assets/${esc(p.image)}.webp" alt="" loading="lazy"><span class="jewel-toggle">${icon(marked?'check':'plus',23)}</span></span>
        <span class="jewel-info"><strong>${esc(p.name)}</strong><small>${esc(p.id)}</small>${s.prefs.prices?`<b>${money(p.price)}</b>`:''}<span>${marked?'Choisi':'Je veux essayer'}</span></span></button>`;
    }).join('')||empty('Rouvrez la vitrine depuis le comptoir pour charger des bijoux de démo.','','gem')}</div>
    </${main}></div>`;
}
function saleRoute(p, paid = false, before=false, plannedReturn=false) {
  const route=p.route || {};
  const origin=route.origin || p.counter || find(s,p.item)?.counter;
  const isReturn=!paid && (plannedReturn || p.status==='return' || (p.status==='display' && !!route.returnedAt));
  const sent=paid || Boolean(route.sentAt) || p.status==='checkout' || p.status==='return';
  const scanned=paid || !!p.verified || (isReturn && !!route.scannedAt);
  const current=before?'out':paid?null:isReturn?(route.returnedAt?null:'back'):!sent?'sent':!scanned?'scan':'pay';
  const steps=[
    { key:'out', label:before?'Scanner la sortie':'Sorti de la vitrine', icon:'window', location:origin, done:!before, at:before?null:route.outAt || (!sent?p.started:null) },
    { key:'sent', skipped:isReturn&&!sent, label:sent?'Envoyé en caisse':isReturn?'Non envoyé':'Envoyer en caisse', icon:'transfer', location:isReturn&&!sent?'':origin?origin+' → Caisse':'Vers la caisse', done:sent, conditional:!sent, at:route.sentAt || (sent&&!paid?p.started:null) },
    { key:'scan', label:scanned?'Scanné en caisse':isReturn?'Non scanné':'Scanner en caisse', icon:'scan', location:'Caisse', done:scanned, at:route.scannedAt, skipped:isReturn&&!scanned },
    ...(isReturn?[
      ...(route.cancelledAt?[{ key:'cancel', label:'Vente annulée', icon:'close', location:'Caisse', done:true, at:route.cancelledAt }]:[]),
      { key:'back', label:route.returnedAt?'Remis en vitrine':'Remettre en vitrine', icon:'return', location:sent&&origin?'Caisse → '+origin:origin||'Vers la vitrine', done:!!route.returnedAt, at:route.returnedAt },
    ]:[{ key:'pay', label:paid?'Payé':'Encaisser', icon:'wallet', location:'Caisse', done:paid, at:route.paidAt || p.at }]),
  ];
  return routeList(steps,current,'Trajet du bijou',isReturn?'has-return':'');
}
function routeList(steps,current,label,variant='') {
  return `<ol class="sale-route ${variant}" aria-label="${label}">
    ${steps.map((step,i)=>`<li class="route-step route-${step.key} ${step.done?'reached':step.skipped?'skipped':step.key===current?'next':'waiting'}" ${step.key===current?'aria-current="step"':''}>
      <span class="route-step-icon">${variant==='order-route'?icon(step.icon,24):scene(step.key)}<span class="route-step-check" aria-hidden="true">${step.done?icon('check',14):step.skipped?'–':i+1}</span></span>
      <span class="route-step-text">${step.done?'<span class="sr-only">Fait · </span>':''}<strong>${step.label}</strong>${step.location?`<small>${esc(step.location)}</small>`:''}
      ${step.at?`<time datetime="${new Date(step.at).toISOString()}">${time(step.at)}</time>`:''}
      ${step.key===current?`<span class="route-next">${step.conditional?'Si achat':'À faire'}</span>`:!step.done&&!step.skipped?'<span class="sr-only">En attente</span>':''}</span>
    </li>`).join('')}
  </ol>`;
}
function salesTable(records) {
  return table(['Facture','Bijou','Client','Paiement','Montant',''],records.map(r=>[
    `<strong>${r.id}</strong><small>${dateTime(r.at)}</small>`,esc(r.name),esc(r.customer),esc(r.method),money(r.amount),btn('Voir la facture','receipt',{id:r.id,ico:'receipt'})
  ]));
}
function cashier() {
  const back=s.items.filter(p=>p.status==='return'||(p.route?.cancelledAt&&p.route.returnedAt)).sort((a,b)=>(b.route?.cancelledAt||0)-(a.route?.cancelledAt||0));
  const queue=byDeadline(s.items.filter(p=>p.status==='checkout'));
  const groups={scan:queue.filter(p=>!p.verified),pay:queue.filter(p=>p.verified)};
  const step=currentStep();
  const last=s.receipts.find(r=>r.item===focusId);
  return sectionHead('Caisse','')+
    (last?`<div class="settled">${icon('check',20)} Payé · ${esc(last.name)} · ${money(last.amount)} ${studio==='explore'?btn('Voir côté gérant','toLedger',{id:last.actor,ico:'arrow',style:'quiet'}):btn('Facture','receipt',{id:last.id,ico:'receipt',style:'quiet'})}</div>`:'')+
    (queue.length?taskFlow(groups,queue[0].verified?'pay':'scan'):`<div class="clear-till">${illustration('receipt')}<div><h3>Caisse à jour</h3><p>Les bijoux envoyés par le vendeur arrivent ici.</p>
    ${!visit&&!step&&!last&&s.role==='cashier'?btn('Essayer un encaissement','startDemo',{id:'till',ico:'play',style:'signature'}):''}</div></div>`)+
    (back.length?fold('Retours à la vitrine',back.map(p=>`<article class="checkout-route-card"><h3>${esc(p.name)}</h3><p>${esc(p.id)} · ${esc(p.actor)}</p>${saleRoute(p)}</article>`).join(''),{ico:'return',count:back.length,open:back.some(p=>p.id===focusId)}):'')+
    fold('Factures',saleRows(s.receipts),{ico:'receipt',count:s.receipts.length})+
    fold('Autres opérations',`<div class="task-strip">${btn('Ajouter un dépôt ou un rachat','cashForm',{ico:'plus'})}</div>${cashHistory()}`,{ico:'wallet'});
}
function alerts() {
  if(currentScenario()===scenarios.loan) return loansPanel();
  if(currentScenario()===scenarios.alert){
    const p=find(s,'SG-002'), alert=s.alerts.find(a=>a.item===p.id);
    return panel('Bracelet Teranga',alert?alertCard(alert)+timer(p):`<div class="tracking">${productPreview(p)}${timer(p)}</div>`);
  }
  const relevant=s.alerts.filter(a=>s.role==='manager'||a.actor===seller(s).name);
  return sectionHead('Alertes','Vérifiez les pièces dont le délai est dépassé.')+
    panel('Alertes ouvertes',relevant.some(a=>a.open)?`<div class="alert-list">${relevant.filter(a=>a.open).map(a=>alertCard(a)).join('')}</div>`:empty('Aucune alerte ouverte','Les dépassements apparaîtront ici.','shield'))+
    panel('Alertes traitées',relevant.some(a=>!a.open)?`<div class="alert-list">${relevant.filter(a=>!a.open).map(a=>alertCard(a)).join('')}</div>`:empty('Aucune alerte traitée'))+
    (s.role==='manager'?loansPanel()+panel('Demandes de remise',priceApprovals()):'');
}
function priceApprovals() {
  return s.priceRequests.length?`<div class="discount-list">${s.priceRequests.map(r=>{
    const p=find(s,r.item);
    const current=r.original || (p&&salePrice(p));
    return `<article>${p?thumb(p):''}<div><strong>${esc(p?.name||r.item)}</strong><small>${esc(r.actor||p?.actor||'')} · ${esc(r.item)} · ${time(r.at)}</small></div>
      ${current?priceTag(current,'Prix de départ'):''}${priceTag(r.price,'Prix demandé')}
      ${r.status==='En attente'?`<div class="actions">${btn('Autoriser','priceApprove',{id:r.id,ico:'check',style:'scan-action'})}${btn('Refuser','priceReject',{id:r.id})}</div>`:badge(r.status,r.status==='Autorisée'?'green':'rose')}</article>`;
  }).join('')}</div>`:empty('Aucune demande de remise','','tag');
}
function loansPanel() {
  return panel('Prêts externes',table(['Pièce','Bénéficiaire','Demande','Statut','Action'],s.loans.map(l=>[
    `<strong>${esc(find(s,l.item)?.name)}</strong><small>${esc(l.item)}</small>`,`<strong>${esc(l.borrower)}</strong><small>${esc(l.note)}</small>`,
    `${esc(l.actor)}<small>${dateTime(l.at)}</small>`,badge(l.status,l.status==='Retourné'?'green':l.status==='Refusé'?'rose':'gold')+(l.decided?`<small>${esc(l.manager)} · ${dateTime(l.decided)}</small>`:''),
    l.status==='Demandé'&&s.role==='manager'?`<div class="actions">${btn('Autoriser','loanApprove',{id:l.id,style:'primary'})}${btn('Refuser','loanReject',{id:l.id})}</div>`:l.status==='Autorisé'?btn('Scanner le retour','loanReturnForm',{id:l.id,ico:'scan'}):l.returned?dateTime(l.returned):'—'
  ])),'Autorisation et retour de la pièce.');
}
function inventory() {
  return sectionHead('Inventaires','Comparez les pièces en vitrine avec les références scannées.',btn('Faire un comptage','countForm',{ico:'scan',style:'primary'}))+
    panel('Comptages par comptoir',table(['Comptoir','Session','Attendu / scanné','Manquants','Surplus','Résultat'],s.counts.map(c=>[
      `<strong>${esc(c.counter)}</strong><small>${dateTime(c.at)}</small>`,esc(c.period),`${c.expected.length} / ${c.scanned.length}`,esc(c.missing.join(', ')||'—'),esc(c.excess.join(', ')||'—'),
      c.missing.length||c.excess.length?badge('Écart','rose'):badge('Conforme','green')
    ])),'Comptages d’ouverture et de clôture')+
    (s.role==='manager'?panel('Dossiers précédents',table(['Date','Comptoir','Dossier'],s.cases.map(c=>[date(c.at),esc(c.counter),esc(c.note)]))):'');
}
function clients() {
  return sectionHead('Clients & fidélité','Retrouvez les achats, préférences et dépôts de chaque client.',s.role==='admin'?'':btn('Nouveau client','clientForm',{ico:'plus',style:'primary'}))+
    `<section class="client-grid">${s.clients.map(c=>`<article class="panel client-card"><span class="tile rose">${icon('users',24)}</span><h2>${esc(c.name)}</h2><p>${esc(c.phone)}</p><div class="client-foot">${badge(c.points.toLocaleString('fr-FR')+' pts','gold')}${btn('Voir la fiche','clientProfile',{id:c.id})}</div></article>`).join('')}</section>`;
}
function repairs() {
  return sectionHead('Réparations & SAV','Du dépôt du bijou à sa restitution.',btn('Nouveau dépôt','repairForm',{ico:'plus',style:'primary'}))+
    panel('Dossiers atelier',`<div class="repair-list">${s.repairs.map(r=>`<article class="item-row">${thumb(r)}<div class="item-desc"><strong>${esc(r.name)}</strong><small>${esc(r.id)} · ${esc(r.client)} · ${esc(r.item)}</small></div>
    ${badge(r.status,r.status==='Prête'?'green':r.status==='En atelier'?'gold':'gray')}<strong>${money(r.cost)}</strong>
    ${r.status!=='Restituée'?btn(r.status==='En atelier'?'Marquer prête':'Restituer','repairStep',{id:r.id,ico:'check'}):''}</article>`).join('')}</div>`);
}
function team() {
  const entries=s.role==='seller'?s.shifts.filter(x=>x.who===seller(s).name):s.shifts;
  return sectionHead('Équipe & RH','Badges de présence et suivi des absences.',s.role==='seller'?btn(s.shift?'Pointer le départ':'Pointer l’arrivée','shift',{ico:'clock',style:'primary'}):btn('Saisir une absence','absenceForm',{ico:'plus'}))+
    panel('Pointages',table(['Collaborateur','Mouvement','Date et heure'],entries.map(x=>[esc(x.who),badge(x.type,x.type==='Arrivée'?'green':'gray'),dateTime(x.at)])))+
    (s.role==='manager'?panel('Absences',table(['Collaborateur','Date','Motif'],s.absences.map(a=>[esc(a.who),esc(a.date),esc(a.note)])))+
    panel('Fiche de paie',`<div class="summary-line"><span>Fiche exemple · Fadel Diop · Novembre 2026</span>${btn('Voir la fiche','payslip',{ico:'receipt'})}</div>`):'');
}
function cashHistory() {
  return panel('Dépôts et rachats d’or',table(['Opération','Référence','Mouvement','Profil','Date'],s.cash.map(t=>[
    esc(t.type),esc(t.note),`${t.type==='Rachat d’or'?'−':'+'}${money(t.amount)}`,esc(t.actor),dateTime(t.at)
  ])));
}
function reports() {
  const revenue=s.receipts.reduce((sum,r)=>sum+r.amount,0);
  const deposits=s.cash.filter(x=>x.type==='Dépôt client').reduce((sum,r)=>sum+r.amount,0);
  const purchases=s.cash.filter(x=>x.type==='Rachat d’or').reduce((sum,r)=>sum+r.amount,0);
  const days=filters.period==='week'?7:30;
  const stats=sellers.map(a=>{
    const mine=e=>e.actor===a.name&&e.at>=clock(s)-days*86400000;
    const sales=s.receipts.filter(mine),events=s.journal.filter(mine);
    return [a.name,sales.length,money(amountPaid(sales)),events.filter(e=>e.label==='Sortie de vitrine').length+sales.filter(r=>r.example).length,events.filter(e=>e.label==='Retour en vitrine').length,s.alerts.filter(mine).length];
  });
  return sectionHead('Comptabilité','Suivez les mouvements créés pendant la simulation.',btn('Exporter pour Power BI','exportFinance',{ico:'download',style:'primary'}))+
    `<section class="metrics">${metric('Ventes',money(revenue),'trend','rose','Recettes encaissées')}${metric('Dépôts',money(deposits),'wallet','green','Acomptes clients')}${metric('Rachats d’or',money(purchases),'gem','gold','Décaissements')}${metric('Solde des mouvements',money(revenue+deposits-purchases),'receipt','blue','Ventes + dépôts − rachats')}</section>`+
    panel('Suivi par vendeur',table(['Vendeur','Ventes','Encaissé','Sorties','Retours','Alertes'],stats),'Opérations enregistrées',select('period',[['week','7 derniers jours'],['month','30 derniers jours']],filters.period,'data-filter="period" aria-label="Période du suivi"'))+
    panel('Journal des ventes',salesTable(s.receipts))+cashHistory();
}
function online() {
  const pieces=orderable(s), active=s.orders.filter(orderOpen), history=s.orders.filter(o=>!orderOpen(o));
  const counts=['À confirmer','Réservée','Prête'].map(status=>active.filter(o=>o.status===status).length);
  const guidedId=currentScenario()===scenarios.web?currentStep()?.data?.id:null;
  const priority=guidedId&&active.find(o=>o.id===guidedId);
  const otherOrders=priority?active.filter(o=>o!==priority):active;
  return (priority?orderCard(priority,'priority-order'):'')+`<section class="orders-hero">${illustration('parcel','order-hero-art')}<div><h1>Commandes</h1><p>De la demande au retrait en boutique.</p>
    ${btn('Simuler une commande','orderForm',{ico:'plus',style:'signature',attrs:pieces.length?'':'disabled'})}</div>
    <ul class="order-counts">${['À réserver','À préparer','Prêtes au retrait'].map((label,i)=>`<li><strong>${counts[i]}</strong><span>${label}</span></li>`).join('')}</ul></section>`+
    panel(priority?'Autres commandes en cours':'Commandes en cours',otherOrders.length?`<div class="checkout-routes">${otherOrders.map(o=>orderCard(o)).join('')}</div>`:empty('Aucune commande en cours','','bag'),
      '',!visit&&!active.length&&studio!=='guided'?btn('Voir une commande exemple','startDemo',{id:'web',ico:'play',style:'quiet'}):'')+
    fold('Commandes terminées',history.length?`<div class="checkout-routes">${history.map(o=>orderCard(o)).join('')}</div>`:empty('Aucune commande terminée'),{ico:'receipt',count:history.length,open:studio==='guided'&&history.some(o=>o.id===currentStep()?.data?.id)})+
    fold('Vitrine en ligne',`<div class="product-grid order-catalog">${pieces.map(p=>`<article class="product-card">${thumb(p)}<div class="product-content"><h2>${esc(p.name)}</h2><strong>${money(p.price)}</strong></div></article>`).join('')||empty('Aucun bijou disponible')}</div>`,{ico:'gem',count:pieces.length});
}
function orderCard(o, extraClass = '') {
  const p=find(s,o.item);
  const next={'À confirmer':['sent','Réserver le bijou'],'Réservée':['scan','Marquer prête'],'Prête':['pay','Confirmer le retrait']}[o.status];
  const cancelled=o.status==='Annulée', lastStatus=cancelled?o.previousStatus:o.status;
  const ready=lastStatus==='Prête'||lastStatus==='Retirée';
  const reserved=ready||lastStatus==='Réservée';
  const steps=[
    {key:'out',label:'Reçue',icon:'bag',location:'En ligne',done:true,at:o.at},
    {key:'sent',label:'Réservée',icon:'shield',location:'Boutique',done:reserved,at:o.reservedAt,skipped:cancelled&&!reserved},
    {key:'scan',label:'Prête',icon:'box',location:'Point de retrait',done:ready,at:o.readyAt,skipped:cancelled&&!ready},
    {key:cancelled?'cancel':'pay',label:cancelled?'Annulée':'Retirée',icon:cancelled?'close':'check',location:'Boutique',done:cancelled||o.status==='Retirée',at:o.cancelledAt||o.collectedAt},
  ];
  return `<article class="checkout-route-card order-card ${extraClass}"><div class="checkout-route-head"><div class="order-customer">${p?thumb(p):''}<div><h3>${esc(p?.name||o.item)}</h3><p>${esc(o.id)} · ${esc(o.customer)}</p></div></div>
    ${badge({'Annulée':'Annulée','À confirmer':'À réserver','Réservée':'À préparer','Prête':'Prête au retrait','Retirée':'Retirée'}[o.status],cancelled?'rose':ready?'green':'blue')}</div>
    ${routeList(steps,next?.[0],'Parcours de la commande','order-route')}
    ${next?`<div class="actions checkout-route-actions">${btn(next[1],'orderStep',{id:o.id,ico:next[0]==='sent'?'shield':next[0]==='scan'?'box':'check',style:'primary'})}${btn('Annuler','orderCancelForm',{id:o.id,style:'quiet'})}</div>`:''}</article>`;
}
let member=null, memberPane='events', backPage='home', originSelector='', originScroll=0;
const freshLog=()=>({who:'',group:'',when:'all',query:'',limit:12});
let logView=freshLog(),globalLog=freshLog();
const nActions=n=>n+' action'+(n<=1?'':'s');
const personKey=k=>teamMembers.find(a=>a.initials===k);
const staffLink=(a,content,cls='')=>`<button type="button" class="${cls}" data-cmd="member" data-id="${a.initials}">${content}</button>`;
function roster(){
  const all=events(s);
  return `<section class="roster"><h2>Profils de l’équipe</h2><p>Choisissez une personne pour voir son historique.</p>
    <div class="member-tiles">${teamMembers.map(a=>{
      const n=all.filter(e=>e.actor===a.name&&today(s,e.at)).length;
      return staffLink(a,`${portrait(a)}<span><strong>${a.name}</strong><small>${a.role}</small></span>
        <span class="day-actions">${nActions(n)} aujourd’hui ${icon('chevron',16)}</span>`,'person-link person-'+a.initials);
    }).join('')}</div></section>`;
}
function recentEvents(){
  return `<section class="recent-log"><header><h2>Dernières actions</h2>${nav('Tout le journal','journal','arrow')}</header>${eventList(events(s).slice(0,4))}</section>`;
}
function itemHistory(id){
  if(!access[s.role].includes('journal'))return '';
  const entries=events(s).filter(e=>e.label==='Sélection catalogue envoyée'?
    e.detail.split(' · ')[0].split(', ').includes(id):e.detail.startsWith(id+' · '));
  return entries.length?`<div class="piece-history">${fold('Historique du bijou',eventList(entries,false,true),{ico:'book',count:entries.length})}</div>`:'';
}
function eventList(entries,personal=false,readonly=false){
  let last='';
  return `<ol class="timeline">${entries.map(e=>{
    const a=memberByName(e.actor),k=family(e.label),ico=families[k][1];
    const group=last===date(e.at)?'':`<div class="event-date">${today(s,e.at)?'Aujourd’hui · ':''}${date(e.at)}</div>`;
    last=date(e.at);
    const r=e.invoice&&s.receipts.find(r=>r.id===e.invoice);
    const p=find(s,e.detail.split(' · ')[0]);
    return `<li>${group}<div class="event-line">
      <time datetime="${new Date(e.at).toISOString()}" title="${dateTime(e.at)}">${time(e.at)}</time>
      <span class="event-symbol type-${k}">${icon(ico,19)}</span>
      <div><strong>${esc(e.label)}</strong><small>${esc(e.detail)}${e.example?' · Exemple':''}</small></div>
      ${!personal?(a?(readonly?`<span class="byline">${portrait(a)}${a.name}</span>`:staffLink(a,portrait(a)+a.name,'byline')):`<span class="byline">${icon(e.actor==='Système'?'settings':'eye',18)}${esc(e.actor)}</span>`):''}
      ${readonly?'':r?btn('Facture','receipt',{id:r.id,ico:'receipt',style:'quiet',attrs:`aria-label="Facture ${esc(r.id)}"`}):p?btn('Bijou','trackItem',{id:p.id,ico:'gem',style:'quiet',attrs:`aria-label="Bijou ${esc(p.name)} · état actuel"`}):''}
      </div></li>`;
  }).join('')}</ol>`;
}
const filteredLog=()=>filterEvents(s,logView);
const scopePeriod=()=>select('when',[['all','Toutes les dates'],['today','Aujourd’hui'],['week','7 derniers jours']],logView.when,'data-log="when" aria-label="Période"');
function logResults(personal){
  const rows=filteredLog();
  return `<div class="results-head"><strong role="status">${nActions(rows.length)}</strong>
    ${rows.length?btn('Exporter en CSV','exportJournal',{ico:'download',style:'quiet'}):''}</div>
    ${rows.length?eventList(rows.slice(0,logView.limit),personal):empty('Aucune action trouvée','Essayez une autre date ou effacez les filtres.','search')}
    ${rows.length>logView.limit?btn('Afficher la suite','moreLog',{ico:'plus'}):''}`;
}
function logPanel(personal=false){
  const names=[...new Set([...teamMembers.map(a=>a.name),...events(s).map(e=>e.actor)])];
  return `<section class="log-panel">
    <div class="log-tools">
      <label class="log-search">${icon('search',20)}<input type="search" data-log="query" value="${esc(logView.query)}" aria-label="Rechercher dans l’historique" placeholder="Bijou, code, action…"></label>
      ${personal?'':select('who',[['','Tout le monde'],...names],logView.who,'data-log="who" aria-label="Auteur"')}
      ${select('group',[['','Toutes les actions'],...Object.entries(families).map(([k,[label]])=>[k,label])],logView.group,'data-log="group" aria-label="Type d’action"')}
      ${scopePeriod()}${btn('Effacer les filtres','clearLog',{style:'quiet'})}
    </div>
    <div id="log-results">${logResults(personal)}</div></section>`;
}
function profiles(){
  if(!member)return greeting('Mon équipe',stamp())+roster()+recentEvents();
  const a=member,key=a.key;
  const all=events(s).filter(e=>e.actor===a.name);
  const checks=s.receipts.filter(r=>key==='cashier'?cashierOf(s,r)===a.name:r.actor===a.name);
  const onSale=['seller','cashier'].includes(key);
  const open=s.items.filter(p=>key==='cashier'?p.status==='checkout':p.actor===a.name&&['viewing','return','checkout'].includes(p.status));
  const options=[['events','Historique','book'],...(onSale?[['sales',key==='seller'?'Ventes':'Encaissements','receipt'],['open',key==='seller'?'En cours':'File de caisse','clock']]:[]),['rights','Accès','shield']];
  const list=checks.filter(r=>logView.when==='today'?today(s,r.at):logView.when==='week'?r.at>=clock(s)-7*86400000:true);
  const last=all[0], shift=s.shifts.find(e=>e.who===a.name);
  return `<div class="member-page person-${a.initials} ${currentStep()?'trace-person':''}">
    <div class="member-nav">${btn('Retour','memberBack',{ico:'back',style:'quiet'})}${select('person',teamMembers.map(m=>[m.initials,m.name]),a.initials,'data-person aria-label="Voir un autre profil"')}</div>
    <header class="bio">${portrait(a)}<div><span>${a.role}</span><h1>${a.name}</h1>${shift?badge(shift.type==='Arrivée'?'En service':'Hors service',shift.type==='Arrivée'?'green':'gray'):''}</div>
      <div class="latest"><small>Dernière action</small><strong>${last?esc(last.label):'Aucune action enregistrée'}</strong>${last?`<small>${dateTime(last.at)}</small>`:''}</div>
    </header>
    <div class="pane-nav" role="group" aria-label="Rubriques du profil">${options.map(([k,label,ico])=>btn(label,'memberPane',{id:k,ico,style:'quiet',attrs:`aria-pressed="${k===memberPane}"`})).join('')}</div>
    ${memberPane==='events'?logPanel(true):memberPane==='sales'?`<section class="invoices"><div class="results-head"><strong>${saleCount(list.length)} · ${money(amountPaid(list))}</strong>${scopePeriod()}</div>${saleRows(list)}</section>`:
    memberPane==='open'?stockRows(byDeadline(open)):
    `<section class="access-description"><h2>Espaces accessibles</h2><p>${perspectives[key].detail}</p>${studio==='explore'?btn('Essayer son rôle','asMember',{id:a.initials,ico:'eye',style:'signature'}):''}<ul>${access[key].map(k=>`<li>${icon(moduleIcon(k))}${tabs[k]}${key==='admin'&&k==='clients'?' · lecture seule':''}</li>`).join('')}</ul></section>`}
  </div>`;
}
function openMember(id,sales=false){
  if(!access[s.role].includes('profiles')||!personKey(id))return;
  if(page!=='profiles'||!member){
    backPage=page;originScroll=scrollY;
    originSelector=sales?'[data-cmd="sellerTotals"][data-id="'+personKey(id).name+'"]':'[data-cmd="member"][data-id="'+id+'"]';
    if(page==='journal')globalLog={...logView};
  }
  member=personKey(id);
  memberPane=sales?'sales':'events';
  logView={...freshLog(),who:member.name,when:sales?'today':'all'};
  go('profiles',true);
}
function journal(){
  return greeting('Journal d’activité','Retrouvez une action par personne, date ou bijou.')+logPanel();
}
function settings() {
  return sectionHead('Paramètres','Délai de présentation, caisse et affichage.')+
    panel('Traçabilité et tableau de bord',`<form class="inline-form" data-form="settings">
    <div class="form-grid">${field('Présentation · 5 à 8 min',input('viewing',s.prefs.viewing,'type="number" min="5" max="8" required'))}
    ${field('Encaissement · minutes',input('checkout',s.prefs.checkout,'type="number" min="1" max="60" required'))}
    ${field('Présentations simultanées',input('limit',s.prefs.limit,'type="number" min="1" max="10" required'))}</div>
    <label class="check-field"><input type="checkbox" name="prices" ${s.prefs.prices?'checked':''}> Afficher les prix dans le catalogue client</label>
    <fieldset><legend>Cartes de la vue d’ensemble</legend>${Object.entries({metrics:'Où sont les bijoux ?',sales:'Ventes sur 7 jours',alerts:'Détail des alertes',activity:'Dernières actions'}).map(([k,v])=>`<label class="check-field"><input type="checkbox" name="${k}" ${s.prefs.widgets.includes(k)?'checked':''}> ${v}</label>`).join('')}</fieldset>
    <button class="btn primary" type="submit">${icon('check',17)}Enregistrer</button><p class="form-error" role="alert"></p></form>`)+
    panel('Continuité et formation',`<div class="summary-line"><span>${badge(s.offline?'Hors ligne':'Connecté',s.offline?'gold':'green')} ${s.offlineScans.length} scan(s) en mémoire</span>${btn(s.offline?'Rétablir la connexion':'Simuler une coupure','connection',{ico:'wifi'})}${btn('Guide équipe','training',{ico:'book'})}${!visit&&studio!=='guided'?btn('Recharger les données fictives','resetConfirm',{ico:'settings',style:'quiet'}):''}</div>`)+
    panel('Risques et anomalies',table(['Dossier','Type','Description','Statut','Action'],(s.issues||[]).map(x=>[
      `<strong>${esc(x.title)}</strong><small>${x.id} · ${dateTime(x.at)}</small>`,esc(x.type),esc(x.note),badge(x.status,x.status==='Ouvert'?'rose':'green'),
      x.status==='Ouvert'?btn('Clôturer','issueClose',{id:x.id,ico:'check'}):'—'
    ])),'Suivi des incidents à partager avec l’équipe projet.',btn('Créer un signalement','issueForm',{ico:'plus'}));
}
const pages={'staff-profile':()=>staffPage('profile'),'staff-punch':()=>staffPage('punch'),'staff-time':()=>staffPage('time'),'staff-pay':()=>staffPage('pay'), 'client-detail':clientProfile,'pay-example':payslip,profiles,ledger:activityBoard,home:()=>s.role==='manager'?managerHome():s.role==='admin'?adminHome():staffHome(),stock,counter,cashier,alerts,clients,repairs,inventory,team,reports,online,journal,settings,permissions};

function modal(title, content, className = '') {
  endAudio();const alreadyOpen=dialog.open;
  if (!alreadyOpen) dialogTrigger=document.activeElement;
  dialog.className=className;
  dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="icon-btn" data-cmd="close" aria-label="Fermer">${icon('close')}</button></div>${content}`;
  if (!alreadyOpen) dialog.showModal();
  if(!matchMedia('(pointer:coarse)').matches) dialog.querySelector('input,select,textarea,[data-autofocus]')?.focus();
}
function form(title, action, content, { id='', submit='Enregistrer', preview='', help='' } = {}) {
  const piece=find(s,id);
  if(piece?.due&&['verify','pay','notify','priceRequest','cancel'].includes(action)) content=timer(piece)+content;
  modal(title,`<form data-form="${action}" data-id="${esc(id)}" class="modal-form ${preview?'with-preview':''}">
    ${preview}<div class="form-body">${help?`<p class="form-help">${esc(help)}</p>`:''}${content}<p class="form-error" role="alert"></p>
    <div class="actions modal-actions">${btn(action==='cancel'?'Garder la vente':'Annuler','close')}<button class="btn primary" type="submit">${esc(submit)}${['pay','notify','verify','loanReturn','loanRequest','priceRequest','scan','count'].includes(action)?finger:''}</button></div></div></form>`,preview?'wide':'');
  const step=currentStep();
  if (step?.action===action && (!id || id===step.data?.id)) {
    for (const [key,value] of Object.entries(step.data || {})) {
      if (typeof value!=='string') continue;
      const controls=dialog.querySelectorAll(`[name="${key}"]`);
      for (const control of controls) {
        if (control.type==='radio') control.checked=control.value===value;
        else control.value=value;
      }
    }
  }
  syncQuickChoices(dialog.querySelector('form'));
  if(matchMedia('(pointer:coarse)').matches&&(step||!['verify','scan','loanReturn'].includes(action)))return;
  if(action==='verify'){dialog.querySelector('[name=serial]').select();return;}
  dialog.querySelector('[data-initial-focus],input[type="radio"]:checked,input[type="radio"],.quick-choice')?.focus();
}
const productPreview = (p, photo = true) => `<aside class="product-preview">${photo?thumb(p):`<div class="product-preview-icon">${icon('gem',26)}</div>`}<div><strong>${esc(p.name)}</strong><small>${esc(p.id)} · ${esc(p.counter)}</small><b>${money(p.status==='checkout'?p.checkoutPrice:p.price)}</b></div></aside>`;
const numberInput = (name,val,min=1) => input(name,val,`type="number" min="${min}" step="1" required`);
const moneyField = (label,name,value) => field(label+' · FCFA',numberInput(name,value));
const reference = (name,val = '') => field('Code du bijou',input(name,val,'required autocomplete="off" autocapitalize="characters" placeholder="Ex. SG-001" data-initial-focus'));
const demoCode=(field,value,label=value)=>`<button type="button" class="quick-choice scan-demo" data-fill="${field}" data-value="${esc(value)}" aria-pressed="false">${field==='pin'?icon('shield',24):scene('scan')}<span>Code démo · ${esc(label)}</span>${finger}${icon('check',24)}</button>`;
function nextStockCode(){
  let i=1;
  while(find(s,'SG-'+String(i).padStart(3,'0')))i++;
  return 'SG-'+String(i).padStart(3,'0');
}
function counterScan(){
  const shown=root.querySelector('.bench')?.dataset.item;
  const valid=p=>p.status==='display'||(['viewing','return'].includes(p.status)&&p.actor===seller(s).name);
  const p=s.items.find(x=>x.id===shown&&valid(x))||s.items.find(valid);
  form('Scanner un bijou','scan',reference('serial')+(p?demoCode('serial',p.id,(p.status==='display'?'Sortie':'Retour')+' · '+p.name+' · '+p.id):''),{submit:'Valider',help:'Scannez le bijou ou touchez « Code démo ».'});
}
const shortcuts = (name, label, choices) => `<div class="quick-choices" role="group" aria-label="${esc(label)}">${choices.map(choice=>{
  const [title,value,extra]=Array.isArray(choice)?choice:[choice,choice];
  return `<button type="button" class="quick-choice" data-fill="${name}" data-value="${esc(value)}" ${extra===undefined?'':`data-phone="${esc(extra)}"`} aria-pressed="false">${icon('check',16)}<span>${esc(title)}</span></button>`;
}).join('')}</div>`;
function suggested(label, name, choices, attrs = 'required', value = '') {
  return `<div class="suggested-field">${field(label,input(name,value,attrs))}${shortcuts(name,'Choix rapides · '+label,choices)}</div>`;
}
function syncQuickChoices(form) {
  if(form.querySelector('.scan-demo'))form.querySelector('.form-error').textContent='';
  if(form.dataset.form==='verify'){
    const code=form.elements.serial;
    code.removeAttribute('aria-invalid');
    code.removeAttribute('aria-describedby');
  }
  for (const button of form.querySelectorAll('[data-fill]')) {
    const {fill,value,phone}=button.dataset;
    const entered=form.elements.namedItem(fill).value;
    const matches=(fill==='serial'?entered.trim().toUpperCase():entered)===value && (phone===undefined||form.elements.namedItem('phone').value===phone);
    button.setAttribute('aria-pressed',String(matches));
  }
  const output=form.querySelector('[data-original-price]');
  if (output) {
    const requested=form.elements.namedItem('price').valueAsNumber;
    const saving=Number(output.dataset.originalPrice)-requested;
    const label=saving>0&&requested>0?`Remise de ${money(saving)}`:'—';
    if (output.textContent!==label) output.textContent=label;
  }
}
function paymentOptions() {
  return `<fieldset class="payment-options"><legend>Comment le client paie ?</legend><div>${[['Espèces','pay'],['Wave','wave'],['Orange Money','orange'],['Carte','card']].map(([label,ico])=>
    `<label><input type="radio" name="method" value="${label}" required><span>${scene(ico)}${label}</span></label>`
  ).join('')}</div></fieldset>`;
}
const formActions = {
  scanForm:counterScan,
  exitCatalogForm:()=>form('Retour à l’espace vendeur','exitCatalog',field('Code vendeur',input('pin','','type="password" inputmode="numeric" required autocomplete="off" maxlength="4"'))+demoCode('pin','2468'),{submit:'Déverrouiller'}),
  notifyForm:(id,p)=>form('Envoyer en caisse','notify',
    `<details class="optional-fields" ${currentStep()?.action==='notify'?'open':''}><summary>Ajouter le client (facultatif)</summary>
      ${field('Nom du client',input('customer','','autocomplete="off"'))}${field('Téléphone',input('phone','','type="tel"'))}
      ${shortcuts('customer','Clients enregistrés',s.clients.slice(0,3).map(c=>[c.name,c.name,c.phone]))}</details>`,
    {id,submit:'Envoyer en caisse',preview:productPreview(p)}),
  verifyForm:(id,p)=>form('Scanner le bijou','verify',reference('serial')+demoCode('serial',p.id),{id,submit:'Vérifier',preview:productPreview(p),help:'Scannez le bijou que le client va payer.'}),
  payForm:(id,p)=>form('Encaisser','pay',paymentOptions(),{id,submit:'Encaisser et faire la facture',preview:productPreview(p),help:s.priceRequests.some(r=>r.item===p.id&&r.status==='En attente')?'La remise est en attente. Encaisser maintenant ferme la demande sans remise.':'Paiement fictif.'}),
  cancelForm:(id,p)=>form('Annuler la vente','cancel',suggested('Pourquoi ? (facultatif)','reason',['Le client a changé d’avis','Le prix ne convient pas','Paiement impossible'],''),{id,submit:'Annuler cette vente',preview:productPreview(p),help:'Le bijou devra retourner en vitrine.'}),
  alertForm:id=>form('Fermer l’alerte','reviewAlert',suggested('Que s’est-il passé ?','reason',['Bijou avec le client','Bijou retrouvé','Bijou vérifié au comptoir']),{id,submit:'Fermer l’alerte',help:'Touchez une réponse ou tapez la vôtre.'}),
  priceRequestForm:(id,p)=>{
    const price=salePrice(p);
    const examples=[5,10,15].map(percent=>['−'+percent+' %',Math.floor(price*(100-percent)/100)]).filter(preset=>preset[1]>0);
    form('Demander une remise','priceRequest',
      `<div class="discount-editor">${priceTag(price,'Prix actuel')}
      <div class="discount-options"><span>Choisissez une remise</span>${shortcuts('price','Choix de remise',examples)}</div>
      ${field('Prix proposé · FCFA',input('price','',`type="number" inputmode="numeric" min="1" max="${price-1}" step="1" required`))}
      <output class="discount-saving" data-original-price="${price}" aria-live="polite">—</output></div>`,
      {id,submit:'Envoyer à la gérance',preview:productPreview(p),help:'Choisissez un pourcentage ou tapez le prix proposé.'});
  },
  loanRequestForm:(id,p)=>form('Demander un prêt','loanRequest',field('À qui ?',input('borrower'))+suggested('Pourquoi ?','note',['Essayage','Événement','Séance photo']),{id,submit:'Envoyer la demande',preview:productPreview(p)}),
  loanReturnForm:id=>form('Scanner le retour du prêt','loanReturn',reference('serial')+demoCode('serial',s.loans.find(l=>l.id===id).item),{id,submit:'Confirmer le retour'}),
  stockAddForm:()=>form('Réceptionner une pièce','stockAdd',field('N° de série',input('id','','required minlength="3" maxlength="18" placeholder="SG-009"'))+demoCode('id',nextStockCode())+field('Nom du bijou',input('name'))+field('Type',select('type',['Bague','Bracelet','Collier','Boucles']))+moneyField('Prix','price','')+field('Poids (g)',input('weight','','type="number" min="0.1" step="0.1" required'))+field('Photo de démo',select('image',Object.entries(images)))+field('Emplacement',select('counter',C)),{submit:'Réceptionner et créer le QR'}),
  stockPriceForm:(id,p)=>form('Ajuster le prix','stockPrice',moneyField('Nouveau prix','price',p.price),{id,preview:productPreview(p),submit:'Enregistrer le nouveau prix'}),
  transferForm:(id,p)=>form('Déplacer le bijou','transfer',field('Nouvel emplacement',select('counter',C,p.counter))+field('Affectation',select('status',[['display','En vitrine'],['reserve','En réserve']],p.status)),{id,preview:productPreview(p),submit:'Enregistrer le mouvement'}),
  countForm:()=>form('Compter les pièces','count',field('Comptoir',select('counter',C,C[0],'data-count-counter'))+field('Session',select('period',['Ouverture','Clôture']))+
    `<div class="count-hint"></div>`+field('Références scannées','<textarea name="scanned" rows="4" placeholder="SG-001&#10;SG-002"></textarea>')+'<div class="count-demo"></div>',{submit:'Comparer et enregistrer',help:'Scannez les références, une par ligne, ou saisissez-les. Laissez vide si aucun bijou n’est présent.'}),
  clientForm:id=>{
    const c=s.clients.find(x=>x.id===id)||{};
    form(id?'Modifier le client':'Nouveau client','client',field('Nom',input('name',c.name))+field('Téléphone',input('phone',c.phone,'type="tel"'))+field('Préférences',input('pref',c.pref,''))+field('Liste de souhaits',input('wishlist',c.wishlist,'')),{id});
  },
  repairForm:()=>form('Ajouter une réparation','repair',suggested('Travail à faire','name',['Changer la taille','Nettoyer le bijou','Réparer le fermoir','Polir le bijou'])+field('Client',select('client',s.clients.map(c=>c.name)))+suggested('Bijou déposé','item',['Bague','Bracelet','Collier','Boucles'])+moneyField('Prix','cost','')+field('Photo de démo',select('image',Object.entries(images))),{submit:'Enregistrer la réparation'}),
  absenceForm:()=>form('Ajouter une absence','absence',field('Employé',select('who',[...sellers.map(a=>a.name),people.cashier.name]))+field('Date',input('date','','type="date" required'))+suggested('Pourquoi ?','note',['Maladie','Congé','Rendez-vous'])),
  issueForm:()=>form('Créer un signalement','issue',field('Titre',input('title'))+field('Type',select('type',['Anomalie','Risque']))+field('Description','<textarea name="note" required></textarea>')),
  cashForm:()=>form('Opération de caisse','cash',field('Opération',select('type',['Dépôt client','Rachat d’or']))+moneyField('Montant','amount','')+field('Client ou référence',input('note'))),
  orderForm:()=>form('Simuler une commande web','order',field('Bijou',selectItems('id',orderable(s)))+field('Client fictif',input('customer','Cheikh Sarr')),{submit:'Créer la commande'}),
  orderCancelForm:id=>form('Annuler la commande','orderCancel','',{id,help:'Le bijou réservé redevient disponible.',submit:'Confirmer l’annulation'}),
};
function piece(id) {
  const p=find(s,id);
  const qr=qrcode(0,'M');
  qr.addData(p.id); qr.make();
  const letters=`<div class="qr-label"><div aria-hidden="true">${qr.createSvgTag({cellSize:3,margin:9,scalable:true})}</div><div><strong>${esc(p.id)}</strong><small>Étiquette série · Sen Gold</small></div></div>`;
  modal(p.name,`<div class="detail-grid">${productPreview(p)}<div class="detail-data">${state(p)}
    <dl><dt>Catégorie</dt><dd>${esc(p.type)}</dd><dt>Poids</dt><dd>${p.weight} g</dd><dt>Emplacement</dt><dd>${esc(p.counter)}</dd></dl>
    ${letters}${btn('Imprimer l’étiquette','print',{ico:'receipt'})}
    ${s.role==='manager'?`<div class="actions">${['display','reserve'].includes(p.status)?btn('Déplacer','transferForm',{id}):''}${p.status!=='sold'?btn('Ajuster le prix','stockPriceForm',{id}):''}</div>`:''}
    ${p.prices.length?`<h3>Historique des prix</h3><ul class="plain-list">${p.prices.map(r=>`<li>${dateTime(r.at)} · ${money(r.from)} → ${money(r.to)}</li>`).join('')}</ul>`:''}</div></div>`,'wide label-print');
}
function receipt(id,celebrate=false) {
  const r=s.receipts.find(x=>x.id===id);
  if (!r) return;
  modal('Facture '+r.id,`${celebrate===true?`<div class="celebrate"><span>${icon('check',25)}</span><strong>Paiement reçu · ${money(r.amount)}</strong>${btn('Continuer','close',{ico:'arrow',style:'quiet'})}</div>`:''}<div class="receipt-route">${saleRoute(r,true)}</div><div class="print-sheet"><div class="invoice-title"><img width="54" height="54" class="invoice-logo" src="./assets/dalanda-logo.jpeg" alt="DALANDA"><div><strong>SEN GOLD</strong><small>${esc(s.shop)} · Facture de démonstration</small></div></div>
    <dl><dt>Émise le</dt><dd>${dateTime(r.at)}</dd><dt>Client</dt><dd>${esc(r.customer)}${r.phone?' · '+esc(r.phone):''}</dd><dt>Vendeur</dt><dd>${esc(r.actor)}</dd>${cashierOf(s,r)?`<dt>Caissier</dt><dd>${esc(cashierOf(s,r))}</dd>`:''}<dt>Paiement</dt><dd>${esc(r.method)} · simulé</dd></dl>
    ${table(['Référence','Désignation','Montant'],[[r.item,esc(r.name),money(r.amount)]])}<div class="invoice-total">Total encaissé <strong>${money(r.amount)}</strong></div></div>
    ${itemHistory(r.item)}<div class="modal-actions">${btn('Imprimer la facture','print',{ico:'receipt',style:'primary'})}</div>`,'wide');
}
function clientProfile() {
  const id=clientDetailId, c=s.clients.find(x=>x.id===id);
  if(!c)return sectionHead('Fiche client','',nav('Retour aux clients','clients','back'));
  const invoices=s.receipts.filter(r=>r.clientId===id), jobs=s.repairs.filter(r=>r.client===c.name), deposits=s.cash.filter(t=>t.type==='Dépôt client' && t.note.toLowerCase().includes(c.name.toLowerCase()));
  const history=[
    ...invoices.map(r=>({art:'receipt',kind:'Achat',title:r.name,amount:r.amount,at:r.at,ref:r.id})),
    ...jobs.map(r=>({art:'scan',kind:'Réparation',title:r.name,amount:r.cost,at:r.at,status:r.status})),
    ...deposits.map(r=>({art:'parcel',kind:'Dépôt',title:'Acompte versé',amount:r.amount,at:r.at})),
  ].sort((a,b)=>(b.at||0)-(a.at||0));
  return `<div class="personal-page">${nav('Retour aux clients','clients','back')}
    <section class="personal-hero"><span class="personal-symbol">${icon('users',29)}</span><div><p>Fiche client</p><h1>${esc(c.name)}</h1></div></section>
    <div class="panel client-history">
    <div class="client-overview"><div>${icon('users',23)}<span><small>Contact</small><strong>${esc(c.phone)||'Non renseigné'}</strong></span></div>
      <div>${icon('spark',23)}<span><small>Points fidélité</small><strong>${c.points.toLocaleString('fr-FR')}</strong></span></div>
      <div>${icon('bag',23)}<span><small>Achats</small><strong>${invoices.length}</strong></span></div></div>
    ${c.pref||c.wishlist?`<div class="client-interests">${c.pref?`<div>${icon('gem',18)}<span><small>Préférences</small>${esc(c.pref)}</span></div>`:''}${c.wishlist?`<div>${icon('eye',18)}<span><small>Bijou souhaité</small>${esc(c.wishlist)}</span></div>`:''}</div>`:''}
    <h3>Historique du client</h3>
    ${history.length?`<ol class="client-events">${history.map(e=>`<li>${illustration(e.art)}<div><small>${e.kind}${e.at?' · '+date(e.at):''}</small><strong>${esc(e.title)}</strong>${e.status?badge(e.status,e.status==='Prête'?'green':'gray'):''}</div>
      <div><strong>${money(e.amount)}</strong>${e.ref?btn('Voir la facture','receipt',{id:e.ref,ico:'receipt',style:'quiet'}):''}</div></li>`).join('')}</ol>`:empty('Aucun achat, dépôt ou réparation','','receipt')}
    <div class="actions">${s.role==='admin'?'':btn('Modifier la fiche','clientForm',{id,ico:'settings'})}</div></div></div>`;
}
function payslip(){
  return `<div class="personal-page" data-pay-print>${nav('Retour aux pointages','team','back')}
    <section class="personal-hero"><span class="personal-symbol">${icon('wallet',29)}</span>
    <div><p>Fadel Diop · Novembre 2026</p><h1>Fiche de paie exemple</h1></div>${btn('Imprimer','print',{ico:'receipt',style:'primary'})}</section>
    ${panel('Détail de la paie',table(['Élément','Montant'],[['Salaire brut',money(245000)],['Prime',money(15000)],['Retenues fictives','−'+money(25000)]])+
    `<div class="invoice-total">Net simulé <strong>${money(235000)}</strong></div>`)}
  </div>`;
}
function roles() {
  modal('Changer de profil',`<div class="role-list">${Object.entries(perspectives).map(([key,p])=>`<button data-cmd="role" data-id="${key}" class="role-card" type="button">${rolePicture(key)}<span><strong>${p.label}</strong><small>${p.detail}</small></span>${key===viewRole()?icon('check',20):''}</button>`).join('')}</div>`);
}
function chooseCatalog() {
  modal('Quelle vitrine montrer ?',`<div class="catalog-choice">${C.map(counter=>btn(counter,'enterCatalog',{id:counter,ico:'gem',style:'line-btn'})).join('')}</div>`);
}
function training() {
  modal('Guide de l’équipe',`<div class="training">${[
    ['scan','Vendeur','Pointez avec votre badge. Ouvrez le catalogue sur la tablette et scannez chaque sortie et retour.'],
    ['wallet','Caissier','Vérifiez la référence à la douchette, enregistrez le paiement et imprimez la facture.'],
    ['shield','Gérant','Suivez les alertes, validez les remises et prêts, comparez les comptages et exportez le journal.'],
    ['wifi','Matériel','Tablette, douchette QR en mode clavier, badge de pointage et micro-casque.'],
  ].map(([ico,title,txt])=>`<div><span class="tile rose">${icon(ico)}</span><span><strong>${title}</strong><p>${txt}</p></span></div>`).join('')}</div>`);
}
const currentScenario = () => studio==='guided' ? scenarios[s.demo?.id] : null;
function currentStep(){
  const step=currentScenario()?.steps[s.demo.index];
  if(!step||s.demo.id!=='sale')return step;
  const index=s.demo.index;
  if(index<2){
    const count=s.selected.length;
    return {...step,result:index===0?(count===1?'1 bijou choisi. Vous pouvez en ajouter.':count+' bijoux choisis. Vous pouvez en ajouter.'):(count===1?'1 bijou envoyé au vendeur.':count+' bijoux envoyés au vendeur.')};
  }
  const piece=find(s,s.demo.item||'SG-001');
  if(!piece)return step;
  const data={...step.data};
  if(data.id)data.id=piece.id;
  if(data.serial)data.serial=piece.id;
  const paid=s.receipts.find(r=>r.item===piece.id);
  return {...step,data,instruction:index===6&&paid?'Retrouvez '+paid.name+' dans les ventes par vendeur.':step.instruction,
    result:index===6&&paid?'Vente enregistrée pour '+paid.actor+' · '+money(paid.amount)+'.':step.result};
}
const viewRole = () => s.catalog?'client':s.role;
const rolePicture = key => key==='client'?'<span class="catalog-symbol">'+scene('photo')+'</span>':portrait(personFor(s,key));
// The active screen and the bijou's location are independent.
function saleJourney(p,plannedReturn=false){
  const picked=p&&s.selected.includes(p.id), shared=picked&&s.selectionShared;
  const status=p?.status, route=p?.route, returned=status==='display'&&!picked&&(route?.returnedAt||returnedId===p.id);
  const back=status==='return'||returned||plannedReturn;
  const phase=back?3:status==='sold'?6:status==='checkout'?(p.verified?5:4):status==='viewing'?3:shared?2:picked?1:0;
  const place=back?(returned?'Remis · '+p.counter:'Retour vers '+p.counter):status==='sold'?'Vendu · Payé':status==='checkout'?'En caisse · '+(p.verified?'Scanné':'À scanner'):status==='viewing'?'En essai · '+p.actor:p?.counter||'Choisissez un bijou';
  const steps=[
    ['photo','Choix'],['send','Envoi'],['out','Sortie'],back?['back','Retour']:['sent','Caisse'],
    ['scan','Scan'],back&&route?.cancelledAt?['cancel','Annulé']:['pay','Paiement'],['chart','Bilan'],['book','Journal']
  ];
  const icons=steps.map(([art,title],i)=>{
    let mark=i<phase?'done':i===phase?'now':'later';
    if(i<2&&phase>=3&&!route?.fromChoice&&s.demo?.id!=='sale')mark='skipped';
    if(back){
      if(i===3&&returned)mark='done';
      if(i===4)mark=route?.scannedAt?'done':'skipped';
      if(i===5)mark=route?.cancelledAt?'void':'skipped';
    }
    if(i>=6)mark='report';
    const sign=i>=6?icon(art,23):scene(art);
    return `<span class="way way-${art} ${mark}" ${mark==='now'?'aria-current="step"':''}><span class="way-icon">${sign}${mark==='done'?icon('check',14):''}</span>
      <span class="way-title">${title}</span><span class="sr-only">${({done:'fait',now:'à faire',skipped:'sans passage',later:'ensuite'})[mark]||''}</span></span>`;
  });
  return {p,place,back,returnFromCash:back&&Boolean(route?.sentAt||status==='return'),current:returned?null:['client','client','seller','seller','cashier','cashier','manager'][phase],
    groups:{client:icons[0]+icons[1],seller:icons[2]+icons[3],cashier:icons[4]+icons[5],manager:icons[6],admin:icons[7]}};
}
function currentJourney(surface){
  if(studio==='guided'){
    if(s.demo.id==='sale'){
      const id=s.demo.index<2?s.selected[0]:s.demo.item||'SG-001';
      return saleJourney(find(s,id));
    }
    if(s.demo.id==='alert')return saleJourney(find(s,'SG-002'),s.demo.index===3&&!s.demo.review);
    return ['till','trace'].includes(s.demo.id)?saleJourney(find(s,'SG-001')):null;
  }
  // Use the actual open work card, including when several pieces are waiting.
  const selected=find(s,focusId);
  const settled=page==='cashier'&&(['return','sold'].includes(selected?.status)||selected?.route?.returnedAt);
  const active=!settled&&surface.match(/<article data-item="([^"]+)" class="bench /)?.[1];
  const id=(s.catalog&&s.selected[0])||active||focusId||s.flowItem||s.selected[0];
  const p=find(s,id);
  if(p&&(['display','checkout','viewing','return'].includes(p.status)||s.receipts.some(r=>r.item===p.id)))return saleJourney(p);
  return (s.catalog||['counter','cashier'].includes(page))?saleJourney(null):null;
}
function roleRail(flow){
  const selected=viewRole(), guided=studio==='guided';
  const next=guided&&s.demo.review&&!s.demo.finished?currentScenario().steps[s.demo.index+1]:null;
  const suggested=guided?next?.role:flow?.p&&flow.current!==selected&&flow.current!=='client'?flow.current:null;
  const short={client:'Catalogue',seller:'Vente',cashier:'Caisse',manager:'Gérant',admin:'Admin.'};
  return `<nav class="role-rail ${flow?'journey':''} ${flow?.back?(flow.returnFromCash?'on-return':'return-direct'):''}" data-piece="${esc(flow?.p?.id||'')}" aria-label="${flow?'Parcours du bijou':'Espaces de démonstration'}">${Object.entries(perspectives).map(([key,p])=>{
    const on=selected===key, person=key==='client'?null:personFor(s,key);
    const forward=suggested===key;
    const cmd=!guided?'exploreRole':forward?'continueRole':on&&!s.demo.review&&flow?'actHere':'visitRole';
    const label=cmd==='continueRole'?'Suivant · '+next.title:cmd==='actHere'?currentStep().title:guided?'Voir cet espace':'Ouvrir la vue';
    const title=p.label+(person?.name?' · '+person.name:'')+' · '+label;
    return `<button type="button" data-cmd="${cmd}" data-id="${key}" class="${forward?'handover':''}" aria-pressed="${on}" title="${esc(title)}">
      <span class="who"><span class="role-face">${rolePicture(key)}</span>
      <span class="role-caption"><span>${p.label}</span><span>${short[key]}</span></span>
      ${forward?finger:''}</span><span class="sr-only">${esc((person?.name||'')+' · '+label)}</span>
      ${flow?`<span class="ways">${flow.groups[key]}</span>`:''}
    </button>`;
  }).join('')}</nav>`;
}
function locationStamp(flow){
  if(!flow)return '';
  const {p,place}=flow;
  return `<div class="location-stamp${flow.back?' location-return':''}" role="status">${p?`<img src="./assets/${esc(p.image)}.webp" alt=""><b>${esc(p.name)}<small>${esc(p.id)}</small></b>`:''}
    <span>${icon('pin',20)}${esc(place)}</span></div>`;
}
function visitBar(){
  const {index,finished,id}=visit.state.demo, scenario=scenarios[id];
  return `<aside class="visit-bar" aria-label="Retour au parcours guidé">
    <span><strong>Essai libre</strong> · Changements temporaires</span>
    <button type="button" class="btn signature" data-cmd="endVisit">${icon('return',19)}${finished?'Revoir le résultat':'Reprendre le guide · '+(index+1)+' / '+scenario.steps.length}</button>
  </aside>`;
}
function studioHeader(flow=null) {
  const hasAccount=studio!=='lobby'&&!s.catalog;
  const tools=(hasAccount?chatButton():'')+comfortButton()+
    (studio!=='lobby'?btn('Scénarios','guide',{ico:'grid',style:'studio-link'}):'')+
    btn(studio==='lobby'?'Quitter la démo':'Quitter','exitStudio',{ico:'close',style:'studio-link',attrs:'aria-label="Quitter la démo"'});
  return `<header class="studio-header">
    <div class="studio-brand"><div class="brand">${brand()}</div><span class="studio-tag">${icon('play',16)} Mode démo</span></div>
    ${locationStamp(flow)}
    <div class="actions studio-controls">${shopSelect()}${hasAccount?accountMenu():''}
      <div class="studio-actions-wide">${tools}</div>
      <details class="studio-actions-compact">
        <summary aria-label="Options de la démo">${icon('menu',18)}<span>Options</span></summary>
        <div class="studio-options">${tools}</div>
      </details>
    </div>
    ${studio==='lobby'?'':roleRail(flow)}
  </header>`;
}
function studioLobby() {
  const saved=readState(studioKey).demo;
  const resume=saved && !saved.finished && scenarios[saved.id];
  return `<div class="studio">${studioHeader()}<main id="main" tabindex="-1" class="studio-lobby">
    <section class="studio-intro"><div><h1>Une vente, <em>pas à pas.</em></h1><p>Suivez la main dorée. Touchez « Écouter » pour entendre la consigne.</p>
    <div class="actions"><button type="button" class="btn signature" data-cmd="startDemo" data-id="sale">${finger}<span>Essayer une vente</span></button>${btn('Essayer la caisse','startDemo',{id:'till',ico:'wallet',style:'line-btn'})}${btn('Qui a fait la vente ?','startDemo',{id:'trace',ico:'users',style:'line-btn'})}${btn('Essayer un chrono','startDemo',{id:'alert',ico:'clock',style:'line-btn'})}</div></div>
    <div class="studio-intro-image"><img src="./assets/salon.webp" alt="" fetchpriority="high"></div></section>
    ${resume?`<div class="resume-strip"><span>${esc(resume.title)} · Étape ${saved.index+1} sur ${resume.steps.length}</span>${btn('Reprendre la démo','resumeDemo',{ico:'play'})}</div>`:''}
    <section class="studio-roles"  aria-labelledby="roles-title"><div class="studio-section-head"><h2 id="roles-title">Essayer un rôle</h2></div>
      <div class="persona-grid">${Object.entries(perspectives).map(([key,p])=>`<button type="button" class="persona-card" data-cmd="explore" data-id="${key}"><span class="role-scene" aria-hidden="true">${rolePicture(key)}<span>${icon(p.icon,21)}</span></span><strong>${p.label} ${icon('arrow',18)}</strong><small>${p.detail}</small></button>`).join('')}</div></section>
    <div class="studio-scenarios">${fold('Autres démos',`<div class="scenario-grid">
    ${Object.entries(scenarios).filter(([key])=>!['alert','sale','till','trace'].includes(key)).map(([key,m])=>`<button type="button" class="route-card" data-cmd="startDemo" data-id="${key}"><span class="route-photo"><img src="./assets/${m.image}.webp" alt=""></span><span class="route-info"><span class="tile">${icon(m.icon,20)}</span><strong>${m.title}</strong><span class="route-meta">${m.steps.length} étapes <span>${icon('play',15)} Essayer</span></span></span></button>`).join('')}</div>`,{ico:'play'})}</div>
  </main></div>`;
}
function checkStep(step, action, data) {
  if (!step || step.action!==action || s.demo.review || viewRole()!==step.role) return false;
  if (step.data?.id && step.data.id!==String(data.id || '').trim().toUpperCase()) return false;
  if (action==='loanDecision') return data.approve===true;
  if (action==='settings') return Number(data.viewing)===7;
  if (action==='count') {
    const refs=[...new Set(data.scanned.toUpperCase().trim().split(/[\s,;]+/))].sort().join(' ');
    return data.counter==='Vitrine A' && data.period==='Clôture' && refs===step.data.scanned;
  }
  return true;
}
function walkthrough() {
  const m=currentScenario(), {index,review,finished}=s.demo, step=currentStep();
  const next=m.steps[index+1];
  const done=finished?m.steps.length:index+Number(review);
  return [`<aside class="walkthrough" aria-label="Guide du scénario">
    <div class="walkthrough-summary"><span class="walkthrough-icon">${icon(m.icon,24)}</span><h2>${m.title}</h2></div>
    <div class="progress-line"><progress max="${m.steps.length}" value="${done}" aria-label="Étapes terminées"></progress></div>
    <div class="step-card ${review || finished?'review':''}" id="guide-step" tabindex="-1">
      <div class="step-tools"><span class="step-kicker">${finished?'Parcours terminé':`Étape ${index+1} sur ${m.steps.length} · ${perspectives[step.role].label}`}</span>${btn('Écouter','listen',{ico:'speaker',style:'listen-btn',attrs:'aria-pressed="false"'})}</div>
      <h3>${finished?'Vous avez terminé.':step.title}</h3>
      ${finished?`<p>${step.result}</p><div class="step-actions">${btn('Retour aux démos','guide',{ico:'grid',style:'signature'})}${btn('Refaire cet essai','startDemo',{id:s.demo.id,ico:'play'})}</div>`:
      review?`<p class="step-result">${icon('check',18)}<span>${step.result}</span></p><div class="step-actions">${next?`<button class="btn signature next-role" data-cmd="advanceDemo" type="button">${rolePicture(next.role)}<span>Suivant<small>${next.title}</small></span>${icon('arrow',20)}</button>`:btn('Terminer','advanceDemo',{ico:'check',style:'signature'})}</div>`:
      `<p>${step.instruction}</p><div class="step-actions">${step.target?
        btn('Où toucher ?', 'jumpTarget',{ico:'eye',style:'quiet'}) :
        btn(step.cta,'nextDemo',{ico:step.action?'play':'check',style:'signature'})}</div>`}
    </div>
    </aside>`, `<div class="guide-extras">
    ${!finished&&!review&&step.target?`<details class="guide-map assist"><summary>Faire pour moi</summary>${btn(step.cta,'nextDemo',{ico:'play'})}</details>`:''}

    <details class="guide-map"><summary>Voir toutes les étapes</summary><ol class="step-list" aria-label="Étapes du parcours">${m.steps.map((entry,i)=>`<li class="${i===index&&!finished?'current':''} ${i<done?'done':''}" ${i===index&&!finished?'aria-current="step"':''}>
      <span class="step-num">${i<done?icon('check',15):i+1}</span><span><strong>${entry.title}</strong><small>${perspectives[entry.role].label}</small></span></li>`).join('')}</ol></details>
  </div>`];
}
function studioWorkspace() {
  const actor=viewRole(), view=perspectives[actor], guided=studio==='guided';
  if(!s.catalog&&isDetailPage(page)){
    return `<div class="studio">${studioHeader()}<main id="main" tabindex="-1" class="studio-work staff-full">${pages[page]()}</main></div>`;
  }
  const surface=s.catalog?catalog(true):pages[page]().replace(/<h1>/,'<h2 class="screen-title">').replace(/<\/h1>/,'</h2>');
  const flow=currentJourney(surface), [guide,extras]=guided?walkthrough():['',''];
  return `<div class="studio ${flow?'with-journey':''}">${studioHeader(flow)}<main id="main" tabindex="-1" class="studio-work">
  <h1 class="sr-only">${guided?'Parcours guidé · '+currentScenario().title:'Essayer un rôle'}</h1>
  ${visit?visitBar():''}
  <div class="studio-grid ${guided?'is-guided':''}">${guide}
    <section class="demo-screen" aria-label="Écran présenté">
      <div class="screen-line"><div class="screen-top"><div>${rolePicture(actor)}<div><h2>Vue ${view.label.toLowerCase()}</h2>${actor==='seller'?'':`<small>${actor==='client'?'Catalogue Sen Gold':personFor(s,actor).name}</small>`}</div>
      ${actor==='seller'?chooseSeller():''}</div>
      ${s.offline?badge('Hors ligne','gold'):''}</div>
      ${!s.catalog?exploreNavigation():''}</div>
      <div class="demo-surface">${surface}</div>
    </section>${extras}
  </div></main></div>`;
}
function exploreNavigation() {
  const common={ manager:['home','ledger','profiles','stock','alerts'], seller:['home','counter','stock','clients'], cashier:['home','cashier'], admin:['home','ledger','journal','permissions','settings'] };
  const main=common[s.role], more=access[s.role].filter(key=>!main.includes(key));
  const tab=key=>btn(tabs[key],'nav',{id:key,ico:moduleIcon(key),style:'screen-tab',attrs:page===key?'aria-current="page"':''});
  return select('module',[...main,...more].map(k=>[k,tabs[k]]),page,'data-module class="mobile-modules" aria-label="Choisir une rubrique"')+`<nav class="explore-modules" aria-label="Modules du profil">${main.map(tab).join('')}${more.length?`<details class="explore-more" ${more.includes(page)?'open':''}><summary>Plus de choix</summary><div>${more.map(tab).join('')}</div></details>`:''}</nav>`;
}
function csv(filename, headers, rows) {
  const quote=x=>{
    let value=String(x ?? '');
    if (typeof x==='string' && /^[\t\r\n ]*[=+@-]/.test(value)) value="'"+value;
    return '"'+value.replaceAll('"','""')+'"';
  };
  const url=URL.createObjectURL(new Blob(['\ufeff', [headers,...rows].map(r=>r.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url; a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportJournal() {
  csv('sen-gold-journal.csv',['Horodatage ISO','Profil','Événement','Détail'],filteredLog().map(x=>[new Date(x.at).toISOString(),x.actor,x.label,x.detail+(x.example?' · Exemple':'')]));
}
function exportFinance() {
  csv('sen-gold-mouvements-power-bi.csv',['Horodatage ISO','Type','Référence','Montant FCFA','Mode','Vendeur ou profil'],[
    ...s.receipts.map(r=>[new Date(r.at).toISOString(),'Vente',r.id,r.amount,r.method,r.actor]),
    ...s.cash.map(t=>[new Date(t.at).toISOString(),t.type,t.note,t.type==='Rachat d’or'?-t.amount:t.amount,'',t.actor]),
  ]);
}
const chatButton=()=>btn('Messagerie','chatOpen',{ico:'book',style:'chat-entry',attrs:'aria-label="Messagerie"'});
const modalActions={roles,chooseCatalog,training,piece,receipt,...formActions};
const signals={
  shift:'Pointage enregistré.', scan:'Scan enregistré.', notify:'Vente envoyée à la caisse.', verify:'Référence vérifiée.', pay:'Paiement simulé enregistré.',
  cancel:'Retour au comptoir demandé.', reviewAlert:'Alerte traitée.', loanRequest:'Demande de prêt envoyée.', loanDecision:'Décision enregistrée.',
  loanReturn:'Retour de prêt enregistré.', priceRequest:'Demande de remise envoyée.', priceDecision:'Décision enregistrée.',
  stockAdd:'Pièce réceptionnée.', stockPrice:'Historique du prix mis à jour.', transfer:'Mouvement enregistré.', count:'Comptage enregistré.',
  client:'Fiche client enregistrée.', repair:'Dépôt enregistré.', repairStep:'Dossier atelier mis à jour.', cash:'Opération enregistrée.',
  absence:'Absence enregistrée.', order:'Commande fictive créée.', orderStep:'Commande mise à jour.', orderCancel:'Commande annulée.', settings:'Paramètres enregistrés.',
  issue:'Signalement enregistré.', issueClose:'Signalement clôturé.',
  sendSelection:'Sélection transmise au vendeur.',
};
function render() {
  endAudio();
  const detailAllowed=isPersonal(page)||page==='client-detail'&&access[s.role].includes('clients')||page==='pay-example'&&s.role==='manager';
  if(!detailAllowed&&!access[s.role].includes(page))page=perspectives[s.role].page;
  root.innerHTML=studio==='lobby'?studioLobby():studio?studioWorkspace():s.catalog?catalog():shell(pages[page]());
  const picker=root.querySelector('.piece-picker');
  if(picker) {
    const selected=picker.querySelector('[aria-pressed=true]');
    picker.scrollLeft=selected.getBoundingClientRect().left-picker.getBoundingClientRect().left-6;
  }
  const step=currentStep();
  if (step?.target && !s.demo.review) {
    const selector=step.target==='select'?'.jewel-choice:not([aria-pressed=true])':step.target==='settings'?'[data-form="settings"] [type="submit"]':`[data-cmd="${step.target}"]${step.data?.id?`[data-id="${step.data.id}"]`:''}`;
    const target=root.querySelector(`.demo-surface ${selector}`);
    target?.classList.add('guide-target');
    for(let el=target?.parentElement;el;el=el.parentElement) if(el.tagName==='DETAILS') el.open=true;
  }
  const point=step?root.querySelector('.guide-target,.step-actions [data-cmd="nextDemo"],.step-actions [data-cmd="advanceDemo"]')
    :root.querySelector('.bench-primary:not([data-cmd="notifyForm"])');
  if(point && !root.querySelector('.role-rail .handover'))(point.querySelector('.jewel-visual')||point).insertAdjacentHTML('beforeend',finger);

}
function go(destination,keep=false,item='') {
  if(!keep){member=null;logView=freshLog();}
  if(!keep&&destination==='profiles'&&currentStep()?.person){
    member=personKey(currentStep().person);memberPane=member.key==='seller'?'sales':'events';
    logView.who=member.name; logView.query='SG-001';
  }
  if(!keep&&destination==='journal'){
    if(currentScenario()===scenarios.trace)logView.query='SG-001';
    if(currentScenario()===scenarios.alert)logView.query='SG-002';
  }
  returnedId='';focusId=item; stage=''; if(!keep){ledgerStage='paid';ledgerSeller='';ledgerPeriod='';}

  clearTimeout(toastTimer); toast.className='';
  page=destination; mobileMenu=false; render();
  window.scrollTo(0,0);
  const main=document.querySelector('#main');
  main?.classList.add('arrive');
  main?.focus({preventScroll:true});
}
function focusStep() {
  const step=document.querySelector('#guide-step');
  step?.focus({preventScroll:true});
  if(step)window.scrollTo(0,0);
}
function countHint() {
  const target=dialog.querySelector('.count-hint');
  if (!target) return;
  const counter=dialog.querySelector('[data-count-counter]').value;
  const expected=inShowcase(s,counter).map(p=>p.id);
  target.textContent=`${expected.length} bijou(x) en vitrine.`;
  const step=currentStep();
  const codes=step?.action==='count'&&step.data.counter===counter?step.data.scanned:expected.join('\n');
  const box=dialog.querySelector('.count-demo'),field=dialog.querySelector('[name=scanned]');
  if(box.querySelector('[data-value]')?.dataset.value===field.value)field.value='';
  box.innerHTML=demoCode('scanned',codes,counter);
  syncQuickChoices(field.form);
}
function apply(action, data = {}) {
  const step=currentStep();
  const sale=step&&s.demo.id==='sale';
  const index=s.demo?.index;
  const actualId=String(data.id||'').trim().toUpperCase();
  const pickedForSale=sale&&index===2&&!s.demo.review&&s.selected.includes(actualId)&&action==='scan';
  const matches=checkStep(step,action,data);
  const draft=structuredClone(s);
  act(draft,action,data);
  if(['scan','notify','verify','pay','cancel'].includes(action))draft.flowItem=String(data.id).trim().toUpperCase();
  if(['select','sendSelection'].includes(action))draft.flowItem=draft.selected[0]||'';
  if(action==='switchSeller')draft.flowItem='';
  if(matches||pickedForSale)draft.demo.review=true;
  if(sale&&index<2&&action==='select'){
    draft.demo.review=index===0&&draft.selected.length>0;
  }
  if(sale&&index<2&&action==='sendSelection'){
    draft.demo.index=1;
    draft.demo.item=draft.selected[0];
    draft.demo.review=true;
  }
  if(pickedForSale)draft.demo.item=actualId;
  s=draft; save();
}
function stateAction(action,data = {}) {
  apply(action,data);
  if(['scan','notify','verify','pay','cancel'].includes(action)) {
    stage=''; focusId=String(data.id).trim().toUpperCase();
  }
  returnedId=action==='scan'&&find(s,focusId)?.status==='display'?focusId:'';
  if(['exitCatalog','switchSeller'].includes(action)){stage='';focusId='';}
  if (dialog.open) dialog.close();
  render();
  if (!currentStep()&&signals[action]&&!['scan','notify','verify','pay','sendSelection'].includes(action)) notify(signals[action]);
  if (studio!=='guided'&&['scan','notify','verify','cancel'].includes(action)) {
    const next=root.querySelector('.bench-primary')||root.querySelector('.bench h3,.clear-till h3');
    if(next){ if(next.matches('h3'))next.tabIndex=-1; next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'}); }
  }
  if (['scan','verify','notify'].includes(action)) root.querySelector('.bench')?.classList.add('success-'+action);
  if (action==='pay') receipt(s.receipts[0].id,true);
  if (action==='stockAdd') piece(String(data.id).trim().toUpperCase());
  if (action==='connection') notify(s.offline?'Mode hors ligne simulé activé.':'Scans synchronisés.');
  if (studio==='guided' && !dialog.open && s.demo.review && action!=='select') focusStep();
}
function nextDemo() {
  const step=currentStep();
  if (!step || s.demo.review) return;
  if (step.action) {
    stateAction(step.action,step.data);
  } else {
    s.demo.review=true; save(); render(); focusStep();
  }
}
function setPerspective(key) {
  if (key==='client' && s.catalog) {
    if (studio!=='guided' && inShowcase(s,s.catalogCounter).length<3) act(s,'refreshCatalog');
    return;
  }
  if (s.catalog) act(s,'exitCatalog',{pin:'2468'});
  act(s,'role',{role:key==='client'?'seller':key});
  if (key==='client') {
    const selected=studio==='explore'?s.selected.filter(id=>find(s,id)?.status==='display'):[];
    const shared=s.selectionShared;
    act(s,'enterCatalog',{counter:selected.length?find(s,selected[0]).counter:C[0],refill:studio!=='guided'});
    if(selected.length){s.selected=selected;s.selectionShared=shared;}
  }
}
// Keep the guided state and DOM (including unsent fields) separate from a temporary trial.
function visitRole(key){
  endAudio();
  visit={state:s, screen:root.firstElementChild, item:currentStep().data?.id || s.selected[0] || '',
    ui:{page,focusId,returnedId,stage,member,memberPane,backPage,originSelector,originScroll,ledgerStage,ledgerSeller,ledgerPeriod,logView,globalLog,filters}};
  filters={...filters};
  s=structuredClone(s);
  s.demo=null;
  studio='explore';
  exploreRole(key);
}
function exploreRole(key){
  const item=root.querySelector('.role-rail')?.dataset.piece||visit?.item||s.flowItem||'';
  setPerspective(key);
  const p=find(s,item);
  if(key==='seller' && p && ['viewing','checkout','return'].includes(p.status) && p.actor!==seller(s).name){
    const owner=sellers.find(a=>a.name===p.actor);
    if(owner)act(s,'switchSeller',{id:owner.initials});
  }
  if(p)s.flowItem=p.id;
  save();
  go(perspectives[key].page,false,item);
  root.querySelector('.role-rail [aria-pressed=true]')?.focus({preventScroll:true});
}
function endVisit(){
  if(!visit)return;
  endAudio();
  clearTimeout(toastTimer);toast.className='';
  studio='guided';
  s=visit.state;
  ({page,focusId,returnedId,stage,member,memberPane,backPage,originSelector,originScroll,ledgerStage,ledgerSeller,ledgerPeriod,logView,globalLog,filters}=visit.ui);
  root.replaceChildren(visit.screen);
  visit=null;
  refreshTimers();
  window.scrollTo(0,0);
  focusStep();
}
function openStudio(mode, key) {
  visit=null;
  if (dialog.open) dialog.close();
  clearTimeout(toastTimer); toast.className='';
  studio=mode;
  history.replaceState(null,'',mode?'#demonstration':location.pathname+location.search);
  if (mode==='guided') {
    s=key ? fresh(branch) : readState(studioKey);
    if(key==='till'||key==='trace'){
      act(s,'role',{role:'seller'}); act(s,'scan',{id:'SG-001'});
      act(s,'notify',scenarios.sale.steps[3].data);
      if(key==='trace'){
        act(s,'role',{role:'cashier'});
        act(s,'verify',scenarios.sale.steps[4].data);act(s,'pay',scenarios.sale.steps[5].data);
      }
    }
    if (key) s.demo={id:key,index:0,review:false,finished:false};
    const step=currentStep();
    if (!step) { openStudio('lobby'); return; }
    setPerspective(step.role); save(); go(step.page); focusStep();
  } else if (mode==='explore') {
    s=readState(labKey); s.demo=null;
    const role=key || viewRole();
    setPerspective(role); save(); go(role==='client'?perspectives.client.page:'home');
  } else {
    s=readState(storageKey); s.demo=null; go('home');
  }
}
function advanceDemo() {
  const m=currentScenario();
  if (!m || !s.demo.review || s.demo.finished) return;
  if (s.demo.index===m.steps.length-1) {
    s.demo.finished=true; save(); render(); focusStep(); return;
  }
  s.demo.index++;
  s.demo.review=false;
  if(s.demo.id==='sale'){
    const piece=find(s,s.demo.item||s.selected[0]||'SG-001');
    if(s.demo.index===2&&piece)s.demo.item=piece.id;
    const route=piece?.route;
    const completed={2:piece?.status==='viewing'||piece?.status==='checkout'||piece?.status==='sold',
      3:piece?.status==='checkout'||piece?.status==='sold',4:piece?.verified||Boolean(route?.paidAt),5:piece?.status==='sold'};
    s.demo.review=Boolean(completed[s.demo.index]);
  }
  const step=currentStep();
  setPerspective(step.role); save(); go(step.page); focusStep();
}

const payDemo={FD:[245000,15000,25000],AS:[225000,12000,18000],MF:[260000,16000,22500],AN:[390000,25000,38500],OD:[430000,28000,42000]};
let staffMonth='';
const monthKey=at=>new Date(at).toISOString().slice(0,7);
const monthLabel=key=>new Intl.DateTimeFormat('fr-SN',{month:'long',year:'numeric',timeZone:'Africa/Dakar'}).format(Date.parse(key+'-01T00:00Z'));
const workedLabel=minutes=>Math.floor(minutes/60)+' h '+String(minutes%60).padStart(2,'0');
function personalShifts(person){
  const real=s.shifts.filter(x=>x.who===person.name);
  const sample=[];
  const base=new Date(clock(s));
  const months=[Date.UTC(base.getUTCFullYear(),base.getUTCMonth()-1,1),Date.UTC(base.getUTCFullYear(),base.getUTCMonth(),1)];
  for (const month of months) {
    const start=new Date(month);
    const limit=month===months[0]?new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate():Math.min(base.getUTCDate()-1,5);
    for(let day=1;day<=limit;day++){
      const at=month+(day-1)*86400000;
      if([0,6].includes(new Date(at).getUTCDay())||real.some(row=>date(row.at)===date(at)))continue;
      const delta=(day+person.initials.charCodeAt(0))%18;
      sample.push({type:'Arrivée',at:at+(9*60-delta)*60000,example:true},{type:'Départ',at:at+(17*60+delta)*60000,example:true});
    }
  }
  return [...real,...sample].sort((a,b)=>a.at-b.at);
}
function staffStats(person,month){
  const shifts=personalShifts(person), start=Date.parse(month+'-01T00:00Z');
  const d=new Date(start), end=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1);
  let arrival=null;
  const sessions=[];
  for(const entry of shifts){
    if(entry.type==='Arrivée')arrival=entry;
    else if(arrival&&entry.at>=arrival.at){
      const minutes=Math.floor((Math.min(end,entry.at)-Math.max(start,arrival.at))/60000);
      if(minutes>0)sessions.push({arrival,departure:entry,minutes});
      arrival=null;
    }
  }
  const active=s.shifts.filter(x=>x.who===person.name).sort((a,b)=>b.at-a.at)[0]?.type==='Arrivée';
  return {sessions,minutes:sessions.reduce((sum,r)=>sum+r.minutes,0),active,
    entries:shifts.filter(x=>monthKey(x.at)===month).reverse()};
}

const personalSections={
  profile:['Mon profil','users'],
  punch:['Mes pointages','clock'],
  time:['Mes heures du mois','calendar'],
  pay:['Ma paie','wallet']
};
let personalBack='home', clientDetailId='';
const isPersonal=key=>key.startsWith('staff-')&&Object.hasOwn(personalSections,key.slice(6));
const isDetailPage=key=>isPersonal(key)||['client-detail','pay-example'].includes(key);
function openPersonal(kind){
  if(!Object.hasOwn(personalSections,kind)||s.catalog)return;
  if(!isPersonal(page))personalBack=isDetailPage(page)?'home':page;
  go('staff-'+kind,true);
}
function personalNavigation(kind){
  return `<nav class="personal-nav" aria-label="Rubriques de mon compte">
    ${Object.entries(personalSections).map(([key,[label,ico]])=>btn(label,'staffOpen',{id:key,ico,style:'personal-tab',attrs:key===kind?'aria-current="page"':''})).join('')}
  </nav>`;
}
function staffPage(kind){
  const person=personFor(s);
  const currentMonth=monthKey(clock(s));
  const [title,ico]=personalSections[kind];
  staffMonth ||= currentMonth;
  const stats=staffStats(person,staffMonth);
  const status=stats.active?'Service en cours':'Hors service';
  const profile=kind==='profile';
  const monthChoices=[...new Set([currentMonth,...personalShifts(person).map(x=>monthKey(x.at))])].sort().reverse();
  const period=`<label class="staff-period"><span>Mois affiché</span>${select('staff-month',monthChoices.map(k=>[k,monthLabel(k)]),staffMonth,'data-staff-month')}</label>`;
  const punch=btn(stats.active?'Pointer le départ':'Pointer l’arrivée','staffPunch',{ico:'clock',style:'primary'});
  const hero=`<section class="personal-hero">${profile?portrait(person):`<span class="personal-symbol">${icon(ico,29)}</span>`}<div>
    <p>${esc(profile?s.shop:person.name+' · '+s.shop)}</p><h1>${esc(profile?person.name:title)}</h1>
    ${profile?`<p>${esc(person.role)}</p>`:''}</div>${profile?badge(status,stats.active?'green':'gray'):''}</section>`;
  let body;
  if(profile){
    const monthStats=staffStats(person,currentMonth);
    body=`<div class="personal-cards">
      ${metric('Poste',person.role,'users','blue','Profil de démonstration')}
      ${metric('Boutique',s.shop,'pin','gold','Boutique active')}
      ${metric('Ce mois-ci',workedLabel(monthStats.minutes),'clock','green',monthLabel(currentMonth))}
    </div>${panel('Mon compte',`<div class="staff-links">${btn('Voir mes pointages','staffOpen',{id:'punch',ico:'clock'})}${btn('Consulter ma paie','staffOpen',{id:'pay',ico:'wallet'})}</div>`)}`;
  } else if(kind==='pay'){
    const [gross,bonus,adjustment]=payDemo[person.initials];
    body=`<div class="staff-line">${period}${badge('Simulation','gold')}${btn('Imprimer','print',{ico:'receipt'})}</div>
      <div class="personal-cards">
        ${metric('Net simulé',money(gross+bonus-adjustment),'wallet','green',monthLabel(staffMonth))}
        ${metric('Heures clôturées',workedLabel(stats.minutes),'clock','blue','Selon les pointages du mois')}
      </div>
      ${panel('Détail de la paie',table(['Élément','Montant'],[['Salaire brut',money(gross)],['Prime',money(bonus)],['Retenues fictives','−'+money(adjustment)]]))}`;
  } else {
    const monthly=kind==='time';
    const rows=monthly?table(['Arrivée','Départ','Durée'],[...stats.sessions].reverse().map(r=>[dateTime(r.arrival.at),dateTime(r.departure.at),workedLabel(r.minutes)])):
      table(['Date et heure','Mouvement'],stats.entries.map(entry=>[dateTime(entry.at),esc(entry.type)+(entry.example?' · Exemple':'')]));
    body=`<div class="staff-line">${period}${punch}</div>
      <div class="personal-cards">
        ${metric('Heures clôturées',workedLabel(stats.minutes),'clock','blue',monthLabel(staffMonth))}
        ${metric('Services clôturés',String(stats.sessions.length),'calendar','gold',status)}
      </div>${panel(monthly?'Détail des services':'Historique des pointages',rows)}`;
  }
  return `<div class="personal-page" ${kind==='pay'?'data-pay-print':''}>${btn(studio==='guided'?'Retour au parcours':'Retour','staffBack',{ico:'back',style:'quiet personal-back'})}
    ${hero}${personalNavigation(kind)}${body}</div>`;
}
function accountMenu(){
  const person=personFor(s);
  return `<details class="account-menu"><summary aria-label="Compte de ${esc(person.name)}">${portrait(person)}<span>${esc(person.name.split(' ')[0])}</span>${icon('chevron',15)}</summary>
    <div class="account-options">
      ${btn('Mon accueil','nav',{id:'home',ico:'grid'})}
      ${btn('Mon profil','staffOpen',{id:'profile',ico:'users'})}
      ${btn('Mes pointages','staffOpen',{id:'punch',ico:'clock'})}
      ${btn('Mes heures du mois','staffOpen',{id:'time',ico:'calendar'})}
      ${btn('Ma paie','staffOpen',{id:'pay',ico:'wallet'})}
      ${btn('Changer de profil','roles',{ico:'users'})}
    </div></details>`;
}
const shopSelect=()=>`<label class="shop-select">${icon('pin',18)}${select('branch',Object.entries(shops),branch,'data-shop aria-label="Choisir la boutique"')}</label>`;
function staffDashboard(){
  const person=personFor(s), isSeller=s.role==='seller';
  const todayRows=s.receipts.filter(r=>today(s,r.at)&&(isSeller?r.actor===person.name:cashierOf(s,r)===person.name));
  const todo=s.items.filter(p=>isSeller?p.actor===person.name&&['viewing','return'].includes(p.status):p.status==='checkout');
  const status=staffStats(person,monthKey(clock(s)));
  return `<section class="staff-welcome">${portrait(person)}<div><p>${esc(s.shop)} · ${esc(person.role)}</p><h1>Bonjour, ${esc(person.name.split(' ')[0])}</h1></div>
    ${btn(isSeller?'Ouvrir la vente':'Ouvrir la caisse','nav',{id:isSeller?'counter':'cashier',ico:isSeller?'scan':'wallet',style:'signature'})}</section>
    <div class="staff-metrics">${metric(isSeller?'Mes ventes du jour':'Mes encaissements du jour',money(amountPaid(todayRows)),'wallet','green',saleCount(todayRows.length))}
    ${metric('À traiter',String(todo.length),'scan','blue',isSeller?'Essayages et retours':'Bijoux en caisse')}
    ${metric('Mes heures du mois',workedLabel(status.minutes),'clock','gold',status.active?'Service en cours':'Hors service')}</div>
    ${panel('Mon espace',`<div class="staff-links">${btn('Mes pointages','staffOpen',{id:'punch',ico:'clock'})}${btn('Mes heures du mois','staffOpen',{id:'time',ico:'calendar'})}${btn('Ma paie','staffOpen',{id:'pay',ico:'wallet'})}${btn('Messagerie','chatOpen',{ico:'book'})}</div>`) }
    ${panel(isSeller?'Mes dernières ventes':'Mes derniers encaissements',saleRows(s.receipts.filter(r=>isSeller?r.actor===person.name:cashierOf(s,r)===person.name).slice(0,5))) }`;
}
const staticPreview=location.hostname.endsWith('.github.io');
function previewMessages(room,from,message){
  const key='dalanda-preview-chat-'+room;
  const defaults=[
    {id:1,from:'AN',text:'Bonjour. Merci de confirmer la réception des bijoux en caisse.',at:Date.now()},
    {id:2,from:'MF',text:'Bien reçu. Je vous préviens dès que le paiement est enregistré.',at:Date.now()}
  ];
  const update=()=>{
    const messages=JSON.parse(localStorage.getItem(key))||defaults;
    if(!message)return messages;
    messages.push({id:crypto.randomUUID(),from,text:message,at:Date.now()});
    const recent=messages.slice(-200);
    localStorage.setItem(key,JSON.stringify(recent));
    return recent;
  };
  return navigator.locks?navigator.locks.request(key,update):update();
}

let chatVersion=0;
function chatOpen(){
  modal('Messagerie · '+s.shop,`<section class="shop-chat" data-chat-room="${branch}" data-chat-from="${personFor(s).initials}">
    ${staticPreview?'<p>Messagerie de démonstration · les échanges restent dans ce navigateur. Vous pouvez tester deux profils dans deux onglets.</p>':''}
    <div class="chat-log" role="log" aria-label="Messages de l’équipe"></div>
    <p class="chat-status" role="status">Chargement…</p>
    <div class="chat-replies">${['Bien reçu','Le bijou est en caisse','Pouvez-vous vérifier ?'].map(text=>btn(text,'chatReply',{id:text,ico:'book'})).join('')}</div>
    <form class="chat-compose"><label><span class="sr-only">Votre message</span><input name="text" required maxlength="600" placeholder="Votre message"></label><button class="btn signature" type="submit">${icon('arrow',17)} Envoyer</button></form>
  </section>`,'wide');
  refreshChat();
}
async function refreshChat(message){
  const chat=dialog.querySelector('.shop-chat');
  if(!dialog.open||!chat)return;
  const requestId=++chatVersion;
  const url='./api/chat/'+chat.dataset.chatRoom;
  const status=chat.querySelector('.chat-status');
  const list=chat.querySelector('.chat-log');
  try{
    let messages;
    if(staticPreview)messages=await previewMessages(chat.dataset.chatRoom,chat.dataset.chatFrom,message);
    else {
      const response=await fetch(url,message?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({from:chat.dataset.chatFrom,text:message})}:undefined);
      if(!response.ok)throw new Error();
      messages=await response.json();
    }
    if(!chat.isConnected||requestId!==chatVersion)return;
    const last=messages.at(-1)?.id;
    if(String(last)!==list.dataset.last){
      list.innerHTML=messages.map(m=>{
        const person=teamMembers.find(p=>p.initials===m.from);
        return `<article class="chat-message ${m.from===chat.dataset.chatFrom?'own':''}"><small>${esc(person?.name||'Équipe')} · ${time(m.at)}</small><p>${esc(m.text)}</p></article>`;
      }).join('');
      list.dataset.last=last;
      list.scrollTop=list.scrollHeight;
    }
    status.textContent='';
    if(message)chat.querySelector('form').reset();
  }catch{if(chat.isConnected&&requestId===chatVersion)status.textContent=message?'Envoi impossible. Réessayez.':'Messagerie indisponible.';}
}

appEvents();
function appEvents() {
  document.addEventListener('click',event=>{
    for(const menu of root.querySelectorAll('.account-menu[open],.studio-actions-compact[open]')){
      if(!menu.contains(event.target))menu.open=false;
    }
    const choice=event.target.closest('[data-fill]');
    if (choice) {
      const form=choice.closest('form'), {fill,value,phone}=choice.dataset;
      form.elements.namedItem(fill).value=value;
      if (phone!==undefined) { form.elements.namedItem('phone').value=phone; form.dataset.autoPhone=phone; }
      syncQuickChoices(form);
      return;
    }
    const control=event.target.closest('[data-cmd]');
    if (!control) return;
    const {cmd,id}=control.dataset;
    try {
      const openMenu=control.closest('.account-menu,.studio-actions-compact');
      if(openMenu){
        openMenu.open=false;
        openMenu.querySelector('summary')?.focus({preventScroll:true});
      }
      if (modalActions[cmd]) {
        modalActions[cmd](id,find(s,id)); countHint(); return;
      }
      switch (cmd) {
        case 'staffOpen': openPersonal(id); break;
        case 'staffBack': go(personalBack,true); break;
        case 'clientProfile': clientDetailId=id;go('client-detail',true);break;
        case 'payslip': go('pay-example',true);break;
        case 'staffPunch':
          apply('shift');render();notify('Pointage enregistré.');
          root.querySelector('[data-cmd=staffPunch]')?.focus({preventScroll:true});
          break;
        case 'chatOpen': chatOpen(); break;
        case 'chatReply': {
          const input=dialog.querySelector('.chat-compose [name=text]');
          input.value=id;input.focus();break;
        }
        case 'toLedger': setPerspective('manager'); save();go('ledger');ledgerSeller=id;render();root.querySelector('.staff-key[aria-pressed=true]')?.focus();break;
        case 'handoff': setPerspective('cashier');save();go('cashier');focusId=id;render();root.querySelector('.bench-primary')?.focus();break;
        case 'doneReturn':go('counter');break;
        case 'comfort': comfortDialog();break;
        case 'listen':listen(control);break;
        case 'sellerTotals':openMember(memberByName(id)?.initials,true);break;
        case 'seeLedger': ledgerPeriod='today';ledgerSeller='';ledgerStage=id;go('ledger',true);break;
        case 'todayEvents':logView={...freshLog(),when:'today'};go('journal',true);break;
        case 'member':openMember(id);break;
        case 'memberBack': {
          member=null;logView=globalLog;go(backPage,true);
          const back=root.querySelector(originSelector);
          if(back){if(back.closest('details'))back.closest('details').open=true;back.focus({preventScroll:true});window.scrollTo(0,originScroll);}break;
        }
        case 'asMember': {
          const a=personKey(id);
          if(studio!=='explore'||!a)break;
          setPerspective(a.key);
          if(a.key==='seller')act(s,'switchSeller',{id});
          save();go('home');break;
        }
        case 'memberPane':memberPane=id;render();break;
        case 'clearLog':logView={...freshLog(),who:page==='profiles'?member.name:''};render();break;
        case 'moreLog': {
          const n=logView.limit;logView.limit+=12;render();
          const line=root.querySelectorAll('.timeline li')[n];
          if(line){line.tabIndex=-1;line.focus();}break;
        }
        case 'taskStage': returnedId='';stage=id;focusId='';render();break;
        case 'taskPiece': returnedId='';focusId=id;s.flowItem=id;save();render();break;
        case 'ledgerStage': ledgerStage=id;ledgerSeller='';render();break;
        case 'ledgerSeller': ledgerSeller=id;render();break;
        case 'reviewLoans': modal('Prêts à vérifier',loansPanel(),'wide');break;
        case 'requests': modal('Remises à vérifier',priceApprovals(),'wide');break;
        case 'lateItems': modal('Bijoux en retard',stockRows(byDeadline(s.items.filter(p=>p.due&&p.due<=clock(s)))),'wide');break;
        case 'trackItem': {
          const p=find(s,id);
          const paid=s.receipts.find(r=>r.item===p.id);
          if(paid){receipt(paid.id);break;}
          modal('État actuel · '+liveLabel(p),`<div class="tracking">${productPreview(p)}${p.due?timer(p):''}
            ${['viewing','checkout','return'].includes(p.status)||p.route?.returnedAt?saleRoute(p):''}${itemHistory(id)}</div>`,'wide');break;
        }
        case 'nav': go(id); break;
        case 'menu': mobileMenu=!mobileMenu; render(); document.querySelector(mobileMenu?'#sidebar .drawer-head .icon-btn':'.hamburger')?.focus(); break;
        case 'close': dialog.close(); break;
        case 'role': setPerspective(id); save(); dialog.close(); go(id==='client'?perspectives.client.page:'home'); break;
        case 'print': window.print(); break;
        case 'exportJournal': exportJournal(); break;
        case 'exportFinance': exportFinance(); break;
        case 'guide': openStudio('lobby'); break;
        case 'explore': openStudio('explore',id); break;
        case 'continueRole': advanceDemo();break;
        case 'actHere':
          if(!s.catalog&&page!==currentStep().page)go(currentStep().page);
          const jump=root.querySelector('[data-cmd=jumpTarget]');
          if(jump)jump.click();
          else focusStep();
          break;
        case 'visitRole': visitRole(id); break;
        case 'endVisit': endVisit(); break;
        case 'exploreRole': exploreRole(id); break;
        case 'exitStudio': openStudio(''); break;
        case 'startDemo': openStudio('guided',id); break;
        case 'resumeDemo': openStudio('guided'); break;
        case 'nextDemo': nextDemo(); break;
        case 'advanceDemo': advanceDemo(); break;
        case 'jumpTarget': {
          if(!s.catalog&&page!==currentStep().page)go(currentStep().page);
          const target=root.querySelector('.guide-target');
          if (target) {
            for (let parent=target.parentElement; parent; parent=parent.parentElement) {
              if (parent.tagName==='DETAILS') parent.open=true;
            }
            target.focus({preventScroll:true});
            target.scrollIntoView({behavior:comfort.still||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
          } else notify('L’action est accessible depuis le guide.');
          break;
        }
        case 'returnStep': go(currentStep().page); focusStep(); break;
        case 'resetConfirm': modal('Réinitialiser la démo ?',`<p class="modal-note">Les données de démonstration de cet appareil seront rechargées.</p><div class="modal-actions">${btn('Annuler','close')}${btn('Réinitialiser','reset',{style:'primary'})}</div>`); break;
        case 'reset': s=fresh(branch); save(); dialog.close(); go('home'); notify('Données de démonstration rechargées.'); break;
        case 'enterCatalog': {
          stateAction(cmd,{counter:id,refill:studio!=='guided'});
          const heading=document.querySelector('.catalog-title');
          heading?.setAttribute('tabindex','-1'); heading?.focus(); break;
        }
        case 'loanApprove': case 'loanReject': stateAction('loanDecision',{id,approve:cmd==='loanApprove'}); break;
        case 'priceApprove': case 'priceReject': stateAction('priceDecision',{id,approve:cmd==='priceApprove'}); break;
        default: stateAction(cmd,{id}); break;
      }
      if (!dialog.open && !document.activeElement?.closest('#app') && !['nav','role','menu','startDemo','nextDemo','reset','close'].includes(cmd)) {
        [...root.querySelectorAll('[data-cmd]')].find(b=>b.dataset.cmd===cmd && b.dataset.id===id)?.focus();
      }
    } catch(error) { notify(error.message,'error'); }
  });
  document.addEventListener('submit',event=>{
    const compose=event.target.closest('.chat-compose');
    if(compose){
      event.preventDefault();
      const send=compose.querySelector('[type=submit]');
      send.disabled=true;
      refreshChat(compose.elements.text.value).finally(()=>{send.disabled=false;});
      return;
    }
    const target=event.target.closest('[data-form]');
    if (!target) return;
    event.preventDefault();
    const action=target.dataset.form;
    const values=Object.fromEntries(new FormData(target));
    if (target.dataset.id && !values.id) values.id=target.dataset.id;
    if (action==='scan') values.id=values.serial;
    try { stateAction(action,values); }
    catch(error) {
      const notice=target.querySelector('.form-error');
      if(action==='verify' && values.serial.trim().toUpperCase()!==values.id) {
        const code=target.elements.serial;
        notice.id='scan-error';
        notice.innerHTML=icon('close',19)+' Autre code. Scannez '+esc(values.id)+'.';
        code.setAttribute('aria-invalid','true');
        code.setAttribute('aria-describedby',notice.id);
        code.select();
      } else notice.textContent=error.message;
    }
  });
  document.addEventListener('change',event=>{
    if(event.target.hasAttribute('data-shop')){
      const previousRole=viewRole();
      branch=event.target.value;
      localStorage.setItem('dalanda-boutique',branch);
      staffMonth='';
      filters={search:'',counter:'all',status:'all',period:'week'};
      if(studio==='guided'||visit){openStudio('lobby');notify('Boutique active · '+shops[branch]);}
      else if(studio==='explore')openStudio('explore',previousRole);
      else if(studio==='lobby')openStudio('lobby');
      else {s=readState(storageKey);s.demo=null;setPerspective(previousRole);save();go('home');}
      return;
    }
    if(event.target.hasAttribute('data-staff-month')){
      staffMonth=event.target.value;
      render();
      root.querySelector('[data-staff-month]')?.focus({preventScroll:true});
      return;
    }
    if(event.target.hasAttribute('data-module')){go(event.target.value);return;}
    if(event.target.dataset.comfort){
      comfort[event.target.dataset.comfort]=event.target.checked;setComfort();localStorage.setItem(comfortKey,JSON.stringify(comfort));return;
    }
    if(event.target.hasAttribute('data-person')){openMember(event.target.value);root.querySelector('[data-person]').focus();return;}
    if(event.target.hasAttribute('data-stock-view')){ledgerStage=event.target.value;render();root.querySelector('[data-stock-view]').focus();return;}
    const logFilter=event.target.dataset.log;
    if(logFilter&&logFilter!=='query'){
      logView[logFilter]=event.target.value;logView.limit=12;render();root.querySelector('[data-log="'+logFilter+'"]').focus();return;
    }
    if(event.target.hasAttribute('data-task-stage')){
      returnedId='';stage=event.target.value;focusId='';render();
      root.querySelector('[data-task-stage]')?.focus({preventScroll:true});return;
    }
    if(event.target.hasAttribute('data-pick')){
      returnedId='';focusId=event.target.value;s.flowItem=focusId;save();render();root.querySelector('[data-pick]')?.focus();return;
    }
    if(event.target.hasAttribute('data-seller')) {
      stateAction('switchSeller',{id:event.target.value});root.querySelector('[data-seller]').focus();return;
    }
    if(event.target.hasAttribute('data-sales-period')){
      ledgerPeriod=event.target.value;render();root.querySelector('[data-sales-period]').focus();return;
    }
    const {filter,countCounter}=event.target.dataset;
    if (countCounter!==undefined) countHint();
    if (filter && filter!=='search') {
      filters[filter]=event.target.value; render(); root.querySelector(`[data-filter="${filter}"]`)?.focus();
    }
  });
  document.addEventListener('input',event=>{
    const form=event.target.closest('.modal-form');
    if (form) {
      const phone=form.elements.namedItem('phone');
      if (event.target.name==='phone') delete form.dataset.autoPhone;
      if (event.target.name==='customer' && form.dataset.autoPhone && phone.value===form.dataset.autoPhone) {
        phone.value=''; delete form.dataset.autoPhone;
      }
      syncQuickChoices(form);
    }
    if(event.target.dataset.log==='query'){
      logView.query=event.target.value;logView.limit=12;
      root.querySelector('#log-results').innerHTML=logResults(page==='profiles');return;
    }
    if (event.target.dataset.filter!=='search') return;
    filters.search=event.target.value;
    const template=document.createElement('template'); template.innerHTML=stock();
    root.querySelector('#stock-results').replaceWith(template.content.querySelector('#stock-results'));
  });
  dialog.addEventListener('close',()=>{
    if (!dialog.open) {
      dialog.replaceChildren();
      if (dialogTrigger?.isConnected){
        const trigger=dialogTrigger.getClientRects().length?dialogTrigger:dialogTrigger.closest('details')?.querySelector('summary');
        trigger?.focus({preventScroll:true});
      }
      else if (studio==='guided') focusStep();
      else if(!root.contains(document.activeElement)) document.querySelector('#main')?.focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!dialog.open){
      const menu=root.querySelector('.account-menu[open],.studio-actions-compact[open]');
      if(menu){menu.open=false;menu.querySelector('summary')?.focus();return;}
    }
    if (event.key==='Escape' && mobileMenu && !dialog.open) { mobileMenu=false; render(); root.querySelector('.hamburger')?.focus(); }
  });
  window.addEventListener('storage',event=>{
    if (!studio && event.key===shopKey(storageKey) && event.newValue) {
      s=JSON.parse(event.newValue); s.demo=null; if (dialog.open) dialog.close(); render();
    }
  });
  if (!studio && s.catalog && inShowcase(s,s.catalogCounter).length<3) {
    act(s,'refreshCatalog'); save();
  }
  render();
  setInterval(()=>{ if(!dialog.querySelector('.chat-compose button:disabled'))refreshChat(); },2000);
  setInterval(()=>{
    if (studio==='lobby') return;
    if (checkAlerts(s)) {
      save();
      const a=s.alerts[0], p=find(s,a.item);
      if (!s.catalog && (s.role==='seller'?a.actor===seller(s).name:s.role!=='cashier'||p.status==='checkout'))
        notify(p.name+' · délai dépassé '+(p.status==='checkout'?'en caisse.':'en essai.'));
      if (!s.catalog && !dialog.open && !document.activeElement?.closest('form') && !document.activeElement?.matches('input,select')) {
        const active=document.activeElement, folds=[...root.querySelectorAll('details')].map(d=>d.open);
        render();
        root.querySelectorAll('details').forEach((d,i)=>{ if(folds[i]) d.open=true; });
        if(active?.dataset.cmd) [...root.querySelectorAll('[data-cmd]')].find(e=>e.dataset.cmd===active.dataset.cmd&&e.dataset.id===active.dataset.id&&e.offsetWidth)?.focus({preventScroll:true});
      }
    }
    refreshTimers();
  },1000);
}
