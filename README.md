# Site alternance

Page perso (non indexée) qui liste les alternances data / SQL repérées par un bot, mise à jour
toutes les heures par GitHub Actions (pas besoin d'allumer un PC).

- `index.html`, `style.css`, `theme.css`, `app.js`, `bot.svg` : la page.
- `offres.js` : les offres, réécrites par le bot.
- `bot/` : le bot (pages carrières d'entreprises ; alertes e-mail en option). Réglages : `bot/config.yaml`, `bot/profiles.yaml`.
- `marche.js`, `marche.css`, `marche-donnees.js` : onglet « Marché à Lille » (observatoire du marché data, CDI et alternance).
  `marche-donnees.js` est réécrit à chaque passage par `bot/src/jobbot/observatoire.py` ; l'enquête BMO vient de
  `scripts/bmo_lille.json` (relancer `scripts/bmo_lille.py` chaque année en avril, quand France Travail publie l'enquête).
- `.github/workflows/bot.yml` : lance le bot chaque heure, sauvegarde sa mémoire (branche `bot-data`), publie la page.


## Fonctionnalités de la page
- Tri des offres en 4 listes (à trier, gardées, postulé, écartées), avec annulation.
- Suivi de chaque candidature : relance, entretien, réponse ; mail de relance pré-rempli et rappel agenda (.ics) à J+10.
- Tableau de bord : objectif de candidatures par semaine, entonnoir, historique sur 8 semaines.
- Les offres suivies restent visibles même quand le bot les retire (« Plus en ligne »).
- « Trier en rafale » (`swipe.js`) : les offres une par une en plein écran, avec la note et ses raisons ; glisser, boutons ou flèches
  du clavier, annulation, puis préparation du CV et de la lettre pour chaque offre gardée. Idée reprise de Piston (ton-piston.com).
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

## Pourquoi ces fonctionnalités
Le but : trouver une alternance data (puis data engineer) sans passer ses journées à relire Indeed/LinkedIn, et ne
rater aucune relance pendant la recherche.
- **Bot + GitHub Actions toutes les heures** : les offres arrivent sans allumer un PC ; la mémoire du bot (branche `bot-data`) évite les doublons.
- **4 listes (à trier / gardées / postulé / écartées) + annulation** : transformer un flux d'offres en pipeline de candidature ; l'annulation évite les erreurs au doigt.
- **Suivi, relance J+10 (mail + .ics), tableau de bord, entonnoir** : une alternance se gagne au volume et à la relance ; le tableau de bord rend l'objectif hebdomadaire visible.
- **« Plus en ligne »** : une offre déjà suivie ne disparaît pas quand l'entreprise la retire.
- **Outils demandés vs avancée du bootcamp** : voir quelles offres sont déjà accessibles aujourd'hui (tri « Compétences »).
- **Onglets Candidatures spontanées, Graduate programs, Sites d'emploi** : élargir la recherche au-delà des annonces publiées (entreprises à contacter, programmes de recrutement, annuaire des plateformes).
- **Consultation seule pour les visiteurs** : le lien peut être partagé sans que quelqu'un puisse modifier l'affichage de l'autre ; le propriétaire se débloque par lien privé.
- **Onglet « Marché à Lille »** : savoir où en est le marché data lillois avant de choisir ses cibles. Projets de recrutement par métier
  (enquête BMO de France Travail, 2026 comparé à 2025, part des recrutements jugés difficiles), offres d'alternance en ligne autour de Lille
  (La bonne alternance, relevé chaque jour), et les offres repérées par le bot gardées dans un journal permanent (CDI vs alternance,
  outils demandés, salaires, employeurs, Lille vs Paris). Inspiré de l'observatoire « marché de l'emploi data en Pays de la Loire » de pat-pajero85.
- **Sauvegarde / import JSON, export CSV** : les choix vivent dans le navigateur, donc il faut pouvoir changer d'appareil.
- **Notifications (Discord / ntfy) et `scripts/alertes_offres.py`** : être prévenu dès qu'une offre pertinente sort.
