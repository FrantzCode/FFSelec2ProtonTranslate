// Exécuté uniquement quand tu utilises le raccourci : renvoie le texte sélectionné dans la page.
(() => {
  const champ = document.activeElement;
  if (champ && /^(TEXTAREA|INPUT)$/.test(champ.tagName) && champ.type !== "password") {
    try {
      const morceau = champ.value.slice(champ.selectionStart, champ.selectionEnd);
      if (morceau) {
        return morceau;
      }
    } catch {
      // Certains champs (cases à cocher, dates…) n'ont pas de sélection.
    }
  }
  // Sans ce contrôle, Firefox peut renvoyer l'ancienne sélection d'un champ qu'on a quitté.
  const selection = window.getSelection();
  return selection.type === "Range" ? selection.toString() : "";
})();
