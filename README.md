# Ariye Tower

Browser climbing game with Google sign-in and a shared leaderboard.

Play: https://yuval-ahrak.github.io/arye-tower/

- `index.html`: the game
- `online.js`: sign-in and leaderboard (Firebase)
- `firestore.rules`: database rules, pasted into the Firebase console
- `CHARS` in `index.html`: one row per character (picture, name, sounds)
- `./bump.sh`: run before every push, so open games show the update notice
