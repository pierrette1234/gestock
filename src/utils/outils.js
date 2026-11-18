// Petites fonctions utilitaires partagées par plusieurs pages.

// Crée la prochaine référence d'une liste : ART-0001, ART-0002, ...
// Exemple : genererReference(articles, 'ART')
export function genererReference(liste, prefixe) {
  const numeros = liste.map(element => {
    const resultat = String(element.reference).match(new RegExp('^' + prefixe + '-(\\d+)$'))
    return resultat ? Number(resultat[1]) : 0
  })
  return `${prefixe}-${String(Math.max(0, ...numeros) + 1).padStart(4, '0')}`
}

// Vrai si une autre fiche de la liste porte déjà cette référence (sans tenir compte de la casse)
export function referenceExiste(liste, reference, idIgnore = null) {
  return liste.some(element =>
    element.reference.toLowerCase() === reference.toLowerCase() && element.id !== idIgnore
  )
}

// 250000 -> « 250 000 FCFA »
export function formaterPrix(prix, devise = 'FCFA') {
  return new Intl.NumberFormat('fr-FR').format(prix) + ' ' + devise
}

// '2026-11-12' -> '12/11/2026' selon le format choisi dans les paramètres
export function formaterDate(date, format = 'JJ/MM/AAAA') {
  if (!date) return '—'
  const [annee, mois, jour] = date.split('-')
  if (format === 'AAAA-MM-JJ') return `${annee}-${mois}-${jour}`
  if (format === 'MM/JJ/AAAA') return `${mois}/${jour}/${annee}`
  return `${jour}/${mois}/${annee}`
}

// Date du jour au format AAAA-MM-JJ (heure locale)
export function dateDuJour() {
  const maintenant = new Date()
  const mois = String(maintenant.getMonth() + 1).padStart(2, '0')
  const jour = String(maintenant.getDate()).padStart(2, '0')
  return `${maintenant.getFullYear()}-${mois}-${jour}`
}

// Heure actuelle au format HH:MM
export function heureActuelle() {
  const maintenant = new Date()
  const heures = String(maintenant.getHours()).padStart(2, '0')
  const minutes = String(maintenant.getMinutes()).padStart(2, '0')
  return `${heures}:${minutes}`
}

// Retrouve un élément d'une liste par son id et renvoie son nom (ou un tiret)
export function nomDe(liste, id) {
  const element = liste.find(item => item.id === Number(id))
  return element ? element.nom : '—'
}
