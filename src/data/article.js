// Données de départ des articles.
// categorieId renvoie à l'id d'une catégorie (data/categories.js).
// stock n'est jamais saisi à la main : il change uniquement avec les mouvements de stock.
const articles = [
  { id: 1, reference: 'ART-0001', nom: 'Ordinateur HP ProBook', description: 'Ordinateur portable professionnel', categorieId: 1, unite: 'Pièce', prixAchat: 200000, prixVente: 250000, seuilAlerte: 5, stock: 15, statut: 'Actif' },
  { id: 2, reference: 'ART-0002', nom: 'Souris sans fil Logitech', description: 'Souris sans fil USB', categorieId: 2, unite: 'Pièce', prixAchat: 6000, prixVente: 8500, seuilAlerte: 10, stock: 45, statut: 'Actif' },
  { id: 3, reference: 'ART-0003', nom: 'Clavier mécanique', description: 'Clavier mécanique USB', categorieId: 2, unite: 'Pièce', prixAchat: 13000, prixVente: 18000, seuilAlerte: 5, stock: 4, statut: 'Actif' },
  { id: 4, reference: 'HP-450-PRO', nom: 'Imprimante HP LaserJet', description: 'Imprimante laser monochrome', categorieId: 3, unite: 'Pièce', prixAchat: 95000, prixVente: 120000, seuilAlerte: 3, stock: 0, statut: 'Inactif' }
]

export default articles
