// Reçoit la sélection (clic droit ou raccourci), ouvre Proton Translate et garde le texte
// en mémoire le temps que la page le réclame. Rien n'est écrit sur le disque ni mis dans l'URL.

const PROTON = "https://translate.proton.me/";

/** Textes en attente, par identifiant d'onglet. */
const enAttente = new Map();
/** Dernière ouverture d'onglet : la page peut réclamer son texte avant que l'onglet soit enregistré. */
let ouverture = Promise.resolve();

function envoyer(texte, onglet) {
  texte = (texte || "").trim();
  if (!texte) {
    return;
  }
  const options = { url: PROTON };
  if (onglet && onglet.id >= 0) {
    // Juste à côté de la page d'origine, à laquelle on revient en fermant l'onglet.
    options.windowId = onglet.windowId;
    options.index = onglet.index + 1;
    options.openerTabId = onglet.id;
  }
  ouverture = browser.tabs
    .create(options)
    .then((nouveau) => enAttente.set(nouveau.id, texte))
    .catch((erreur) => console.error("Ouverture de Proton Translate impossible :", erreur));
}

browser.menus.create({
  id: "traduire-selection",
  title: "Traduire avec Proton",
  contexts: ["selection"],
});

browser.menus.onClicked.addListener((info, onglet) => envoyer(info.selectionText, onglet));

browser.commands.onCommand.addListener(async () => {
  // Permet à la page de préférences, si elle est ouverte, de confirmer que le raccourci passe.
  browser.runtime.sendMessage("raccourci reçu").catch(() => {});

  const [onglet] = await browser.tabs.query({ active: true, currentWindow: true });
  try {
    const resultats = await browser.tabs.executeScript({ file: "lire-selection.js", allFrames: true });
    envoyer(resultats.find(Boolean), onglet);
  } catch (erreur) {
    // Pages protégées par Firefox (about:, addons.mozilla.org…) : le clic droit reste possible.
    console.warn("Sélection illisible sur cette page :", erreur);
  }
});

browser.runtime.onMessage.addListener(async (message, expediteur) => {
  const id = expediteur.tab && expediteur.tab.id;
  if (message === "texte ?") {
    await ouverture;
    return enAttente.get(id);
  }
  if (message === "texte reçu") {
    enAttente.delete(id);
  }
});

browser.tabs.onRemoved.addListener((id) => enAttente.delete(id));
