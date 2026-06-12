# Topwords Bot

Bot Discord qui analyse l'historique d'un salon/thread depuis une date donnée et affiche les mots les plus fréquents.

## Commande

`/topwords date:<JJ/MM/AAAA> [salon:#salon] [top:20] [longueur_min:3]`

- **date** (obligatoire) : `JJ/MM/AAAA` ou `AAAA-MM-JJ` — point de départ de l'analyse
- **salon** (optionnel) : salon ou thread à analyser (par défaut, le salon courant)
- **top** (optionnel) : nombre de mots à afficher (5 à 30, défaut 20)
- **longueur_min** (optionnel) : longueur minimale des mots comptés (défaut 3)

## Fonctionnement

- Parcourt l'historique du salon par lots de 100 messages, en remontant jusqu'à la date donnée (max 20 000 messages par sécurité).
- Ignore les messages de bots, les mentions (@user, #salon, @role), les liens et les emojis custom.
- Filtre une liste de mots vides FR/EN (le, la, les, the, and, etc.) et les nombres purs.
- Affiche un classement avec médailles 🥇🥈🥉 pour le top 3.

## Déploiement (Railway)

1. Crée une application Discord + bot sur le Developer Portal, récupère `DISCORD_TOKEN`, `CLIENT_ID`.
2. Récupère le `GUILD_ID` de ton serveur (active le mode développeur, clic droit sur le serveur > Copier l'ID).
3. Invite le bot avec les scopes `bot` + `applications.commands` et la permission `Manage Messages` (ou `View Channel` + `Read Message History`).
4. Push le code sur GitHub, crée un projet Railway lié au repo.
5. Variables d'environnement Railway : `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`.
6. Déploie une première fois pour lancer `index.js`, puis exécute `npm run deploy` (ou ajoute-le en script de build/start one-shot) pour enregistrer la commande slash.

### Intent requis
Sur le Developer Portal > Bot, active **Message Content Intent** (nécessaire pour lire le texte des messages).
