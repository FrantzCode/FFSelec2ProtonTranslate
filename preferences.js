// Page de préférences : choisir le raccourci clavier, puis vérifier qu'il passe vraiment.

const COMMANDE = "traduire-selection";

const saisie = document.getElementById("saisie");
const etat = document.getElementById("etat");

let mac = false;
let actuel = "";
let ecoute = false;
/** Vrai entre la combinaison captée et la frappe suivante. */
let captee = false;

// --- Lecture des touches -------------------------------------------------------------------

const TOUCHES_NOMMEES = {
  ",": "Comma",
  ".": "Period",
  " ": "Space",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right",
};
const TOUCHE_VALIDE =
  /^([A-Z0-9]|F[1-9]|F1[0-2]|Comma|Period|Home|End|PageUp|PageDown|Space|Insert|Delete|Up|Down|Left|Right)$/;
const TOUCHE_FONCTION = /^F\d+$/;
const MODIFICATEURS = ["Control", "Alt", "Shift", "Meta", "AltGraph", "OS"];

/** Nom de la touche tel que Firefox l'attend, ou "" si elle n'est pas utilisable. */
function nomTouche(e) {
  // keyCode suit la disposition du clavier (AZERTY compris), même quand Alt change le caractère.
  const lettre = e.keyCode >= 48 && e.keyCode <= 90 ? String.fromCharCode(e.keyCode) : "";
  return [lettre, TOUCHES_NOMMEES[e.key], e.key].find((nom) => nom && TOUCHE_VALIDE.test(nom)) || "";
}

function modificateurs(e) {
  const liste = mac
    ? [["MacCtrl", e.ctrlKey], ["Alt", e.altKey], ["Command", e.metaKey], ["Shift", e.shiftKey]]
    : [["Ctrl", e.ctrlKey], ["Alt", e.altKey], ["Shift", e.shiftKey]];
  return liste.filter(([, enfonce]) => enfonce).map(([nom]) => nom);
}

// --- Raccourcis déjà pris ------------------------------------------------------------------

// Relevé dans Firefox 162. « Accel » vaut Cmd sur Mac et Ctrl ailleurs.
const PRIS = {
  commun: {
    "": "F3 F5 F7 F11 F12",
    Shift: "F3 F5 F7 F9 F12",
    Accel: "A B C D F G H I J K L N O P Q R S T U V W X Z 0 1 2 3 4 5 6 7 8 9 F5 PageUp PageDown",
    "Accel+Shift": "A B C D E F G H I J K M N O P R S T W X Y Z Delete PageUp PageDown",
    "Accel+Alt": "R U X",
  },
  mac: {
    Accel: "M Comma Space Up Down Left Right",
    "Accel+Shift": "3 4 5 6",
    "Accel+Alt": "C D E H I J K M Z Up Down Left Right Space",
    MacCtrl: "M Space Up Down Left Right PageUp PageDown",
    "MacCtrl+Shift": "PageUp PageDown",
    "Accel+MacCtrl": "F Q Space",
  },
  autres: {
    Alt: "D Home Left Right 1 2 3 4 5 6 7 8 9 F4",
    "Accel+Alt": "Z Delete",
  },
};

function dejaPris(modifs, touche) {
  const accel = mac ? "Command" : "Ctrl";
  const cle = modifs
    .map((m) => (m === accel ? "Accel" : m))
    .sort()
    .join("+");
  return [PRIS.commun, mac ? PRIS.mac : PRIS.autres].some((liste) =>
    Object.entries(liste).some(
      ([combinaison, touches]) =>
        combinaison.split("+").sort().join("+") === cle && touches.split(" ").includes(touche)
    )
  );
}

// --- Affichage -----------------------------------------------------------------------------

const SYMBOLES_MAC = { MacCtrl: "⌃", Alt: "⌥", Shift: "⇧", Command: "⌘", Ctrl: "⌘" };
const ORDRE_MAC = ["MacCtrl", "Alt", "Shift", "Command", "Ctrl"];
const NOMS = {
  Shift: "Maj",
  Comma: "Virgule",
  Period: "Point",
  Space: "Espace",
  Insert: "Inser",
  Delete: "Suppr",
  Home: "Début",
  End: "Fin",
  PageUp: "Page préc.",
  PageDown: "Page suiv.",
  Up: "↑",
  Down: "↓",
  Left: "←",
  Right: "→",
};

function lisible(raccourci) {
  const modifs = raccourci.split("+");
  const touche = modifs.pop();
  const nom = NOMS[touche] || touche;
  if (mac) {
    modifs.sort((a, b) => ORDRE_MAC.indexOf(a) - ORDRE_MAC.indexOf(b));
    return modifs.map((m) => SYMBOLES_MAC[m]).join(" ") + (modifs.length ? " " : "") + nom;
  }
  return [...modifs.map((m) => NOMS[m] || m), nom].join(" + ");
}

function dire(texte, genre = "") {
  etat.textContent = texte;
  etat.className = genre;
}

function afficher() {
  saisie.classList.toggle("ecoute", ecoute);
  saisie.textContent = ecoute
    ? "Appuie sur ta combinaison…"
    : actuel
      ? lisible(actuel)
      : "Aucun raccourci";
}

async function relire() {
  const commandes = await browser.commands.getAll();
  actuel = commandes.find((c) => c.name === COMMANDE).shortcut || "";
  afficher();
}

const INVITATION =
  "Appuie dessus maintenant pour vérifier qu'il passe. Si rien ne s'affiche ici, il est pris ailleurs : choisis-en un autre.";

// --- Actions -------------------------------------------------------------------------------

function arreterEcoute() {
  ecoute = false;
  afficher();
}

async function enregistrer(raccourci) {
  try {
    await browser.commands.update({ name: COMMANDE, shortcut: raccourci });
    await relire();
    dire(raccourci ? `Enregistré. ${INVITATION}` : "Raccourci désactivé. Le clic droit marche toujours.");
  } catch (erreur) {
    console.error(erreur);
    dire("Firefox refuse cette combinaison. Essaies-en une autre.", "erreur");
  }
}

saisie.addEventListener("click", () => {
  ecoute = true;
  dire("");
  afficher();
});

saisie.addEventListener("blur", arreterEcoute);

saisie.addEventListener("keydown", (e) => {
  if (!ecoute) {
    captee = false;
    return;
  }
  if (e.key === "Tab") {
    return; // on laisse sortir du champ au clavier
  }
  e.preventDefault();
  e.stopPropagation();
  if (e.key === "Escape") {
    arreterEcoute();
    return;
  }
  if (e.repeat || MODIFICATEURS.includes(e.key)) {
    return;
  }

  const modifs = modificateurs(e);
  const touche = nomTouche(e);
  const principal = modifs.some((m) => m !== "Shift");

  if (!touche) {
    dire("Cette touche n'est pas utilisable. Prends une lettre, un chiffre ou une touche F1 à F12.", "erreur");
  } else if (!principal && !TOUCHE_FONCTION.test(touche)) {
    dire(`Ajoute au moins ${mac ? "⌘, ⌃ ou ⌥" : "Ctrl ou Alt"} à la combinaison.`, "erreur");
  } else if (modifs.length > 2) {
    dire("Firefox accepte deux touches de modification au maximum.", "erreur");
  } else if (dejaPris(modifs, touche)) {
    dire(`${lisible([...modifs, touche].join("+"))} est déjà pris par Firefox ou par ton système.`, "erreur");
  } else {
    ecoute = false;
    captee = true;
    enregistrer([...modifs, touche].join("+"));
  }
});

// Sans ça, relâcher la barre d'espace après une combinaison « recliquerait » sur le bouton.
saisie.addEventListener("keyup", (e) => {
  if (ecoute || captee) {
    e.preventDefault();
  }
});

document.getElementById("aucun").addEventListener("click", () => enregistrer(""));

document.getElementById("defaut").addEventListener("click", async () => {
  await browser.commands.reset(COMMANDE);
  await relire();
  dire(`Raccourci par défaut remis. ${INVITATION}`);
});

browser.runtime.onMessage.addListener((message) => {
  if (message === "raccourci reçu") {
    dire("Reçu ! Le raccourci fonctionne.", "ok");
  }
});

// Au cas où le raccourci est changé depuis « Gérer les raccourcis d'extensions ».
browser.commands.onChanged?.addListener(relire);

(async () => {
  mac = (await browser.runtime.getPlatformInfo()).os === "mac";
  await relire();
})();
