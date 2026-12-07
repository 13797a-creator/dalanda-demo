import {people, sellers, clock} from './store.js';

export const teamMembers=[
  ...sellers.map(a=>({...a,key:'seller'})),
  ...['cashier','manager','admin'].map(key=>({...people[key],key}))
];
const actors=new Map(teamMembers.map(a=>[a.name,a]));
export const memberByName=name=>actors.get(name);
export const portrait=a=>{
  const letters={FD:'FD',AS:'AS',AN:'AN'}[a.initials];
  return `<span class="portrait face-${a.initials} ${letters?'male-initials':''}" aria-hidden="true">${letters||''}</span>`;
};

export const families={
  shop:['Vitrine','gem'], till:['Caisse','wallet'], approval:['Remises & prêts','tag'],
  control:['Alertes','bell'], web:['Commandes','bag'], client:['Clients & réparations','users'],
  staff:['Présence','calendar'], config:['Réglages','settings']
};
export function family(label){
  if(/remise|prêt/i.test(label))return 'approval';
  if(/caisse|encaiss|annulée$|rachat|dépôt client/i.test(label)&&!/commande/i.test(label))return 'till';
  if(/alerte|signalement/i.test(label))return 'control';
  if(/commande/i.test(label))return 'web';
  if(/SAV|fiche client|sélection/i.test(label))return 'client';
  if(/pointée|absence/i.test(label))return 'staff';
  if(/réglage|synchronisation/i.test(label))return 'config';
  return 'shop';
}
// An invoice credits the seller. The cashier is the author of the payment event.
export function cashierOf(s,r){
  return r.cashier || (r.example?people.cashier.name:
    s.journal.find(e=>e.label==='Vente encaissée'&&e.detail.endsWith(' · '+r.id))?.actor);
}
export function events(s){
  const entries=s.journal.map(e=>e.label==='Sélection catalogue envoyée'
    ? {...e,actor:'Catalogue',detail:memberByName(e.actor)?e.detail+' · au comptoir de '+e.actor:e.detail}
    : ({...e,invoice:e.label==='Vente encaissée'?e.detail.split(' · ').at(-1):undefined}));
  for(const r of s.receipts.filter(r=>r.example)){
    const detail=r.item+' · '+r.name;
    for(const [at,label,actor] of [
      [r.route.outAt,'Sortie de vitrine',r.actor],[r.route.sentAt,'Vente notifiée',r.actor],
      [r.route.scannedAt,'Pièce vérifiée en caisse',cashierOf(s,r)],
      [r.at,'Vente encaissée',cashierOf(s,r)]
    ])entries.push({at,label,actor,detail:detail+' · '+r.id,invoice:r.id,example:true});
  }
  return entries.sort((a,b)=>b.at-a.at);
}
export const today=(s,at)=>Math.floor(at/86400000)===Math.floor(clock(s)/86400000); // Dakar is UTC
export const normalize=x=>String(x).toLocaleLowerCase('fr').normalize('NFD').replace(/\p{Diacritic}/gu,'');
export function filterEvents(s,{who,group,when,query}){
  return events(s).filter(e=>(!who||e.actor===who)&&(!group||family(e.label)===group)
    &&(when==='today'?today(s,e.at):when==='week'?e.at>=clock(s)-7*86400000:true)
    &&normalize(e.label+' '+e.actor+' '+e.detail).includes(normalize(query||'').trim()));
}
