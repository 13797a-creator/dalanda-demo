# DALANDA · Sen Gold

Démo locale d’un logiciel de gestion pour la bijouterie. Les montants, clients, dossiers et visuels sont fictifs. L’interface est en français et les heures sont affichées à Dakar.

## Démarrer

Sur Windows, double-cliquez sur **Lancer-Dalandan.cmd**. Avec Node.js installé, vous pouvez aussi exécuter `node server.mjs` depuis ce dossier puis ouvrir [la démo locale](http://127.0.0.1:4173/). Le serveur s’arrête avec `Ctrl+C` dans sa fenêtre. La démo fonctionne sur cet ordinateur, sans compte ni installation de paquets.

## Sur une tablette

1. Connectez le PC et la tablette au même Wi-Fi privé. Sur le PC, double-cliquez sur **Lancer-Tablette.cmd** et choisissez le numéro du réseau.
2. Scannez le QR affiché avec la tablette, ou ouvrez l’adresse indiquée. Gardez la fenêtre du PC ouverte. Si le pare-feu ou le réseau bloque la connexion, vérifiez l’accès au port 4174 sur le réseau privé.
3. Touchez **Essayer une vente** et suivez la main dorée. Les coches marquent les étapes terminées. **Écouter** lit la consigne. **Aa** permet d’agrandir les caractères ou de limiter les animations.
4. Sur le PC, appuyez sur **Ctrl+C** pour arrêter le partage.

Le lien temporaire change au prochain lancement. Cette option fonctionne en HTTP sans chiffrement. Toute personne sur le réseau ayant le lien peut ouvrir la démo. Utilisez uniquement les données fictives. Les essais restent enregistrés dans chaque navigateur. Pour suivre la même vente, changez de rôle sur la même tablette.

## Boutiques et espace personnel

Le sélecteur **Boutique** ouvre **Dakar Plateau** ou **Dakar Almadies**. Les stocks, les files de caisse et les scénarios sont enregistrés séparément sur ce navigateur. Le changement de boutique pendant un parcours revient au choix des scénarios. Vous pouvez reprendre l’essai de chaque boutique depuis son accueil.

Dans **Essayer un rôle**, le vendeur et le caissier arrivent sur leur tableau de bord. Le menu personnel en haut à droite ouvre **Mon profil**, **Mes pointages**, **Mes heures du mois** et **Ma paie** dans des pages dédiées. Les onglets du compte permettent de passer d’une page à l’autre. Les heures de service sont calculées entre les arrivées et les départs. Un service en cours entre dans le total après son pointage de départ. Les pointages d’exemple sont signalés et tous les montants de paie sont fictifs.

**Messagerie** ouvre le fil de la boutique active. Pour simuler une discussion, ouvrez la même boutique avec deux profils dans deux fenêtres reliées au même serveur. Les messages sont partagés pendant l’exécution du serveur et repartent des exemples après un redémarrage. Les profils sont simulés. Utilisez uniquement des données fictives.

## Présentation au directeur

| Partie | Démonstration | Résultat à regarder |
| --- | --- | --- |
| Vente | **Mode démo → Essayer une vente**. Choisir le bijou, le scanner et encaisser. | Bague Émeraude à 385 000 FCFA, paiement Wave simulé, facture et mise à jour du stock. |
| Suivi individuel | **Qui a fait la vente ?** | Retrouver la bague dans les ventes de Fadel, puis le scan et le paiement dans le profil de Moussa. |
| Caisse | **Mode démo → Essayer la caisse**. Le vendeur a déjà envoyé la bague. | Vérification du code, paiement et contrôle du résultat en trois étapes. |
| Traçabilité | **Essayer un chrono**. Scanner le bracelet puis avancer de six minutes. | Le chronomètre expire et une alerte indique le bijou, le comptoir et l’heure de l’échéance. Après le retour, consulter le journal dans la vue administrateur. |
| Comptage | **Autres démos → Coupure et comptage**. Scanner hors ligne puis rétablir la connexion. | Synchronisation simulée avec heure d’origine et écart sur les créoles SG-004 lors du comptage. |
| Prêt | **Autres démos → Prêter un bijou**. Demander, autoriser et scanner le retour. | Décision datée, pièce indisponible pendant le prêt puis de nouveau en vitrine. |
| Administration | **Autres démos → Régler la boutique**. Consulter les accès, régler le minuteur et scanner au comptoir. | Accès par rôle et minuteur de sept minutes appliqué au comptoir. |
| Commande | **Autres démos → Suivre une commande**. Réserver, préparer et confirmer le retrait. | Les commandes en cours sont visibles par étape. Le retrait met fin à la réservation et retire le bijou du stock. |

Dans **Essayer une vente**, le trajet en haut relie les portraits et les pictogrammes. La photo, le code et la position du bijou restent visibles. Une fois le choix transmis, touchez **Vendeur** pour scanner la sortie. Une fois le bijou envoyé en caisse, touchez **Caissier** pour vérifier son code et l’encaisser. Continuez avec **Gérant** pour retrouver la vente dans le bilan. La ligne suit aussi la pièce ouverte pendant un essai libre.

Chaque étape affiche directement l’espace complet avec ses rubriques et ses actions. Dans **Catalogue**, touchez plusieurs photos, puis envoyez la sélection au vendeur en une fois. Chaque bijou est scanné et traité séparément. Si vous ouvrez un autre espace en dehors de la prochaine étape, **Reprendre le guide** permet de revenir après un essai temporaire.

Lorsque la démo demande une référence, touchez **Code démo** pour remplir le champ avant de valider. Ce bouton est proposé au lecteur du vendeur, à la caisse, au retour de prêt, au comptage, à la réception d’un bijou et au retour à l’espace vendeur.

Le guide affiche l’étape active et le rôle. **Où toucher ?** place le focus sur l’action correspondante. **Faire pour moi** propose la simulation automatique de l’étape. Après le résultat, **Suivant** ouvre l’étape suivante. Le bouton **Scénarios** permet de retrouver le dernier parcours en cours.

**Essayer un rôle** présente les cinq vues interactives avec un jeu de données indépendant. Un parcours guidé démarre avec son propre jeu de départ. Les données de l’espace de travail sont conservées séparément.

Dans l’exploration libre, l’ouverture d’une vitrine trop peu remplie ajoute des bijoux fictifs avec de nouveaux codes, à concurrence de trois pièces disponibles. Les ventes, prêts et réservations déjà enregistrés restent dans le jeu de données. Le catalogue client permet de toucher directement les photos, puis d’envoyer son choix au comptoir. Le prix s’affiche lorsque la gérance active cette option.

À la caisse, suivez le trajet de chaque bijou. Les icônes indiquent sa sortie de vitrine, son envoi en caisse, son scan et son paiement. En cas d’annulation, **Retours à la vitrine** indique si le vendeur a déjà scanné le retour. Les formulaires d’alerte, de prêt, d’annulation, d’absence et de réparation proposent des réponses prêtes à utiliser. Touchez une réponse pour remplir le champ, puis modifiez-la si besoin avant d’enregistrer.

Le **temps pour remettre en vitrine** démarre au scan de sortie. Le **temps pour encaisser** démarre à l’envoi à la caisse et continue après la vérification du bijou. Le paiement ou l’annulation arrête ce second chrono. La gérance voit les deux types de délais dans **En essai** et **En caisse**. Le parcours de commande simule un retrait en boutique et la sortie du stock, avec un suivi distinct de l’encaissement.

Au comptoir, la demande de remise affiche le prix actuel, le prix proposé et le montant économisé. Le prix de la vente change après l’accord de la gérance. La fiche client présente les achats, réparations et dépôts dans un historique illustré.

L’accueil du gérant met en avant les encaissements du jour, les demandes à traiter et la répartition du stock. Celui de l’administrateur affiche les cinq portraits de l’équipe, le journal et les raccourcis vers les chiffres de la boutique. Le menu **Bilan** est commun aux deux rôles. **Vendus** regroupe les factures de la date choisie ou de toutes les dates. Choisissez une vendeur pour afficher ses bijoux et ses montants. **Non vendus** montre le stock actuel, y compris les bijoux en essai et en caisse. Les retraits web restent séparés du total encaissé. Trois factures fictives EX-001 à EX-003 détaillent les 845 000 FCFA de départ. Elles sont ajoutées une fois aux anciennes sessions sans effacer les essais précédents.

Dans **Équipe**, touchez un portrait pour afficher l’historique de la personne, ses accès et, selon son rôle, ses ventes ou ses encaissements. Le **Journal** permet de filtrer par personne, période, type d’action ou texte. L’export CSV porte sur tous les résultats filtrés. Les événements marqués **Exemple** sont reconstitués à partir des trois factures fictives. Les sélections de la tablette sont attribuées au client anonyme. Les changements de rôle dans la simulation ne sont pas des connexions authentifiées.

Le bouton **Aa** agrandit le texte ou réduit les animations. Chaque étape guidée propose **Écouter** et **Arrêter**. Les consignes et les résultats sont enregistrés en français avec une voix de synthèse locale. L’écoute fonctionne hors ligne.

## Manipulations libres

- **Vendeur.** Choisir Fadel ou Abdou. Pointer, ouvrir le catalogue de la Vitrine A, sélectionner une pièce, transmettre la sélection puis sortir avec le code `2468`. Scanner la référence ou utiliser le bouton de scan d’une pièce. Notifier la vente, demander une remise ou demander un prêt externe.
- **Caissier.** Retrouver la vente, vérifier la référence, encaisser et imprimer la facture. En cas de renoncement, passer de nouveau au profil vendeur et scanner le retour. Enregistrer un dépôt ou un rachat d’or via **Autres opérations**.
- **Gérant.** Réceptionner une pièce, imprimer son QR code, la transférer en vitrine, suivre ses ajustements de prix. Dans **Alertes**, traiter les dépassements avec un motif, décider des demandes de remise et de prêt. Explorer les comptages, le SAV, les absences, la fiche de paie fictive, les réservations web et les exports du journal et de la comptabilité.
- **Administrateur.** Consulter les accès par profil et le journal, puis régler le comptoir.
- **Client.** Choisir les bijoux à essayer et transmettre la sélection au comptoir depuis la vitrine.

Une douchette configurée comme clavier peut lire le QR code dans le champ de référence. Pour le comptage, les scans sont acceptés ligne par ligne. Les données sont conservées dans le stockage du navigateur. **Paramètres → Recharger les données fictives** restaure le jeu de départ de l’espace ouvert.

## Périmètre de la simulation

Le cahier indique 3 à 8 minutes à un endroit et 5 à 10 minutes à un autre. La démo utilise l’intervalle commun de 5 à 8 minutes, avec 5 minutes par défaut. La caisse utilise 15 minutes par défaut. Le délai d’alerte suit une horloge locale et peut être accéléré par un scénario guidé.

Les cinq vues sont des simulations. Le code du catalogue et le journal en lecture seule dans l’interface servent à présenter l’usage. Une exploitation réelle requerrait une authentification, une base partagée, un audit protégé, un mécanisme de synchronisation multi-appareils et des alertes côté serveur. Les paiements, le mode hors ligne, la paie, les dépôts, le rachat d’or et les réservations web sont simulés. L’export comptable fournit un CSV pour Power BI. La connexion Power BI, le CRM externe, la boutique publique, l’IA optionnelle et le matériel restent à valider.

## Structure

- `server.mjs` sert la démo sur le PC par défaut. Le lancement avec `--tablet` active le partage sur le réseau choisi.
- `dist/index.html`, `dist/app.js`, `dist/styles.css` , `dist/design.css`, `dist/work.css` et `dist/atelier.css` constituent l’interface.
- `dist/signs.js` et `dist/tablet.css` définissent les repères illustrés et les adaptations tactiles.
- `dist/audit.js` rassemble les événements et les filtres du journal.
- `dist/studio.js` décrit les profils et les étapes guidées.
- `dist/store.js` centralise les données fictives et les règles métier.
- `dist/assets` contient les photos générées, les fichiers audio, les polices avec leurs licences et le générateur QR (licence MIT).
