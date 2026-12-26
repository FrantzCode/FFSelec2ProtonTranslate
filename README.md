# FFSelec2ProtonTranslate
Firefox Extension to pass a selected text to Proton Translate

Sélectionne du texte dans Firefox, fais un clic droit, choisis **« Traduire avec Proton »** : [Proton Translate](https://translate.proton.me/) s'ouvre dans un nouvel onglet, avec ton texte déjà dans le champ. Pas de copier-coller.

Extension personnelle, non officielle, sans lien avec Proton.

## Utilisation

- **À la souris** : sélectionne du texte, puis clic droit → « Traduire avec Proton ».
- **Au clavier** : sélectionne du texte, puis `Cmd+Maj+U` sur Mac, ou `Alt+Maj+P` sous Windows et Linux.

Pour changer ou désactiver le raccourci, ouvre `about:addons`, clique sur l'extension, puis sur l'onglet « Préférences ». Les combinaisons déjà utilisées par Firefox sont refusées, et la page te confirme que ton raccourci fonctionne quand tu appuies dessus.

Le raccourci ne marche pas sur les pages protégées par Firefox, comme `about:addons` ou addons.mozilla.org.

## Installation

Il faut Firefox 142 ou plus récent, sur ordinateur.

### Pour l'essayer

1. En haut de cette page, clique sur le bouton vert **Code**, puis sur **Download ZIP**, et décompresse le fichier.
2. Dans Firefox, ouvre `about:debugging#/runtime/this-firefox`.
3. Clique sur « Charger un module complémentaire temporaire… » et choisis le fichier `manifest.json`.

L'extension disparaît quand tu fermes Firefox.

### Pour la garder

Firefox n'installe durablement que les extensions signées par Mozilla. Tu peux faire signer ta propre copie, sans la publier dans le catalogue :

1. Dans `manifest.json`, remplace la valeur de `"id"` par un identifiant à toi, par exemple `"traduire-avec-proton@ton-nom.exemple"`. Mozilla refuse un identifiant déjà utilisé.
2. Compresse les fichiers de l'extension en `.zip`, avec `manifest.json` à la racine de l'archive et non dans un sous-dossier.
3. Envoie l'archive sur la [page de distribution privée de Mozilla](https://addons.mozilla.org/fr/developers/addon/submit/upload-unlisted) (compte Mozilla nécessaire).
4. Télécharge le fichier `.xpi` signé et ouvre-le dans Firefox.

## Vie privée

- Le texte sélectionné est transmis à Proton Translate, et à personne d'autre.
- Il ne passe ni par l'adresse de la page, ni par le presse-papiers, et l'extension ne l'enregistre pas sur le disque.
- L'extension n'a d'accès permanent qu'à `translate.proton.me`. Ailleurs, elle ne lit la page que lorsque tu t'en sers.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `manifest.json` | Déclaration de l'extension : nom, version, autorisations |
| `fond.js` | Clic droit, raccourci et ouverture de l'onglet |
| `lire-selection.js` | Lit le texte sélectionné quand tu utilises le raccourci |
| `remplir.js` | Dépose le texte dans le champ de Proton Translate |
| `preferences.html`, `preferences.css`, `preferences.js` | Page de choix du raccourci |
| `icone.svg` | Icône |

## Licence

[Mozilla Public License 2.0](LICENSE)
