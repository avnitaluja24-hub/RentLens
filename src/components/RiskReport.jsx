import {
  calculateWeightedRisk,
  getRiskBand,
} from '../utils/risk.js';

export default function RiskReport({
  home,
  factors,
  weights,
  onWeightChange,
  onResetWeights,
}) {
  if (!home) return null;

  const { score, usedFallback } = calculateWeightedRisk(
    home.risks,
    weights,
    factors
  );
  const band = getRiskBand(score);

  return (
    <section
      className="card risk-report"
      aria-label={`Risk report for ${home.name}`}
    >
      <div className="risk-header">
        <div>
          <div className="property-meta-row">
            <span className="demo-pill">Demo data</span>
            <span className="muted-text">
              {home.bhk} · {home.district}
            </span>
          </div>
          <h2 className="card-title">Risk report: {home.name}</h2>
          <p className="muted-text">
            Score from 0 to 100 based on your factor weights (higher = riskier).
          </p>
        </div>

        <div className="risk-score-box" aria-live="polite">
          <span className="risk-score-value">{score}</span>
          <span className="risk-score-max">/ 100</span>
          <span className={`status-tag ${band.tone}`}>{band.label}</span>
        </div>
      </div>

      {usedFallback && (
        <p className="muted-text risk-fallback-note">
          All sliders are at 0, so this score shows an equal-weight average.
        </p>
      )}

      <div className="risk-grid">
        <div className="risk-breakdown">
          <div className="section-heading-row">
            <h3 className="subsection-heading">Factor breakdown &amp; weights</h3>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onResetWeights}
            >
              Reset weights
            </button>
          </div>

          <div className="factor-list">
            {factors.map((factor) => {
              const value = home.risks[factor.key] ?? 0;
              const weight = weights[factor.key] ?? 3;
              const sliderId = `weight-slider-${factor.key}`;

              return (
                <div key={factor.key} className="factor-row">
                  <div className="factor-top">
                    <div>
                      <span className="factor-name">{factor.label}</span>
                      <span className="factor-desc muted-text">
                        {' '}
                        — {factor.description}
                      </span>
                    </div>
                    <span className="factor-score">{value}/100</span>
                  </div>

                  <div className="bar-track" aria-hidden="true">
                    <div
                      className="bar-fill"
                      style={{ width: `${value}%` }}
                    />
                  </div>

                  <div className="slider-row">
                    <label htmlFor={sliderId} className="slider-label">
                      Your priority weight: <strong>{weight}</strong>/5
                    </label>
                    <input
                      id={sliderId}
                      type="range"
                      min="0"
                      max="5"
                      step="1"
                      value={weight}
                      aria-valuetext={`${weight} out of 5`}
                      onChange={(e) =>
                        onWeightChange(factor.key, Number(e.target.value))
                      }
                      className="weight-slider"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="owner-questions-box">
          <h3 className="subsection-heading">Questions for the owner</h3>
          <p className="muted-text questions-intro">
            Use these prompts when speaking with Rajesh Verma about {home.name}:
          </p>
          <ul className="questions-list">
            {home.ownerQuestions.map((question, index) => (
              <li key={index}>{question}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
