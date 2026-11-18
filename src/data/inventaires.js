// Données de départ des inventaires.
// theorique = stock de l'article au moment de la création du comptage.
// statut : « En cours » (modifiable) puis « Clôturé » (lecture seule).
const inventaires = [
  { id: 1, reference: 'INV-0001', articleId: 1, entrepotId: 1, theorique: 15, physique: 14, date: '2026-11-12', observations: 'Un article manquant', statut: 'Clôturé' },
  { id: 2, reference: 'INV-0002', articleId: 2, entrepotId: 1, theorique: 45, physique: 45, date: '2026-11-12', observations: 'Aucun écart', statut: 'En cours' }
]

export default inventaires
