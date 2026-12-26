// Tourne uniquement sur translate.proton.me : dépose le texte en attente dans le champ à traduire.
(async () => {
  const CHAMP = "textarea.translate-text__input, main textarea";
  const ATTENTE_MAX = 60000; // la page peut être lente à démarrer
  const SURVEILLANCE = 3000; // au cas où la page recrée son champ juste après l'affichage

  const texte = await browser.runtime.sendMessage("texte ?");
  if (!texte) {
    return;
  }

  let rempli = null;

  const essayer = () => {
    const champ = document.querySelector(CHAMP);
    if (!champ || champ === rempli || champ.value !== "") {
      return;
    }
    champ.value = texte;
    // Prévient la page, comme si le texte venait d'être tapé : c'est ce qui lance la traduction.
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    if (!rempli) {
      setTimeout(() => {
        observateur.disconnect();
        browser.runtime.sendMessage("texte reçu");
      }, SURVEILLANCE);
    }
    rempli = champ;
  };

  const observateur = new MutationObserver(essayer);
  observateur.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => observateur.disconnect(), ATTENTE_MAX);
  essayer();
})();
