// Pastille de statut. Une seule table de couleurs pour toute l'application,
// afin que « Actif », « Validé », « En cours »... aient le même aspect partout.
import Icon from './Icon'

const couleurs = {
  Actif: 'success',
  Inactif: 'muted',
  Validé: 'success',
  Clôturé: 'info',
  'En cours': 'warning',
  Entrée: 'success',
  Sortie: 'danger',
  Transfert: 'info'
}

const icones = {
  Actif: 'enable',
  Inactif: 'disable',
  Validé: 'enable',
  Clôturé: 'enable',
  'En cours': 'clock',
  Entrée: 'incoming',
  Sortie: 'outgoing',
  Transfert: 'movements'
}

export default function StatusBadge({ statut }) {
  return (
    <span className={`badge badge-${couleurs[statut] || 'muted'}`}>
      {icones[statut] && <Icon name={icones[statut]} />}
      {statut}
    </span>
  )
}
