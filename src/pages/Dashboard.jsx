import { Link } from 'react-router-dom'

import StatCard from '../components/StatCard'
import Icon from '../components/Icon'
import { formaterDate } from '../utils/outils'

// Le tableau de bord calcule ses chiffres à partir des données réelles de l'application.
export default function Dashboard({ articles, fournisseurs, historique, parametres }) {
  const articlesActifs = articles.filter(article => article.statut === 'Actif')
  const stockTotal = articlesActifs.reduce((total, article) => total + article.stock, 0)
  const articlesEnAlerte = articlesActifs.filter(article => article.stock <= article.seuilAlerte)
  const fournisseursActifs = fournisseurs.filter(fournisseur => fournisseur.statut === 'Actif')
  const activitesRecentes = historique.slice(0, 5)

  return (
    <section className="page">
      <div className="welcome">
        <h1><Icon name="dashboard" className="page-title-icon" /> Bonjour, bienvenue !</h1>
        <p>Voici un aperçu de votre gestion de stock.</p>
      </div>

      <div className="stats">
        <StatCard
          title="Articles actifs"
          value={articlesActifs.length}
          description={`${articles.length} article(s) enregistré(s) au total`}
          icon="articles"
        />
        <StatCard
          title="Stock disponible"
          value={stockTotal}
          description="Unités en stock (articles actifs)"
          icon="stock"
        />
        <StatCard
          title="Alertes de stock"
          value={articlesEnAlerte.length}
          description="Articles au seuil d’alerte ou en dessous"
          icon="alert"
        />
        <StatCard
          title="Fournisseurs actifs"
          value={fournisseursActifs.length}
          description={`${fournisseurs.length} fournisseur(s) enregistré(s)`}
          icon="suppliers"
        />
      </div>

      <div className="dashboard-columns">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Activités récentes</h2>
              <p>Les 5 dernières opérations</p>
            </div>
            <Link to="/historique" className="btn btn-secondary btn-sm"><Icon name="history" /> Tout voir</Link>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr><th>Date</th><th>Opération</th><th>Détail</th></tr>
              </thead>
              <tbody>
                {activitesRecentes.map(operation => (
                  <tr key={operation.id}>
                    <td>{formaterDate(operation.date, parametres.formatDate)}</td>
                    <td>{operation.action}</td>
                    <td>{operation.detail}</td>
                  </tr>
                ))}
                {activitesRecentes.length === 0 && (
                  <tr><td colSpan="3" className="empty-state">Aucune opération pour le moment.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Articles à surveiller</h2>
              <p>Stock au seuil d’alerte ou en dessous</p>
            </div>
            <Link to="/mouvements" className="btn btn-secondary btn-sm"><Icon name="movements" /> Mouvements</Link>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr><th>Article</th><th>Stock</th><th>Seuil</th></tr>
              </thead>
              <tbody>
                {articlesEnAlerte.map(article => (
                  <tr key={article.id}>
                    <td><strong>{article.nom}</strong><small>{article.reference}</small></td>
                    <td><span className="stock-low">{article.stock} {article.unite}</span></td>
                    <td>{article.seuilAlerte}</td>
                  </tr>
                ))}
                {articlesEnAlerte.length === 0 && (
                  <tr><td colSpan="3" className="empty-state">Aucun article en alerte.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
