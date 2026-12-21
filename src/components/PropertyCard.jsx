export default function PropertyCard({
  home,
  budgetMonthly,
  riskScore,
  isSelected,
  isCompared,
  onSelectHome,
  onToggleCompare,
  onContactOwner,
}) {
  const withinBudget = home.rentMonthly <= budgetMonthly;

  return (
    <article
      className={`card property-card ${isSelected ? 'is-selected' : ''}`}
      aria-label={`${home.name}, ${home.district}`}
    >
      <div className="property-header">
        <div>
          <div className="property-meta-row">
            <span className="demo-pill">Demo data</span>
            <span className="muted-text">
              {home.bhk} · {home.district}
            </span>
          </div>
          <h3 className="property-title">{home.name}</h3>
        </div>
        <div className="property-price">
          ₹{home.rentMonthly.toLocaleString('en-IN')}
          <span className="price-unit">/mo</span>
        </div>
      </div>

      <p className="property-summary muted-text">{home.summary}</p>

      <div className="property-tags">
        <span className="status-tag">
          Risk: <strong>{riskScore}/100</strong>
        </span>
        <span className={`status-tag ${withinBudget ? 'is-ok' : 'is-warn'}`}>
          {withinBudget
            ? `Within ₹${budgetMonthly.toLocaleString('en-IN')} budget`
            : `Above ₹${budgetMonthly.toLocaleString('en-IN')} budget`}
        </span>
        {typeof home.distanceKm === 'number' && (
          <span className="status-tag">
            {home.distanceKm.toFixed(1)} km away
          </span>
        )}
      </div>

      <div className="property-actions">
        <button
          type="button"
          className={`btn ${isSelected ? 'btn-primary' : ''}`}
          onClick={() => onSelectHome(home.id)}
        >
          {isSelected ? 'Selected' : 'View risk report'}
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={isCompared}
          onClick={() => onToggleCompare(home.id)}
        >
          {isCompared ? 'In compare' : 'Compare'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => onContactOwner(home.id)}
        >
          Contact owner
        </button>
      </div>
    </article>
  );
}
