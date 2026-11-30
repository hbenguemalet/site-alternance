# Site alternance

Page perso (non indexée) qui liste les alternances data / SQL repérées par un bot, mise à jour
toutes les heures par GitHub Actions (pas besoin d'allumer un PC).

- `index.html`, `style.css`, `theme.css`, `app.js`, `bot.svg` : la page.
- `offres.js` : les offres, réécrites par le bot.
- `bot/` : le bot (pages carrières d'entreprises ; alertes e-mail en option). Réglages : `bot/config.yaml`, `bot/profiles.yaml`.
- `.github/workflows/bot.yml` : lance le bot chaque heure, sauvegarde sa mémoire (branche `bot-data`), publie la page.


## Fonctionnalités de la page
- Tri des offres en 4 listes (à trier, gardées, postulé, écartées), avec annulation.
- Suivi de chaque candidature : relance, entretien, réponse ; mail de relance pré-rempli et rappel agenda (.ics) à J+10.
- Tableau de bord : objectif de candidatures par semaine, entonnoir, historique sur 8 semaines.
- Les offres suivies restent visibles même quand le bot les retire (« Plus en ligne »).
- Glisser au doigt (droite = garder, gauche = écarter), raccourcis clavier (touche `?`), thème sombre.
- Sauvegarde / import des choix (JSON) pour changer d'appareil, export CSV des candidatures.
- Outils demandés par chaque offre (repérés par le bot dans l'annonce) comparés à l'avancée du bootcamp :
  acquis, en cours, à venir, hors bootcamp. Tri « Compétences » pour voir les offres les plus accessibles.
  L'avancée vient de `https://hbenguemalet.github.io/bootcamp.json`, synchronisé depuis Notion par le portfolio.

## Consultation seule pour les visiteurs
Par défaut la page est en lecture seule : pas de boutons garder / écarter / postulé, ni de suivi, ni de sauvegarde.
Le propriétaire la débloque sur son appareil avec son lien privé `…/site-alternance/#debloquer=CODE` (le code n'est pas dans ce dépôt ;
seule son empreinte est dans `lecture.js`). `#verrouiller` remet l'appareil en lecture seule. C'est un réglage d'affichage, pas une sécurité :
les choix de chacun restent dans son navigateur et ne modifient jamais le site des autres.

## Mise en route
1. Settings, Pages, **Source : GitHub Actions**.
2. Onglet Actions, « Bot offres + publication », **Run workflow** (premier lancement).
3. La page est sur `https://hbenguemalet.github.io/site-alternance/`.

## Ajouter les alertes e-mail (optionnel)
Crée une boîte dédiée, mets-y des alertes Indeed / HelloWork / LinkedIn, puis ajoute dans Settings, Secrets and variables, Actions :
`IMAP_HOST`, `IMAP_USER`, `IMAP_PASSWORD`, `IMAP_FOLDER`, et passe `sources.email_alerts` à `true` dans `bot/config.yaml`.

Bot d'origine : jobs-bot de Louis Hanquiez, adapté avec son accord.
