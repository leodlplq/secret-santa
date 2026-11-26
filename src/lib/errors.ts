export const ERROR_MESSAGES: Record<string, string> = {
  "mdp-requis": "Merci de saisir le mot de passe.",
  identifiants: "Mot de passe incorrect.",
  "trop-de-tentatives":
    "Trop de tentatives. Réessaie dans quelques minutes.",
  "admin-non-configure":
    "Aucun mot de passe administrateur n'est configuré sur le serveur.",
  "nom-requis": "Le nom du Secret Santa est obligatoire.",
  "date-invalide": "La date saisie n'est pas valide.",
  "santa-introuvable": "Ce Secret Santa n'existe pas.",
  "participants-insuffisants":
    "Il faut au moins deux participants pour lancer le tirage.",
  "tirage-impossible":
    "Le tirage n'a pas pu être réalisé. Réessaie ou vérifie les contraintes.",
  "deja-verrouille": "Ce Secret Santa est déjà verrouillé.",
  "verrouille":
    "Le tirage est verrouillé : les participants ne peuvent plus être modifiés.",
  "participant-doublon": "Ce prénom est déjà présent dans ce Secret Santa.",
  "participant-requis": "Le prénom du participant est obligatoire.",
  "nom-trop-long": "Le prénom est trop long (80 caractères maximum).",
  "participant-introuvable": "Ce participant n'existe pas.",
  "lien-invalide": "L'action demandée est invalide.",
};

export function errorMessage(code: string | undefined): string | null {
  if (!code) {
    return null;
  }

  return ERROR_MESSAGES[code] ?? "Une erreur est survenue.";
}
