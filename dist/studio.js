export const perspectives = {
  client: { label:'Catalogue', icon:'gem', page:'counter', detail:'Choisir un bijou.', image:'ring' },
  seller: { label:'Vendeur', icon:'scan', page:'counter', detail:'Montrer et vendre un bijou.', image:'cuff' },
  cashier: { label:'Caissier', icon:'wallet', page:'cashier', detail:'Faire payer et donner la facture.', image:'gem' },
  manager: { label:'Gérant', icon:'chart', page:'home', detail:'Voir les ventes et les alertes.', image:'necklace' },
  admin: { label:'Administrateur', icon:'settings', page:'home', detail:'Consulter les profils et le journal.', image:'earrings' },
};

// Each step records its viewpoint and one mutation that also exists in the live workspace.
export const scenarios = {
  sale: {
    icon:'bag', image:'ring', title:'Vendre un bijou',
    desc:'Essayage, scan, paiement et mise à jour du stock.',
    steps:[
      { role:'client', page:'counter', title:'Choisir des bijoux', instruction:'Touchez les photos. Vous pouvez choisir plusieurs bijoux.', cta:'Choisir la bague exemple', action:'select', data:{id:'SG-001'}, target:'select', result:'La Bague Émeraude figure dans la sélection du client.' },
      { role:'client', page:'counter', title:'Transmettre la sélection', instruction:'Touchez Envoyer mon choix.', cta:'Envoyer la sélection', action:'sendSelection', target:'sendSelection', result:'La sélection est visible au comptoir de Fadel.' },
      { role:'seller', page:'counter', title:'Scanner la sortie', instruction:'Choisissez un bijou de la sélection et scannez sa sortie.', cta:'Scanner la bague', action:'scan', data:{id:'SG-001'}, target:'scan', result:'Le chrono de retour en vitrine démarre.' },
      { role:'seller', page:'counter', title:'Envoyer en caisse', instruction:'Si le client veut ce bijou, envoyez-le en caisse.', cta:'Envoyer la vente à la caisse', action:'notify', data:{id:'SG-001',customer:'Aïssatou Ba',phone:'77 000 01 01'}, target:'notifyForm', result:'Le chrono de caisse démarre. Il reste 15 minutes pour encaisser.' },
      { role:'cashier', page:'cashier', title:'Vérifier la référence', instruction:'Touchez Scanner le bijou, puis Vérifier.', cta:'Vérifier le code', action:'verify', data:{id:'SG-001',serial:'SG-001'}, target:'verifyForm', result:'La caisse reconnaît la bague. Le bouton Encaisser est disponible.' },
      { role:'cashier', page:'cashier', title:'Encaisser et facturer', instruction:'Touchez Encaisser. Le paiement Wave est déjà choisi.', cta:'Payer avec Wave', action:'pay', data:{id:'SG-001',method:'Wave'}, target:'payForm', result:'Le paiement est enregistré. La facture est prête.' },
      { role:'manager', page:'ledger', title:'Contrôler la vente', instruction:'Touchez Fadel Diop pour retrouver la Bague Émeraude.', cta:'Vérifier', result:'Fadel a vendu la bague. Il reste 7 bijoux en stock.' },
    ],
  },
  alert: {
    icon:'shield', image:'cuff', title:'Voir une alerte',
    desc:'Une sortie dépasse son délai. La gérance identifie la pièce.',
    steps:[
      { role:'seller', page:'counter', title:'Sortir le Bracelet Teranga', instruction:'Scannez la sortie du bracelet pour lancer le minuteur.', cta:'Simuler le scan SG-002', action:'scan', data:{id:'SG-002'}, target:'scan', result:'Le bracelet est en présentation.' },
      { role:'seller', page:'alerts', title:'Dépasser le délai', instruction:'Regardez le chrono, puis avancez de six minutes pour voir l’alerte.', cta:'Avancer de six minutes', action:'time', data:{minutes:6,id:'SG-002'}, result:'Le chrono est à zéro. Une alerte s’affiche pour le bracelet.' },
      { role:'manager', page:'alerts', title:'Lire l’alerte de gérance', instruction:'Cherchez le bracelet dans les alertes.', cta:'Confirmer la lecture', result:'La gérance peut vérifier l’origine du dépassement.' },
      { role:'seller', page:'counter', title:'Scanner le retour', instruction:'Scannez le bracelet à son retour.', cta:'Simuler le retour SG-002', action:'scan', data:{id:'SG-002'}, target:'scan', result:'La pièce est en vitrine. Son alerte est clôturée.' },
      { role:'admin', page:'journal', title:'Retrouver la trace', instruction:'Lisez les trois lignes dans le journal.', cta:'Valider la trace', result:'Les trois événements horodatés sont consultables dans le journal.' },
    ],
  },
  inventory: {
    icon:'scan', image:'necklace', title:'Coupure et comptage',
    desc:'Un scan hors ligne est synchronisé avant le comptage.',
    steps:[
      { role:'seller', page:'counter', title:'Simuler une coupure', instruction:'Coupez la connexion.', cta:'Couper la connexion', action:'connection', result:'Le comptoir est hors ligne. Les nouveaux scans seront en attente.' },
      { role:'seller', page:'counter', title:'Scanner le Collier Ndar', instruction:'Sortez le collier et scannez-le.', cta:'Simuler le scan SG-003', action:'scan', data:{id:'SG-003'}, target:'scan', result:'Le scan et son heure d’origine sont mémorisés.' },
      { role:'seller', page:'counter', title:'Synchroniser le scan', instruction:'Rallumez la connexion.', cta:'Rétablir la connexion', action:'connection', target:'connection', result:'Le scan est synchronisé avec son heure d’origine.' },
      { role:'manager', page:'inventory', title:'Comparer le comptage', instruction:'Comptez les bijoux SG-001 et SG-002.', cta:'Enregistrer le comptage exemple', action:'count', data:{counter:'Vitrine A',period:'Clôture',scanned:'SG-001 SG-002'}, target:'countForm', result:'Les créoles SG-004 sont manquantes. Le collier est en présentation.' },
    ],
  },
  loan: {
    icon:'clip', image:'gem', title:'Prêter un bijou',
    desc:'Une demande, une autorisation et un retour vérifiés.',
    steps:[
      { role:'seller', page:'counter', title:'Demander un prêt externe', instruction:'Demandez à prêter la bague pour un essayage.', cta:'Déposer la demande exemple', action:'loanRequest', data:{id:'SG-005',borrower:'Atelier Fictif Ndar',note:'Essayage événementiel'}, target:'loanRequestForm', result:'La demande apparaît dans les prêts à traiter.' },
      { role:'manager', page:'alerts', title:'Autoriser le prêt', instruction:'Acceptez la demande dans les prêts.', cta:'Autoriser le prêt', action:'loanDecision', data:{id:'PRE-001',approve:true}, target:'loanApprove', result:'La pièce passe en prêt et la décision est horodatée.' },
      { role:'seller', page:'counter', title:'Vérifier le retour', instruction:'Scannez le code SG-005.', cta:'Simuler le retour du prêt', action:'loanReturn', data:{id:'PRE-001',serial:'SG-005'}, target:'loanReturnForm', result:'Le bijou est à nouveau en vitrine. Le retour est enregistré.' },
    ],
  },
  setup: {
    icon:'settings', image:'earrings', title:'Régler la boutique',
    desc:'Présentation des permissions et réglage du minuteur.',
    steps:[
      { role:'admin', page:'permissions', title:'Comparer les profils', instruction:'Regardez ce que chaque rôle peut ouvrir.', cta:'Valider les accès', result:'Les rôles disposent d’espaces distincts.' },
      { role:'admin', page:'settings', title:'Régler le minuteur', instruction:'Mettez le minuteur à 7 minutes.', cta:'Appliquer le réglage exemple', action:'settings', data:{viewing:7,checkout:15,limit:3,metrics:true,sales:true,alerts:true,activity:true}, target:'settings', result:'La limite de présentation est maintenant de sept minutes.' },
      { role:'seller', page:'counter', title:'Vérifier au comptoir', instruction:'Scannez la bague et regardez le minuteur.', cta:'Scanner la bague', action:'scan', data:{id:'SG-001'}, target:'scan', result:'Le vendeur dispose du nouveau délai côté comptoir.' },
    ],
  },
  web: {
    icon:'bag', image:'op-parcel', title:'Suivre une commande',
    steps:[
      { role:'manager', page:'online', title:'Réserver le Jonc Baobab', instruction:'Le client a passé sa commande en ligne. Réservez son bijou.', cta:'Réserver le bijou', action:'orderStep', data:{id:'WEB-002'}, target:'orderStep', result:'Le bijou est réservé. L’équipe peut préparer la commande.' },
      { role:'manager', page:'online', title:'Préparer la commande', instruction:'Marquez la commande prête quand le paquet est préparé.', cta:'Marquer prête', action:'orderStep', data:{id:'WEB-002'}, target:'orderStep', result:'Le client peut venir chercher le bijou.' },
      { role:'manager', page:'online', title:'Remettre le bijou', instruction:'Confirmez le retrait une fois le bijou remis au client.', cta:'Confirmer le retrait', action:'orderStep', data:{id:'WEB-002'}, target:'orderStep', result:'La commande passe dans les commandes terminées et le bijou sort du stock.' },
    ],
  },
};

scenarios.till={icon:'wallet',image:'op-scan',title:'Encaisser une vente',steps:scenarios.sale.steps.slice(4)};

scenarios.trace={
  title:'Qui a fait la vente ?',icon:'users',image:'ring',
  steps:[
    {role:'manager',page:'profiles',person:'FD',title:'Qui a vendu la bague ?',instruction:'Voici les ventes de Fadel. Repérez la Bague Émeraude.',cta:'J’ai vu la vente',result:'La vente de 385 000 FCFA est attribuée à Fadel Diop.'},
    {role:'admin',page:'profiles',person:'MF',title:'Qui a encaissé ?',instruction:'Regardez les deux actions de Moussa sur la bague.',cta:'J’ai vu le paiement',result:'Moussa Fall a vérifié le bijou et encaissé la vente.'},
    {role:'admin',page:'journal',title:'Suivre le bijou',instruction:'Le journal rassemble les actions de Fadel et de Moussa. La plus récente est en haut.',cta:'J’ai vu le parcours',result:'La sortie, l’envoi, le scan et le paiement concernent la même bague.'}
  ]
};
