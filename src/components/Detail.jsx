// Affichage en lecture seule des informations d'une fiche (modale de consultation).
// champs : tableau de [libellé, valeur] ; ajouter un 3e élément « true » pour occuper toute la largeur.
export default function Detail({ champs }) {
  return (
    <dl className="detail-grid">
      {champs.map(([libelle, valeur, pleineLargeur]) => (
        <div key={libelle} className={pleineLargeur ? 'detail-item full-width' : 'detail-item'}>
          <dt>{libelle}</dt>
          <dd>{valeur === '' || valeur === null || valeur === undefined ? '—' : valeur}</dd>
        </div>
      ))}
    </dl>
  )
}
