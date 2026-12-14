# StudentHub

Application mobile et web développée avec **Ionic**, **Angular (Standalone Components)** et **Capacitor**, permettant de gérer un compte étudiant avec persistance locale (`tp3db`), garde d'authentification et tableau de bord personnalisé.

## Fonctionnalités principales

- **Accueil (`Home`)** : présentation de **StudentHub**, affichage du logo (`src/assets/studenthub-logo.jpg`) et navigation vers la connexion (`/login`) ou l'inscription (`/signup`).
- **Inscription (`Signup`)** : création d'un compte étudiant avec validation des champs obligatoires, confirmation du mot de passe, vérification de l'unicité de l'e-mail et stockage persistant via `@ionic/storage-angular`.
- **Connexion (`Login`)** : authentification par e-mail et mot de passe, restauration de session après rechargement (`F5`) et redirection vers `/dashboard`.
- **Protection de route (`authGuard`)** : garde fonctionnelle (`CanActivateFn`) protégeant `/dashboard` et redirigeant les visiteurs non connectés vers `/login`.
- **Dashboard étudiant (`Dashboard`)** :
  - **Champs fixes (lecture seule)** : Nom, Prénom, Date de naissance et Études (préservés lors de toute mise à jour).
  - **Champs modifiables** : Téléphone, E-mail (avec contrôle qu'il n'est pas déjà utilisé) et Adresse de maison.
  - **Photo de profil** : import depuis la galerie (`CameraSource.Photos`) ou capture photo (`CameraSource.Camera`) via `@capacitor/camera` et `@ionic/pwa-elements`.
  - **Déconnexion** : effacement de la session active et retour vers l'accueil.

## Structure du projet

```text
src/
├── main.ts                  # Initialisation Angular, Ionic Storage (tp3db) et @ionic/pwa-elements
├── assets/
│   └── studenthub-logo.jpg  # Logo de l'application
└── app/
    ├── app.routes.ts        # Routes lazy-loaded et protection par authGuard
    ├── guards/
    │   └── auth.guard.ts    # Garde d'accès à /dashboard
    ├── services/
    │   └── user.service.ts  # Gestion des utilisateurs, session et mise à jour du profil
    ├── home/                # Page d'accueil
    ├── login/               # Page de connexion
    ├── signup/              # Page d'inscription
    └── dashboard/           # Tableau de bord étudiant
```

## Installation et démarrage

```bash
npm install
npm install @ionic/storage-angular @capacitor/camera @ionic/pwa-elements
ionic serve
```

## Commandes Git

```bash
git status
git add .
git commit -m "feat: finalize StudentHub features and README"
git push
```
