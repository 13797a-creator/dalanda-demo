export const shops={plateau:'Dakar Plateau',almadies:'Dakar Almadies'};
export const people = {
  admin: { name: 'Ousmane Diallo', role: 'Administrateur', initials: 'OD' },
  manager: { name: 'Amadou Ndiaye', role: 'Gérant', initials: 'AN' },
  seller: { name: 'Fadel Diop', role: 'Vendeur', initials: 'FD' },
  cashier: { name: 'Moussa Fall', role: 'Caissier', initials: 'MF' },
};
export const sellers = [people.seller, { name:'Abdou Sow', initials:'AS', role:'Vendeur' }];
export const seller = s => sellers.find(a=>a.initials===s.seller) || sellers[0];
export const personFor = (s,key=s.role) => key==='seller'?seller(s):people[key];
export const itemStates = {
  display: ['En vitrine', 'green'], viewing: ['En présentation', 'gold'],
  checkout: ['À encaisser', 'blue'], return: ['À remettre en vitrine', 'rose'],
  sold: ['Vendue', 'gray'], loan: ['En prêt', 'blue'], reserve: ['En réserve', 'gray'],
};
const product = (id, name, type, price, weight, image, counter, status = 'display') =>
  ({ id, name, type, price, weight, image, counter, status, prices: [] });
const showcaseSamples = [
  ['Bague Émeraude','Bague',385000,5.8,'ring'],
  ['Bracelet Teranga','Bracelet',520000,9.4,'cuff'],
  ['Collier Ndar','Collier',645000,11.2,'necklace'],
  ['Créoles Saly','Boucles',172000,3.6,'earrings'],
  ['Solitaire Lumière','Bague',465000,5.2,'gem'],
];
const dateAt = (hour, minute) => Date.parse(`2026-12-06T${hour}:${minute}:00Z`);
export function fresh(branch='plateau') {
  const now = dateAt('10','00');
  return withExamples({
    role: 'manager', shop: shops[branch], branch, shift: true, offline: false, catalog: false,
    prefs: { viewing: 5, checkout: 15, limit: 3, prices: false, widgets: ['metrics','sales','alerts','activity'] },
    offset: now - Date.now(), selected: [], offlineScans: [], receipts: [], loans: [], counts: [],
    orders: [
      { id:'WEB-002', item:'SG-006', customer:'Cheikh Sarr', status:'À confirmer', at:dateAt('09','48') },
      { id:'WEB-001', item:'SG-008', customer:'Mariama Sow', status:'Réservée', at:dateAt('09','30'), reservedAt:dateAt('09','39') },
    ],
    cash: [], absences: [], priceRequests: [], issues: [], demo: null,
    items: [
      product('SG-001', 'Bague Émeraude', 'Bague', 385000, 5.8, 'ring', 'Vitrine A'),
      product('SG-002', 'Bracelet Teranga', 'Bracelet', 520000, 9.4, 'cuff', 'Vitrine A'),
      product('SG-003', 'Collier Ndar', 'Collier', 645000, 11.2, 'necklace', 'Vitrine A'),
      product('SG-004', 'Créoles Saly', 'Boucles', 172000, 3.6, 'earrings', 'Vitrine A'),
      product('SG-005', 'Solitaire Lumière', 'Bague', 465000, 5.2, 'gem', 'Vitrine B'),
      product('SG-006', 'Jonc Baobab', 'Bracelet', 495000, 8.1, 'cuff', 'Vitrine B'),
      { ...product('SG-007', 'Pendentif Élégance', 'Collier', 275000, 4.5, 'necklace', 'Vitrine B', 'viewing'), started: now - 360000, due: now - 60000, actor: 'Fadel Diop', alerted: 'viewing' },
      ...(branch==='almadies'?[product('ALM-009','Bague Océan','Bague',315000,4.7,'gem','Vitrine A')]:[]),
      product('SG-008', 'Alliance Safran', 'Bague', 245000, 4.2, 'gem', 'Vitrine B', 'reserve'),
    ],
    alerts: [{ id: 'AL-001', item: 'SG-007', type: 'Présentation dépassée', start: now - 360000, at: now - 60000, actor: 'Fadel Diop', counter: 'Vitrine B', open: true }],
    journal: [
      { at: dateAt('09','59'), actor: 'Système', label: 'Alerte déclenchée', detail: 'SG-007 · Présentation dépassée' },
      { at: dateAt('09','48'), actor: 'Amadou Ndiaye', label: 'Commande web simulée', detail: 'SG-006 · Jonc Baobab · WEB-002' },
      { at: dateAt('09','39'), actor: 'Amadou Ndiaye', label: 'Commande web réservée', detail: 'SG-008 · Alliance Safran · WEB-001' },
      { at: dateAt('09','12'), actor: 'Fadel Diop', label: 'Retour en vitrine', detail: 'SG-004 · Créoles Saly' },
      { at: dateAt('09','04'), actor: 'Amadou Ndiaye', label: 'Comptage d’ouverture', detail: 'Vitrine A · Comptage conforme' },
      { at: dateAt('08','55'), actor: 'Fadel Diop', label: 'Arrivée pointée', detail: 'Badge FD-01 · Dakar Plateau' },
    ],
    shifts: [{ who: 'Fadel Diop', type: 'Arrivée', at: dateAt('08','55') }, { who: 'Moussa Fall', type: 'Arrivée', at: dateAt('08','46') }],
    clients: [
      { id: 'CL-01', name: 'Aïssatou Ba', phone: '77 000 01 01', pref: 'Or jaune · bagues fines', wishlist: 'Bague Émeraude', points: 1240 },
      { id: 'CL-02', name: 'Mariama Sow', phone: '77 000 01 02', pref: 'Bracelets · 18 carats', wishlist: 'Bracelet Teranga', points: 680 },
      { id: 'CL-03', name: 'Ibrahima Kane', phone: '77 000 01 03', pref: 'Cadeaux · colliers', wishlist: 'Collier Ndar', points: 420 }
    ],
    repairs: [
      { id: 'SAV-01', name: 'Mise à taille', client: 'Aïssatou Ba', item: 'Bague en or', image: 'ring', cost: 18000, status: 'En atelier', at:dateAt('09','18') },
      { id: 'SAV-02', name: 'Polissage', client: 'Mariama Sow', item: 'Bracelet en or', image: 'cuff', cost: 12000, status: 'Prête', at:dateAt('09','21') },
    ],
    cases: [{ at: dateAt('09','00') - 9*86400000, counter: 'Vitrine B', note: 'Dossier fictif SG-INC-01 · Écart historique, pièce retrouvée après vérification.' }],
  });
}
// Item and invoice codes have their own namespace. Existing trials keep their own invoices.
export function withExamples(s) {
  if (!s.namesV2) {
    const renamed={'Fatou Diop':'Fadel Diop','Awa Sow':'Abdou Sow','Aminata Ndiaye':'Amadou Ndiaye'};
    for(const collection of [s.items,s.receipts,s.journal,s.shifts,s.loans,s.priceRequests,s.alerts,s.counts,s.absences,s.cash]){
      for(const row of collection||[])for(const field of ['actor','who','manager'])if(renamed[row[field]])row[field]=renamed[row[field]];
    }
    s.namesV2=true;
  }
  if (s.examplesAdded) return s;
  const rows=[
    ['Créoles Aïda','earrings',172000,0,'Wave','09','44','Boucles'],
    ['Bague Jardin','ring',385000,1,'Espèces','09','36','Bague'],
    ['Collier Ziguinchor','necklace',288000,0,'Carte','09','22','Collier']
  ];
  rows.forEach(([name,image,amount,n,method,h,m,type],i)=>{
    let item='SG-EX-'+(i+1);
    while(s.items.some(p=>p.id===item)) item+='X';
    if (s.branch==='almadies' && i===2) return;
    const actor=sellers[n].name, at=dateAt(h,m), origin=n?'Vitrine B':'Vitrine A';
    const route={origin,outAt:at-300000,sentAt:at-180000,scannedAt:at-60000,paidAt:at};
    s.items.push({...product(item,name,type,amount,4,image,origin,'sold'),actor,route});
    s.receipts.push({item,actor,route,at,amount,method,name,customer:'Client de passage',id:'EX-00'+(i+1),example:true});
  });
  s.shifts.push({who:sellers[1].name,type:'Arrivée',at:dateAt('08','45')});
  s.examplesAdded=true;
  return s;
}
export const clock = s => Date.now() + s.offset;
export const find = (s, id) => s.items.find(p => p.id === id);
export const inShowcase = (s,counter) => s.items.filter(p=>p.counter===counter && p.status==='display');
export const salePrice = p => p.status==='checkout'?p.checkoutPrice:p.price;
export const orderOpen = order => ['À confirmer','Réservée','Prête'].includes(order.status);
export const orderable = s => s.items.filter(p=>p.status==='display' && !s.orders.some(o=>o.item===p.id && orderOpen(o)));
const reservedForWeb = (s,id) => s.orders.find(o=>o.item===id && ['Réservée','Prête'].includes(o.status));
const is = (value, condition, message) => { if (!condition) throw new Error(message); return value; };
const item = (s, id) => { const p = find(s, String(id).trim().toUpperCase()); return is(p, p, 'Référence inconnue. Vérifiez le code de la pièce.'); };
const closeAlerts = (s, id, reason) => s.alerts.filter(a => a.item === id && a.open).forEach(a => Object.assign(a, { open: false, reason, closed: clock(s) }));
const log = (s, label, detail, at = clock(s), actor = personFor(s).name) => s.journal.unshift({ label, detail, actor, at });
const role = (s, name) => is(null, s.role === name, 'Cette action est réservée à un autre profil.');
const available = s => is(null, !s.offline, 'Rétablissez la connexion pour effectuer cette action.');
const choice = (value, options, msg) => is(value, options.includes(value), msg);
const text = (value, msg) => is(String(value || '').trim(), String(value || '').trim().length, msg);
const amount = value => is(Number(value), Number.isSafeInteger(Number(value)) && Number(value) > 0, 'Indiquez un montant positif en FCFA.');
const countId = (prefix, list) => `${prefix}-${String(list.length + 1).padStart(3, '0')}`;
function fillShowcase(s,counter,now) {
  const available=inShowcase(s,counter);
  const missing=Math.max(0,3-available.length);
  if (!missing) return;
  const images=new Set(available.map(p=>p.image));
  const ids=new Set(s.items.map(p=>p.id));
  let serial=s.items.filter(p=>p.demoSample).length;
  for (const sample of showcaseSamples.filter(row=>!images.has(row[4])).slice(0,missing)) {
    let id;
    do { id=`SG-DEMO-${String(++serial).padStart(3,'0')}`; } while (ids.has(id));
    s.items.push({...product(id,...sample,counter),demoSample:true});
  }
  log(s,'Vitrine de démo rechargée',`${counter} · ${missing} bijou(x) fictif(s)`,now,'Système');
}
export function checkAlerts(s) {
  let changed = false;
  for (const p of s.items) {
    if (!['viewing', 'checkout'].includes(p.status) || clock(s) < p.due || p.alerted === p.status) continue;
    if (s.offlineScans.some(scan=>scan.id===p.id)) continue;
    const type = p.status === 'viewing' ? 'Présentation dépassée' : 'Encaissement en attente';
    s.alerts.unshift({ id: countId('AL',s.alerts), item: p.id, type, start: p.started, at: p.due, actor: p.actor, counter: p.counter, open: true });
    p.alerted = p.status;
    log(s, 'Alerte déclenchée', `${p.id} · ${type}`, p.due, 'Système');
    changed = true;
  }
  return changed;
}
export function act(s, action, d = {}) {
  if (s.catalog && !['exitCatalog','select','sendSelection','refreshCatalog'].includes(action)) throw new Error('Quittez le mode client pour continuer.');
  const now = clock(s);
  const move = (p, status) => {
    if(['sold','display','return','loan','reserve'].includes(status)){
      for(const r of s.priceRequests.filter(r=>r.item===p.id&&r.status==='En attente')) Object.assign(r,{status:'Clôturée',decided:now});
    }
    Object.assign(p,{status,due:null,alerted:null});
  };
  const name = p => `${p.id} · ${p.name}`;
  switch (action) {
    case 'role':
      s.role = choice(d.role, Object.keys(people), 'Profil inconnu.');
      break;
    case 'switchSeller':
      role(s, 'seller');
      s.seller=choice(d.id,sellers.map(a=>a.initials),'Vendeur inconnue.');
      s.shift=s.shifts.find(a=>a.who===seller(s).name)?.type==='Arrivée';
      break;
    case 'shift': {
      const person=personFor(s);
      const arriving=s.shifts.filter(x=>x.who===person.name).sort((a,b)=>b.at-a.at)[0]?.type!=='Arrivée';
      if(s.role==='seller')s.shift=arriving;
      s.shifts.unshift({ who:person.name, type:arriving?'Arrivée':'Départ', at:now });
      log(s, arriving?'Arrivée pointée':'Départ pointé','Badge '+person.initials+'-01 · '+s.shop);
      break;
    }
    case 'enterCatalog':
      role(s, 'seller');
      s.catalogCounter=choice(d.counter,['Vitrine A','Vitrine B'],'Vitrine inconnue.');
      if (d.refill) fillShowcase(s,s.catalogCounter,now);
      s.catalog = true; s.selected = []; s.selectionShared = false;
      break;
    case 'exitCatalog':
      is(null, d.pin === '2468', 'Code incorrect.'); s.catalog = false;
      break;
    case 'refreshCatalog':
      is(null,s.catalog&&['Vitrine A','Vitrine B'].includes(s.catalogCounter),'Ouvrez une vitrine.');
      fillShowcase(s,s.catalogCounter,now); break;
    case 'select': {
      const p = item(s, d.id);
      is(null, s.catalog && p.status === 'display' && p.counter === s.catalogCounter, 'Pièce indisponible dans cette vitrine.');
      s.selected = s.selected.includes(p.id) ? s.selected.filter(id => id !== p.id) : [...s.selected, p.id];
      s.selectionShared = false;
      break;
    }
    case 'sendSelection':
      is(null, s.catalog && s.selected.length, 'Sélectionnez au moins une pièce.');
      s.selectionShared = true; log(s, 'Sélection catalogue envoyée',s.selected.join(', '),now,'Catalogue');
      break;
    case 'scan': {
      role(s, 'seller'); const p = item(s,d.id);
      const returning = ['viewing','return'].includes(p.status);
      is(null, returning || p.status === 'display', 'Ce statut ne permet pas un scan de vitrine.');
      if (!returning) {
        is(null, s.shift, 'Pointez votre arrivée avant de scanner une sortie.');
        is(null, s.items.filter(x => x.status === 'viewing' && x.actor === seller(s).name).length < s.prefs.limit, 'Limite de pièces en présentation atteinte.');
      }
      if (returning) is(null,p.actor===seller(s).name,'Retour à scanner par '+p.actor+'.');
      const fromChoice=s.selectionShared&&s.selected.includes(p.id);
      if (!returning) s.selected=s.selected.filter(id=>id!==p.id);
      const label = returning ? 'Retour en vitrine' : 'Sortie de vitrine';
      move(p, returning ? 'display' : 'viewing');
      if (returning) {
        closeAlerts(s,p.id,label);
        if (p.route) p.route.returnedAt=now;
      } else Object.assign(p, { due: now + 60000*s.prefs.viewing, started: now, actor: seller(s).name, route:{ origin:p.counter, outAt:now, fromChoice } });
      log(s, label, `${name(p)} · ${p.counter}`, now);
      if (s.offline) s.offlineScans.push({ id: p.id, label, at: now });
      break;
    }
    case 'notify': {
      role(s,'seller'); available(s); const p = item(s,d.id);
      is(null, p.status === 'viewing', 'Scannez d’abord la sortie.');
      is(null,p.actor===seller(s).name,'Vente à envoyer par '+p.actor+'.');
      p.route ??= { origin:p.counter, outAt:p.started };
      p.route.sentAt=now;
      closeAlerts(s,p.id,'Vente notifiée'); move(p,'checkout');
      Object.assign(p,{ due: now + 60000*s.prefs.checkout, started: now, customer: (d.customer || '').trim(), phone: (d.phone || '').trim(), checkoutPrice: p.price, verified: false });
      log(s,'Vente notifiée',name(p));
      break;
    }
    case 'verify': {
      role(s,'cashier'); available(s); const p = item(s,d.id);
      is(null,p.status === 'checkout' && item(s,d.serial).id === p.id,'Le scan doit correspondre à la notification de vente.');
      p.route ??= { origin:p.counter, sentAt:p.started };
      p.route.scannedAt=now;
      p.verified = true; log(s,'Pièce vérifiée en caisse',name(p)); break;
    }
    case 'pay': {
      role(s,'cashier'); available(s); const p = item(s,d.id);
      is(null,p.status === 'checkout' && p.verified,'Vérifiez la pièce avant d’encaisser.');
      const method = choice(d.method,['Espèces','Wave','Orange Money','Carte'],'Moyen de paiement inconnu.');
      const customer = p.customer || 'Client de passage';
      const client = s.clients.find(c => c.name.toLowerCase() === customer.toLowerCase() || (p.phone && c.phone === p.phone));
      const receipt = { id: countId('FAC',s.receipts.filter(r=>!r.example)), item: p.id, name: p.name, amount: p.checkoutPrice, cashier:personFor(s).name, method, customer, phone: p.phone, actor: p.actor, at: now, clientId: client?.id, route:{ ...p.route, origin:p.route?.origin || p.counter, sentAt:p.route?.sentAt || p.started, paidAt:now } };
      s.receipts.unshift(receipt);
      if (client) client.points += Math.floor(receipt.amount / 1000);
      closeAlerts(s,p.id,'Paiement enregistré'); move(p,'sold');
      log(s,'Vente encaissée',`${name(p)} · ${receipt.id}`); break;
    }
    case 'cancel': {
      role(s,'cashier'); const p = item(s,d.id);
      is(null,p.status === 'checkout','Aucun encaissement en attente pour cette pièce.');
      closeAlerts(s,p.id,'Client a renoncé'); move(p,'return'); p.verified = false;
      const reason=String(d.reason || '').trim();
      p.route ??= { origin:p.counter, sentAt:p.started };
      Object.assign(p.route,{ cancelledAt:now, reason });
      log(s,'Vente annulée',reason?`${name(p)} · ${reason}`:name(p)); break;
    }
    case 'reviewAlert': {
      role(s,'manager'); const a = s.alerts.find(x=>x.id===d.id && x.open);
      is(null,a,'Cette alerte est déjà traitée.');
      Object.assign(a,{ open:false, reason:text(d.reason,'Saisissez un motif.'), closed:now });
      log(s,'Alerte traitée',`${a.item} · ${a.reason}`); break;
    }
    case 'loanRequest': {
      role(s,'seller'); const p = item(s,d.id);
      is(null,p.status==='display' && !s.loans.some(l=>l.item===p.id && l.status==='Demandé'),'Pièce indisponible ou demande déjà ouverte.');
      s.loans.unshift({ id:countId('PRE',s.loans), item:p.id, borrower:text(d.borrower,'Renseignez le bénéficiaire.'), note:text(d.note,'Renseignez le motif.'), at:now, actor:seller(s).name, status:'Demandé' });
      log(s,'Prêt demandé',name(p)); break;
    }
    case 'loanDecision': {
      role(s,'manager'); const l = s.loans.find(x=>x.id===d.id && x.status==='Demandé');
      is(null,l,'Demande introuvable.'); const p = item(s,l.item);
      if (d.approve) { is(null,p.status==='display','La pièce doit être en vitrine.'); move(p,'loan'); }
      Object.assign(l,{ status:d.approve?'Autorisé':'Refusé', decided:now, manager:people.manager.name });
      log(s,`Prêt ${l.status.toLowerCase()}`,name(p)); break;
    }
    case 'loanReturn': {
      is(null,s.role!=='cashier','Le retour est réservé à la boutique.');
      const l = s.loans.find(x=>x.id===d.id && x.status==='Autorisé');
      is(null,l,'Aucun prêt en cours.'); const p = item(s,d.serial);
      is(null,p.id===l.item && p.status==='loan','La référence doit correspondre à la pièce prêtée.');
      l.status='Retourné'; l.returned=now; move(p,'display'); log(s,'Retour de prêt',name(p)); break;
    }
    case 'priceRequest': {
      is(null,item(s,d.id).status==='display'||item(s,d.id).actor===seller(s).name,'Demande réservée au vendeur du bijou.');
      role(s,'seller'); const p = item(s,d.id);
      is(null,['display','viewing','checkout'].includes(p.status),'Pièce indisponible.');
      const price=amount(d.price), original=salePrice(p);
      is(null,price<original,'Le nouveau prix doit être plus bas que le prix actuel.');
      is(null,!s.priceRequests.some(r=>r.item===p.id && r.status==='En attente'),'Une demande existe déjà.');
      s.priceRequests.unshift({ id:countId('PR',s.priceRequests), item:p.id, actor:seller(s).name, price, original, at:now, status:'En attente' });
      log(s,'Remise demandée',name(p)+' · '+price.toLocaleString('fr-FR')+' FCFA'); break;
    }
    case 'priceDecision': {
      role(s,'manager'); const r=s.priceRequests.find(x=>x.id===d.id && x.status==='En attente');
      is(null,r,'Demande introuvable.');
      const p=item(s,r.item);
      if (d.approve) {
        is(null,['display','viewing','checkout'].includes(p.status),'Pièce indisponible.');
        is(null,r.price<salePrice(p),'Le prix a changé. Refusez cette demande et demandez un nouveau prix.');
        if (p.status==='checkout') {
          p.checkoutPrice=r.price; p.verified=false;
          if (p.route) delete p.route.scannedAt;
        }
        else { p.prices.unshift({ from:p.price,to:r.price,at:now }); p.price=r.price; }
      }
      Object.assign(r,{status:d.approve?'Autorisée':'Refusée',decided:now}); log(s,'Remise '+r.status.toLowerCase(),name(p)+' · '+r.price.toLocaleString('fr-FR')+' FCFA');
      break;
    }
    case 'stockAdd': {
      role(s,'manager'); const id=text(d.id,'Saisissez une référence.').toUpperCase();
      is(null,/^[A-Z0-9-]{3,18}$/.test(id) && !find(s,id),'Choisissez une référence unique, de 3 à 18 caractères.');
      const weight=is(Number(d.weight),Number.isFinite(Number(d.weight)) && Number(d.weight)>0,'Indiquez le poids du bijou.');
      const p=product(id,text(d.name,'Saisissez un nom.'),d.type,amount(d.price),weight,d.image,d.counter,'reserve');
      s.items.unshift(p); log(s,'Réception en réserve',name(p)); break;
    }
    case 'stockPrice': {
      role(s,'manager'); const p=item(s,d.id); const cost=amount(d.price);
      p.prices.unshift({from:p.price,to:cost,at:now}); p.price=cost; log(s,'Prix ajusté',name(p)+' · '+cost.toLocaleString('fr-FR')+' FCFA'); break;
    }
    case 'transfer': {
      role(s,'manager'); const p=item(s,d.id);
      is(null,!reservedForWeb(s,p.id),'Ce bijou est réservé pour une commande web.');
      is(null,['reserve','display'].includes(p.status),'Cette pièce est engagée dans une opération.');
      p.counter=d.counter; move(p,d.counter==='Almadies'?'reserve':d.status); log(s,'Mouvement de stock',`${name(p)} · ${p.counter}`); break;
    }
    case 'count': {
      is(null,s.role!=='cashier','Le comptage est réservé à la boutique.');
      const expected=s.items.filter(p=>p.counter===d.counter && p.status==='display').map(p=>p.id);
      const scanned=[...new Set(d.scanned.trim().toUpperCase().split(/[\s,;]+/).filter(Boolean))];
      scanned.forEach(id=>item(s,id));
      const missing=expected.filter(id=>!scanned.includes(id));
      const excess=scanned.filter(id=>!expected.includes(id));
      s.counts.unshift({ at:now, counter:d.counter, period:d.period, expected, scanned, missing, excess, actor:personFor(s).name });
      log(s,'Comptage '+d.period.toLowerCase(),`${d.counter} · ${missing.length} manquant(s), ${excess.length} en surplus`); break;
    }
    case 'client': {
      is(null,['manager','seller'].includes(s.role),'Action réservée à la boutique.');
      const id=d.id || countId('CL',s.clients); const existing=s.clients.find(c=>c.id===id);
      const values={ name:text(d.name,'Indiquez un nom.'),phone:d.phone,pref:d.pref,wishlist:d.wishlist };
      if (existing) Object.assign(existing,values); else s.clients.unshift({id,...values,points:0});
      log(s,'Fiche client enregistrée',values.name); break;
    }
    case 'repair':
      is(null,s.role!=='cashier','Action réservée à la boutique.');
      s.repairs.unshift({ id:countId('SAV',s.repairs), name:text(d.name,'Indiquez un service.'),client:d.client,item:d.item,cost:amount(d.cost),image:d.image,status:'En atelier',at:now });
      log(s,'Dépôt SAV enregistré',s.repairs[0].id+' · '+d.name+' · '+d.client); break;
    case 'repairStep': {
      is(null,s.role!=='cashier','Action réservée à la boutique.'); const r=s.repairs.find(x=>x.id===d.id);
      is(null,r && r.status!=='Restituée','Dossier terminé.');
      r.status=r.status==='En atelier'?'Prête':'Restituée'; log(s,'SAV · '+r.status,r.id+' · '+r.name+' · '+r.client); break;
    }
    case 'cash':
      is(null,s.role!=='seller','Action réservée à la caisse ou à la gérance.');
      s.cash.unshift({type:d.type,amount:amount(d.amount),note:text(d.note,'Indiquez une référence.'),at:now,actor:personFor(s).name});
      log(s,d.type,d.note+' · '+amount(d.amount).toLocaleString('fr-FR')+' FCFA'); break;
    case 'absence':
      role(s,'manager'); s.absences.unshift({who:d.who,date:d.date,note:text(d.note,'Indiquez un motif.')});
      log(s,'Absence saisie',d.who+' · '+d.date); break;
    case 'issue': {
      is(null,['manager','admin'].includes(s.role),'Cette action est réservée à la gérance et à l’administration.'); s.issues ??= [];
      const title=text(d.title,'Indiquez un titre.');
      s.issues.unshift({id:countId('INC',s.issues), title, type:d.type, note:text(d.note,'Décrivez le problème.'), at:now, status:'Ouvert'});
      log(s,'Signalement enregistré',title); break;
    }
    case 'issueClose': {
      is(null,['manager','admin'].includes(s.role),'Cette action est réservée à la gérance et à l’administration.');
      const issue=s.issues?.find(x=>x.id===d.id && x.status==='Ouvert');
      is(null,issue,'Signalement indisponible.');
      issue.status='Traité'; log(s,'Signalement traité',issue.title); break;
    }
    case 'order': {
      role(s,'manager'); const p=item(s,d.id);
      is(null,orderable(s).includes(p),'Ce bijou est indisponible ou déjà demandé.');
      const order={id:countId('WEB',s.orders),item:p.id,customer:text(d.customer,'Indiquez un nom.'),status:'À confirmer',at:now};
      s.orders.unshift(order);
      log(s,'Commande web simulée',`${name(p)} · ${order.id}`); break;
    }
    case 'orderStep': {
      role(s,'manager'); const o=s.orders.find(x=>x.id===d.id);
      is(null,o && orderOpen(o),'Cette commande est terminée.');
      const p=item(s,o.item);
      const stage=o.status;
      const next={'À confirmer':['Réservée','reservedAt','Commande web réservée'],'Réservée':['Prête','readyAt','Commande web prête'],'Prête':['Retirée','collectedAt','Commande web retirée']}[stage];
      is(null,stage==='À confirmer'?p.status==='display':p.status==='reserve'&&reservedForWeb(s,p.id)===o,
        'Le bijou n’est plus disponible pour cette étape.');
      if (stage==='À confirmer') move(p,'reserve');
      if (stage==='Prête') move(p,'sold');
      o.status=next[0]; o[next[1]]=now;
      log(s,next[2],`${name(p)} · ${o.id}`); break;
    }
    case 'orderCancel': {
      role(s,'manager'); const o=s.orders.find(x=>x.id===d.id && orderOpen(x));
      is(null,o,'Cette commande est terminée.');
      const p=item(s,o.item);
      if (p.status==='reserve' && reservedForWeb(s,p.id)===o) move(p,'display');
      o.previousStatus=o.status; o.status='Annulée'; o.cancelledAt=now;
      log(s,'Commande web annulée',`${name(p)} · ${o.id}`); break;
    }
    case 'connection':
      s.offline=!s.offline;
      if (!s.offline) {
        log(s,'Synchronisation terminée',`${s.offlineScans.length} scan(s) transmis · heures d’origine conservées`,now,'Système');
        s.offlineScans=[];
      }
      break;
    case 'time':
      s.offset+=Number(d.minutes)*60000;
      break;
    case 'settings': {
      is(null,['manager','admin'].includes(s.role),'Cette action est réservée à la gérance et à l’administration.');
      const viewing=Number(d.viewing), checkout=Number(d.checkout), limit=Number(d.limit);
      is(null,viewing>=5 && viewing<=8 && checkout>=1 && checkout<=60 && limit>=1 && limit<=10,'Vérifiez les limites des réglages.');
      s.prefs={viewing,checkout,limit,prices:!!d.prices,widgets:['metrics','sales','alerts','activity'].filter(x=>d[x])};
      log(s,'Réglages enregistrés',`Vitrine ${viewing} min · Caisse ${checkout} min · Limite ${limit} · Prix client ${d.prices?'affiché':'masqué'}`); break;
    }
    default: throw new Error('Action inconnue.');
  }
  checkAlerts(s);
}
