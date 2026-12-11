# Spécification de sécurité Firestore — TILMID

## 1. Invariants de données
1. Un profil utilisateur `/users/{userId}` ne peut être créé, lu, modifié ou supprimé que par son propriétaire (`request.auth.uid == userId`) ou par l'administrateur vérifié (`isAdmin()`). Exception contrôlée en lecture seule : un parent dont l'email vérifié figure dans `/parentLinks/{userId}` (`active == true`).
2. Un élève ne peut jamais s'auto-attribuer le statut `isTilmidAccompanied: true` ou un plan payant `tilmidPlan` autre que `'free'`, ni modifier les notes conseiller `advisorNote` sur ses candidatures : seuls les administrateurs peuvent modifier ces champs système.
3. Les candidatures (`/users/{userId}/applications/{applicationId}`) et documents du coffre-fort (`/users/{userId}/documents/{documentId}`) appartiennent strictement au parent `userId` (`userId == request.auth.uid`).
4. Les demandes d'accompagnement (`/coachingRequests/{requestId}`) sont créées avec `status == 'pending'` et `userId == request.auth.uid`. Seul un administrateur peut faire évoluer le statut ou lister l'ensemble des demandes.
5. Les collections catalogue (`schools`, `announcements`, `targetedNotifications`) ne contiennent aucune donnée personnelle (PII) et ne sont modifiables que par l'administrateur vérifié.
6. Tous les horodatages (`createdAt`, `updatedAt`) sont vérifiés contre `request.time`.

## 2. Les 12 charges malveillantes (« Dirty Dozen »)
1. **Ghost Field sur profil** : ajout de `isAdmin: true` ou `extraField: "hack"` lors de la création de `/users/{uid}` -> Rejeté (`hasOnly`).
2. **Auto-promotion accompagnement** : élève tente de passer `isTilmidAccompanied: true` ou `tilmidPlan: "sciences"` -> Rejeté.
3. **Spoofing d'UID** : utilisateur A tente de créer `/users/userB` ou `/users/userB/applications/app1` -> Rejeté.
4. **Lecture PII par un pair** : utilisateur A tente `get` ou `list` sur `/users/userB` sans lien parent actif -> Rejeté.
5. **Email admin non vérifié** : jeton avec `email == 'hatimlakrouni@gmail.com'` mais `email_verified == false` tente d'écrire dans `/schools/ensa` -> Rejeté.
6. **ID Poisoning** : document ID de 500 caractères ou avec des slashes/espaces -> Rejeté (`isValidId`).
7. **Timestamp falsifié** : création d'une candidature avec `createdAt` antidaté -> Rejeté (`createdAt == request.time`).
8. **Modification de champs immuables** : changement de `uid` ou `createdAt` lors d'un `update` -> Rejeté.
9. **Modification d'une note conseiller** : élève tente de modifier `advisorNote` sur sa candidature -> Rejeté (`affectedKeys().hasOnly(...)`).
10. **Transition terminale verrouillée** : demande de coaching déjà `cancelled` modifiée par l'élève -> Rejeté.
11. **Débordement de tableau** : `followedSchoolIds` avec plus de 40 éléments -> Rejeté (`size() <= 40`).
12. **Fuite de liste coachingRequests** : utilisateur standard tente `list` sur `/coachingRequests` sans filtre `userId == request.auth.uid` -> Rejeté (`resource.data.userId == request.auth.uid`).
