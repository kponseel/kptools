# kpocrm

- `/` : **BingeBuddy** (anciennement « On regarde quoi ? ») : tous les films et séries de Netflix, Prime Video, Disney+, HBO Max, Canal+, Paramount+, Apple TV+ et Ciné+ OCS (France), façon app de streaming (Accueil, Découvrir, Ma liste, Profil). Version et nouveautés : `CHANGELOG.md`.
- `/vocal/` : **Vocaux** : transcription directement sur le téléphone, avec Whisper (transformers.js), des vocaux WhatsApp et de presque tous les fichiers audio ou vidéo : m4a (Enregistreur Google), mp3, wav, flac, ogg/opus, webm, amr, 3gp, wma, aiff, mp4, mov… Le navigateur lit les formats courants. Les formats rares passent par ffmpeg.wasm, téléchargé seulement si besoin. Une fois installée sur Android, l'app apparaît dans « Partager » de WhatsApp. Modèles au choix : Whisper tiny, base, small ou large-v3 turbo, et Cohere Transcribe (GPU requis). La correction et le résumé par Claude Haiku 5.5 sont optionnels : il faut ajouter sa clé API dans les réglages.

## Notes IMDb

`ratings.json` et `data/imdb-ids.json` sont produits chaque mois par `tools/imdb-ratings.mjs` (workflow `imdb-ratings.yml`)
à partir des fichiers publics d'IMDb (`datasets.imdbws.com`). Ces données sont réservées à un usage personnel et non
commercial : ne pas réutiliser ce dépôt à des fins commerciales sans licence IMDb.
Information courtesy of IMDb (https://www.imdb.com). Used with permission.
