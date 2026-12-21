import { calculateWeightedRisk } from '../utils/risk.js';

export default function CompareView({
  comparedHomes,
  factors,
  weights,
  budgetMonthly,
  onRemoveHome,
  onClearCompare,
}) {
  if (comparedHomes.length === 0) {
    return null;
  }

  return (
    <section
      className="card compare-section"
      aria-label="Compare two homes"
    >
      <div className="section-heading-row">
        <div>
          <span className="demo-pill">Demo data</span>
          <h2 className="card-title compare-title">Compare two homes</h2>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          onClick={onClearCompare}
        >
          Clear compare
        </button>
      </div>

      {comparedHomes.length === 1 ? (
        <p className="muted-text">
          Selected <strong>{comparedHomes[0].name}</strong>. Click{' '}
          <strong>Compare</strong> on one more home above to view them side by
          side.
        </p>
      ) : (
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">Detail</th>
                {comparedHomes.map((home) => (
                  <th key={home.id} scope="col">
                    <div className="compare-col-head">
                      <span>{home.name}</span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onRemoveHome(home.id)}
                        aria-label={`Remove ${home.name} from compare`}
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">District &amp; size</th>
                {comparedHomes.map((home) => (
                  <td key={home.id}>
                    {home.district} · {home.bhk}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Monthly rent</th>
                {comparedHomes.map((home) => {
                  const withinBudget = home.rentMonthly <= budgetMonthly;
                  return (
                    <td key={home.id}>
                      <strong>
                        ₹{home.rentMonthly.toLocaleString('en-IN')}
                      </strong>{' '}
                      <span
                        className={`status-tag ${
                          withinBudget ? 'is-ok' : 'is-warn'
                        }`}
                      >
                        {withinBudget ? 'Within budget' : 'Over budget'}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th scope="row">Weighted risk score (0–100)</th>
                {comparedHomes.map((home) => {
                  const { score } = calculateWeightedRisk(
                    home.risks,
                    weights,
                    factors
                  );
                  return (
                    <td key={home.id}>
                      <strong>{score}/100</strong>{' '}
                      <span className="muted-text">(higher = riskier)</span>
                    </td>
                  );
                })}
              </tr>
              {factors.map((factor) => {
                const a = comparedHomes[0].risks[factor.key] ?? 0;
                const b = comparedHomes[1].risks[factor.key] ?? 0;
                return (
                  <tr key={factor.key}>
                    <th scope="row">{factor.label}</th>
                    <td className={a < b ? 'is-lower-risk' : ''}>
                      {a}/100{a < b ? ' (lower risk)' : ''}
                    </td>
                    <td className={b < a ? 'is-lower-risk' : ''}>
                      {b}/100{b < a ? ' (lower risk)' : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
