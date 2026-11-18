// Carte statistique (réservée au Dashboard)
import Icon from './Icon'

export default function StatCard({ title, value, description, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-heading">
        <p>{title}</p>
        <span className="stat-icon"><Icon name={icon} /></span>
      </div>
      <h2>{value}</h2>
      <span>{description}</span>
    </div>
  )
}
