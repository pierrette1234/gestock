import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import { formaterDate, formaterPrix, nomDe } from '../utils/outils'

// Liste des rapports disponibles. « avecPeriode » : le rapport peut être filtré par dates.
const rapports = [
  { id: 1, nom: 'État général du stock', description: 'Vue d’ensemble des articles, des quantités et des seuils d’alerte.', periode: 'Situation actuelle', categorie: 'Stock', avecPeriode: false },
  { id: 2, nom: 'Mouvements de stock', description: 'Récapitulatif des entrées, sorties et transferts.', periode: 'Période au choix', categorie: 'Mouvements', avecPeriode: true },
  { id: 3, nom: 'État des inventaires', description: 'Comparaison des quantités théoriques et physiques.', periode: 'Période au choix', categorie: 'Inventaires', avecPeriode: true },
  { id: 4, nom: 'Liste des fournisseurs', description: 'Répertoire des fournisseurs et de leurs coordonnées.', periode: 'Situation actuelle', categorie: 'Fournisseurs', avecPeriode: false },
  { id: 5, nom: 'Valorisation du stock', description: 'Estimation de la valeur du stock selon les prix d’achat.', periode: 'Situation actuelle', categorie: 'Stock', avecPeriode: false }
]

// Transforme un tableau en fichier CSV (séparateur « ; » pour Excel en français) et le télécharge
function exporterCsv(nomFichier, colonnes, lignes) {
  const proteger = valeur => `"${String(valeur).replace(/"/g, '""')}"`
  const contenu = [colonnes, ...lignes].map(ligne => ligne.map(proteger).join(';')).join('\r\n')
  const blob = new Blob(['\uFEFF' + contenu], { type: 'text/csv;charset=utf-8;' })
  const lien = document.createElement('a')
  lien.href = URL.createObjectURL(blob)
  lien.download = nomFichier
  lien.click()
  URL.revokeObjectURL(lien.href)
}

export default function Rapports({ articles, fournisseurs, mouvements, inventaires, entrepots, parametres }) {
  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState('Toutes')
  const [selection, setSelection] = useState(null)
  const [dateDebut, setDateDebut] = useState('')
  const [dateFin, setDateFin] = useState('')

  const texte = recherche.toLowerCase()
  const resultats = rapports.filter(rapport => {
    const correspondRecherche =
      rapport.nom.toLowerCase().includes(texte) ||
      rapport.description.toLowerCase().includes(texte)
    const correspondCategorie = categorie === 'Toutes' || rapport.categorie === categorie
    return correspondRecherche && correspondCategorie
  })

  const rapportSelectionne = rapports.find(rapport => rapport.id === selection)

  function dansLaPeriode(date) {
    return (!dateDebut || date >= dateDebut) && (!dateFin || date <= dateFin)
  }

  // Construit les colonnes et les lignes du rapport choisi à partir des données de l'application
  function construireRapport(id) {
    if (id === 1) {
      return {
        colonnes: ['Référence', 'Désignation', 'Stock', 'Seuil d’alerte', 'Situation', 'Statut'],
        lignes: articles.map(a => [
          a.reference, a.nom, `${a.stock} ${a.unite}`, a.seuilAlerte,
          a.stock === 0 ? 'Rupture' : a.stock <= a.seuilAlerte ? 'Alerte' : 'Normal', a.statut
        ])
      }
    }
    if (id === 2) {
      return {
        colonnes: ['Référence', 'Type', 'Article', 'Quantité', 'Entrepôt', 'Date', 'Motif'],
        lignes: mouvements.filter(m => dansLaPeriode(m.date)).map(m => [
          m.reference, m.type, nomDe(articles, m.articleId), m.quantite,
          nomDe(entrepots, m.entrepotId) +
            (m.type === 'Transfert' ? ` → ${nomDe(entrepots, m.entrepotDestinationId)}` : ''),
          formaterDate(m.date, parametres.formatDate), m.motif || '—'
        ])
      }
    }
    if (id === 3) {
      return {
        colonnes: ['Référence', 'Article', 'Entrepôt', 'Théorique', 'Physique', 'Écart', 'Date', 'Statut'],
        lignes: inventaires.filter(i => dansLaPeriode(i.date)).map(i => [
          i.reference, nomDe(articles, i.articleId), nomDe(entrepots, i.entrepotId),
          i.theorique, i.physique, i.physique - i.theorique,
          formaterDate(i.date, parametres.formatDate), i.statut
        ])
      }
    }
    if (id === 4) {
      return {
        colonnes: ['Référence', 'Nom', 'Contact', 'Téléphone', 'E-mail', 'Ville', 'Statut'],
        lignes: fournisseurs.map(f => [
          f.reference, f.nom, f.contact || '—', f.telephone, f.email, f.ville || '—', f.statut
        ])
      }
    }
    // id === 5 : valorisation = stock × prix d'achat
    const lignes = articles.map(a => [
      a.reference, a.nom, a.stock, formaterPrix(a.prixAchat, parametres.devise),
      formaterPrix(a.stock * a.prixAchat, parametres.devise)
    ])
    const total = articles.reduce((somme, a) => somme + a.stock * a.prixAchat, 0)
    lignes.push(['', 'TOTAL', '', '', formaterPrix(total, parametres.devise)])
    return { colonnes: ['Référence', 'Désignation', 'Stock', 'Prix d’achat', 'Valeur du stock'], lignes }
  }

  const donneesRapport = rapportSelectionne ? construireRapport(rapportSelectionne.id) : null

  function choisirRapport(rapport) {
    setSelection(rapport.id)
    setDateDebut('')
    setDateFin('')
  }

  return (
    <section className="page">
      <PageHeader
        titre="Rapports"
        description="Consultez les états et synthèses de votre gestion de stock."
        icone="reports"
      />

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Rapports disponibles</h2>
            <p>Sélectionnez un rapport pour afficher ses données.</p>
          </div>
          <div className="panel-filters">
            <select className="form-control" value={categorie} onChange={e => setCategorie(e.target.value)} aria-label="Catégorie du rapport">
              <option value="Toutes">Toutes les catégories</option>
              <option value="Stock">Stock</option>
              <option value="Mouvements">Mouvements</option>
              <option value="Inventaires">Inventaires</option>
              <option value="Fournisseurs">Fournisseurs</option>
            </select>
            <input
              type="search"
              className="form-control search-input"
              placeholder="Rechercher un rapport..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              aria-label="Rechercher un rapport"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom du rapport</th>
                <th>Description</th>
                <th>Catégorie</th>
                <th>Période</th>
                <th className="col-actions">Action</th>
              </tr>
            </thead>
            <tbody>
              {resultats.map(rapport => (
                <tr
                  key={rapport.id}
                  className={selection === rapport.id ? 'row-clickable row-selected' : 'row-clickable'}
                  tabIndex="0"
                  onClick={() => choisirRapport(rapport)}
                  onKeyDown={e => { if (e.key === 'Enter') choisirRapport(rapport) }}
                >
                  <td><strong>{rapport.nom}</strong></td>
                  <td>{rapport.description}</td>
                  <td>{rapport.categorie}</td>
                  <td>{rapport.periode}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm"
                        onClick={e => { e.stopPropagation(); choisirRapport(rapport) }}>
                        <Icon name="view" /> Consulter
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {resultats.length === 0 && (
                <tr><td colSpan="5" className="empty-state">Aucun rapport trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {rapportSelectionne && donneesRapport && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>{rapportSelectionne.nom}</h2>
              <p>{rapportSelectionne.description}</p>
            </div>
            <div className="panel-filters">
              <button
                type="button"
                className="btn btn-primary"
                disabled={donneesRapport.lignes.length === 0}
                onClick={() => exporterCsv(
                  `${rapportSelectionne.nom.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
                  donneesRapport.colonnes,
                  donneesRapport.lignes
                )}
              >
                <Icon name="download" /> Exporter en CSV
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setSelection(null)}><Icon name="close" /> Fermer</button>
            </div>
          </div>

          {rapportSelectionne.avecPeriode && (
            <div className="form-grid filters-row">
              <div className="form-group">
                <label htmlFor="rapport-debut">Date de début</label>
                <input id="rapport-debut" type="date" className="form-control" value={dateDebut} onChange={e => setDateDebut(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="rapport-fin">Date de fin</label>
                <input id="rapport-fin" type="date" className="form-control" value={dateFin} onChange={e => setDateFin(e.target.value)} />
              </div>
            </div>
          )}

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>{donneesRapport.colonnes.map(colonne => <th key={colonne}>{colonne}</th>)}</tr>
              </thead>
              <tbody>
                {donneesRapport.lignes.map((ligne, index) => (
                  <tr key={index}>
                    {ligne.map((valeur, i) => <td key={i}>{valeur}</td>)}
                  </tr>
                ))}
                {donneesRapport.lignes.length === 0 && (
                  <tr>
                    <td colSpan={donneesRapport.colonnes.length} className="empty-state">
                      Aucune donnée pour cette période.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
