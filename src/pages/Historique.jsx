import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import { formaterDate } from '../utils/outils'

// Page de consultation uniquement : l'historique est une trace, on ne le modifie pas.
export default function Historique({ historique, parametres }) {
  const [recherche, setRecherche] = useState('')
  const [type, setType] = useState('Tous')
  const [dateDebut, setDateDebut] = useState('')
  const [dateFin, setDateFin] = useState('')

  // Les types proposés sont ceux qui existent réellement dans le journal
  const types = [...new Set(historique.map(operation => operation.action))]

  const texte = recherche.toLowerCase()
  const resultats = historique.filter(operation => {
    const correspondRecherche =
      operation.reference.toLowerCase().includes(texte) ||
      operation.detail.toLowerCase().includes(texte) ||
      operation.action.toLowerCase().includes(texte) ||
      operation.utilisateur.toLowerCase().includes(texte)
    const correspondType = type === 'Tous' || operation.action === type
    const correspondDebut = !dateDebut || operation.date >= dateDebut
    const correspondFin = !dateFin || operation.date <= dateFin
    return correspondRecherche && correspondType && correspondDebut && correspondFin
  })

  function reinitialiserFiltres() {
    setRecherche('')
    setType('Tous')
    setDateDebut('')
    setDateFin('')
  }

  return (
    <section className="page">
      <PageHeader
        titre="Historique"
        description="Consultez les opérations réalisées dans Gestock."
        icone="history"
      />

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Journal des opérations</h2>
            <p>{resultats.length} opération(s) affichée(s)</p>
          </div>
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher une opération..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            aria-label="Rechercher une opération"
          />
        </div>

        <div className="form-grid form-grid-3 filters-row">
          <div className="form-group">
            <label htmlFor="histo-type">Type d'opération</label>
            <select id="histo-type" className="form-control" value={type} onChange={e => setType(e.target.value)}>
              <option value="Tous">Toutes les opérations</option>
              {types.map(action => <option key={action} value={action}>{action}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="histo-debut">Date de début</label>
            <input id="histo-debut" type="date" className="form-control" value={dateDebut} onChange={e => setDateDebut(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="histo-fin">Date de fin</label>
            <input id="histo-fin" type="date" className="form-control" value={dateFin} onChange={e => setDateFin(e.target.value)} />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Heure</th>
                <th>Opération</th>
                <th>Référence</th>
                <th>Détail</th>
                <th>Utilisateur</th>
              </tr>
            </thead>
            <tbody>
              {resultats.map(operation => (
                <tr key={operation.id}>
                  <td>{formaterDate(operation.date, parametres.formatDate)}</td>
                  <td>{operation.heure}</td>
                  <td>{operation.action}</td>
                  <td className="cell-reference">{operation.reference}</td>
                  <td>{operation.detail}</td>
                  <td>{operation.utilisateur}</td>
                </tr>
              ))}
              {resultats.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Aucune opération ne correspond aux critères.{' '}
                    <button type="button" className="link-btn" onClick={reinitialiserFiltres}>
                      <Icon name="reset" /> Réinitialiser les filtres
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
