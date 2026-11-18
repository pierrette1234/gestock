// Données de départ des mouvements de stock.
// Un mouvement enregistré est « Validé » : il ne se modifie plus et ne se supprime pas.
// entrepotDestinationId ne sert que pour un Transfert.
const mouvements = [
  { id: 1, reference: 'MVT-0001', type: 'Entrée', articleId: 1, quantite: 10, entrepotId: 1, entrepotDestinationId: null, date: '2026-11-10', motif: 'Approvisionnement', statut: 'Validé', utilisateur: 'Administrateur' },
  { id: 2, reference: 'MVT-0002', type: 'Sortie', articleId: 2, quantite: 5, entrepotId: 1, entrepotDestinationId: null, date: '2026-11-12', motif: 'Vente', statut: 'Validé', utilisateur: 'Administrateur' }
]

export default mouvements
