import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'

// Page de configuration : on garde un vrai formulaire (pas de CRUD ni de modale ici).
export default function Parametres({ parametres, setParametres, ajouterHistorique }) {
  // « brouillon » = ce qui est tapé dans le formulaire, avant d'enregistrer
  const [brouillon, setBrouillon] = useState(parametres)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  function modifierChamp(e) {
    setBrouillon({ ...brouillon, [e.target.name]: e.target.value })
    setMessage('')
    setErreur('')
  }

  function enregistrer(e) {
    e.preventDefault()

    if (!brouillon.entreprise.trim()) {
      setErreur('Le nom de l’organisation est obligatoire.')
      return
    }

    if (brouillon.seuilAlerte === '' || isNaN(Number(brouillon.seuilAlerte)) || Number(brouillon.seuilAlerte) < 0) {
      setErreur('Le seuil d’alerte doit être un nombre positif ou nul.')
      return
    }

    setParametres({ ...brouillon, entreprise: brouillon.entreprise.trim() })
    ajouterHistorique('Modification', 'PARAM', 'Modification des paramètres généraux')
    setMessage('Paramètres enregistrés.')
  }

  function annuler() {
    setBrouillon(parametres)
    setMessage('')
    setErreur('')
  }

  return (
    <section className="page">
      <PageHeader
        titre="Paramètres"
        description="Configurez le fonctionnement général de Gestock."
        icone="settings"
      />

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Configuration générale</h2>
            <p>Informations et préférences de votre organisation.</p>
          </div>
        </div>

        <form onSubmit={enregistrer} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="param-entreprise">Nom de l'organisation</label>
              <input id="param-entreprise" name="entreprise" className="form-control" value={brouillon.entreprise} onChange={modifierChamp} placeholder="Nom de l'organisation" />
            </div>

            <div className="form-group">
              <label htmlFor="param-devise">Devise</label>
              <select id="param-devise" name="devise" className="form-control" value={brouillon.devise} onChange={modifierChamp}>
                <option value="FCFA">FCFA</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="USD">Dollar (USD)</option>
              </select>
              <small className="form-hint">Utilisée pour l’affichage des prix.</small>
            </div>

            <div className="form-group">
              <label htmlFor="param-langue">Langue de l'application</label>
              <select id="param-langue" name="langue" className="form-control" value={brouillon.langue} onChange={modifierChamp}>
                <option value="Français">Français</option>
                <option value="English">English</option>
              </select>
              <small className="form-hint">Seul le français est disponible pour le moment.</small>
            </div>

            <div className="form-group">
              <label htmlFor="param-format-date">Format de date</label>
              <select id="param-format-date" name="formatDate" className="form-control" value={brouillon.formatDate} onChange={modifierChamp}>
                <option value="JJ/MM/AAAA">JJ/MM/AAAA</option>
                <option value="AAAA-MM-JJ">AAAA-MM-JJ</option>
                <option value="MM/JJ/AAAA">MM/JJ/AAAA</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="param-reference">Génération des références (articles)</label>
              <select id="param-reference" name="referenceAutomatique" className="form-control" value={brouillon.referenceAutomatique} onChange={modifierChamp}>
                <option value="Oui">Automatique</option>
                <option value="Non">Manuelle</option>
              </select>
              <small className="form-hint">Choix proposé par défaut à la création d’un article.</small>
            </div>

            <div className="form-group">
              <label htmlFor="param-seuil">Seuil d'alerte par défaut</label>
              <input id="param-seuil" type="number" min="0" name="seuilAlerte" className="form-control" value={brouillon.seuilAlerte} onChange={modifierChamp} />
              <small className="form-hint">Valeur proposée à la création d’un article.</small>
            </div>
          </div>

          {erreur && <div className="alert alert-error" role="alert">{erreur}</div>}
          {message && <div className="alert alert-success" role="status">{message}</div>}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={annuler}><Icon name="reset" /> Annuler les modifications</button>
            <button type="submit" className="btn btn-primary"><Icon name="save" /> Enregistrer les paramètres</button>
          </div>
        </form>

        <p className="table-help">
          Les paramètres restent actifs tant que la page n’est pas rechargée : leur sauvegarde permanente viendra avec le backend.
        </p>
      </div>
    </section>
  )
}
