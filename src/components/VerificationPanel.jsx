export default function VerificationPanel({
  userView,
  items,
  verificationState,
  tenantName,
  ownerName,
  onOwnerRequest,
  onTenantApprove,
  onTenantDecline,
  onResetDemo,
}) {
  return (
    <section
      className="card verification-section"
      aria-label="Consent-based verification"
    >
      <div className="section-heading-row">
        <div>
          <span className="demo-pill">Demo data</span>
          <h2 className="card-title compare-title">
            Consent-based verification
          </h2>
        </div>
        <button type="button" className="btn btn-sm" onClick={onResetDemo}>
          Reset verification
        </button>
      </div>

      <p className="muted-text">
        {userView === 'owner'
          ? `As ${ownerName}, request verification items from ${tenantName}. Status shows Shared or Not shared only.`
          : `As ${tenantName}, approve or decline each item requested by ${ownerName}. No files are uploaded in this demo.`}
      </p>

      <div className="verification-list">
        {items.map((item) => {
          const current = verificationState[item.key] || {
            requested: false,
            shared: false,
          };
          const statusLabel = current.shared ? 'Shared' : 'Not shared';

          return (
            <div key={item.key} className="verification-row">
              <div className="verification-info">
                <span className="verification-name">{item.label}</span>
                <span
                  className={`status-tag ${
                    current.shared ? 'is-ok' : ''
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="verification-actions">
                {userView === 'owner' ? (
                  current.shared ? (
                    <span className="muted-text verification-note">
                      Consent granted by {tenantName}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={current.requested}
                      onClick={() => onOwnerRequest(item.key)}
                    >
                      {current.requested ? 'Requested' : 'Request'}
                    </button>
                  )
                ) : current.requested ? (
                  <>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        !current.shared ? 'btn-primary' : ''
                      }`}
                      disabled={current.shared}
                      onClick={() => onTenantApprove(item.key)}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onTenantDecline(item.key)}
                    >
                      Decline
                    </button>
                  </>
                ) : (
                  <span className="muted-text verification-note">
                    {current.shared
                      ? 'Approved'
                      : 'Not requested by owner'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
