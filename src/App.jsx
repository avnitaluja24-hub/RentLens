import { useEffect, useMemo, useState } from 'react';
import demoData from './data/demoData.json';
import { findNearbyHomes } from './utils/geo.js';
import { DEFAULT_WEIGHTS, calculateWeightedRisk } from './utils/risk.js';
import Header from './components/Header.jsx';
import SearchMap from './components/SearchMap.jsx';
import PropertyCard from './components/PropertyCard.jsx';
import RiskReport from './components/RiskReport.jsx';
import CompareView from './components/CompareView.jsx';
import ContactModal from './components/ContactModal.jsx';
import VerificationPanel from './components/VerificationPanel.jsx';

const REQUESTS_STORAGE_KEY = 'rentlens_demo_requests_v1';
const VERIFICATION_STORAGE_KEY = 'rentlens_verification_v1';

const DEFAULT_VERIFICATION_STATE = {
  id: { requested: false, shared: false },
  incomeProof: { requested: false, shared: false },
  landlordReference: { requested: false, shared: false },
};

function loadSavedRequests() {
  try {
    const raw = localStorage.getItem(REQUESTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadSavedVerification() {
  try {
    const raw = localStorage.getItem(VERIFICATION_STORAGE_KEY);
    return raw
      ? { ...DEFAULT_VERIFICATION_STATE, ...JSON.parse(raw) }
      : DEFAULT_VERIFICATION_STATE;
  } catch {
    return DEFAULT_VERIFICATION_STATE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('rent');
  const [userView, setUserView] = useState('tenant');

  const [searchCenter, setSearchCenter] = useState(demoData.defaultCenter);
  const [searchedLabel, setSearchedLabel] = useState('');
  const [selectedHomeId, setSelectedHomeId] = useState(demoData.homes[0].id);
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [compareIds, setCompareIds] = useState([]);
  const [contactHomeId, setContactHomeId] = useState(null);
  const [contactRequests, setContactRequests] = useState(loadSavedRequests);
  const [verificationState, setVerificationState] = useState(
    loadSavedVerification
  );
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(
        REQUESTS_STORAGE_KEY,
        JSON.stringify(contactRequests)
      );
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [contactRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(
        VERIFICATION_STORAGE_KEY,
        JSON.stringify(verificationState)
      );
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [verificationState]);

  const {
    tenant,
    owner,
    label,
    homes,
    defaultCenter,
    riskFactors,
    verificationItems,
  } = demoData;

  const nearbyHomes = useMemo(() => {
    if (!searchedLabel) {
      return homes;
    }
    return findNearbyHomes(homes, searchCenter, 25);
  }, [homes, searchCenter, searchedLabel]);

  const selectedHome = useMemo(
    () => homes.find((h) => h.id === selectedHomeId) || homes[0],
    [homes, selectedHomeId]
  );

  const comparedHomes = useMemo(
    () =>
      compareIds
        .map((id) => homes.find((h) => h.id === id))
        .filter(Boolean),
    [compareIds, homes]
  );

  function handleLocationSelect(coords, placeLabel) {
    setSearchCenter(coords);
    setSearchedLabel(placeLabel);
    const matches = findNearbyHomes(homes, coords, 25);
    if (matches.length > 0) {
      setSelectedHomeId(matches[0].id);
    }
  }

  function handleResetSearch() {
    setSearchCenter(defaultCenter);
    setSearchedLabel('');
    setSelectedHomeId(homes[0].id);
  }

  function handleWeightChange(factorKey, value) {
    setWeights((prev) => ({ ...prev, [factorKey]: value }));
  }

  function handleResetWeights() {
    setWeights(DEFAULT_WEIGHTS);
  }

  function handleToggleCompare(homeId) {
    setCompareIds((prev) => {
      if (prev.includes(homeId)) {
        return prev.filter((id) => id !== homeId);
      }
      if (prev.length >= 2) {
        return [prev[1], homeId];
      }
      return [...prev, homeId];
    });
  }

  function handleContactOwner(homeId) {
    setContactHomeId(homeId);
  }

  function handleSubmitContactRequest(payload) {
    const newRequest = {
      id: `req-${Date.now()}`,
      ...payload,
      tenantName: tenant.name,
      ownerName: owner.name,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setContactRequests((prev) => [newRequest, ...prev]);
    setContactHomeId(null);
    setNotice(
      `Demo request sent to ${owner.name} for ${payload.homeName}. Switch to "Owner view" to see it in the owner inbox.`
    );
  }

  function handleOwnerRequestVerification(itemKey) {
    setVerificationState((prev) => ({
      ...prev,
      [itemKey]: { ...prev[itemKey], requested: true },
    }));
  }

  function handleTenantApproveVerification(itemKey) {
    setVerificationState((prev) => ({
      ...prev,
      [itemKey]: { requested: true, shared: true },
    }));
  }

  function handleTenantDeclineVerification(itemKey) {
    setVerificationState((prev) => ({
      ...prev,
      [itemKey]: { requested: false, shared: false },
    }));
  }

  function handleResetVerification() {
    setVerificationState(DEFAULT_VERIFICATION_STATE);
  }

  const contactHome = homes.find((h) => h.id === contactHomeId) || null;

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userView={userView}
        onUserViewChange={setUserView}
        demoLabel={label}
      />

      <main className="main-content">
        <div className="container">
          <div className="context-banner">
            {userView === 'tenant' ? (
              <span>
                <strong>Tenant view:</strong> {tenant.name} ({tenant.role}) ·
                Budget ₹{tenant.budgetMonthly.toLocaleString('en-IN')}/mo
              </span>
            ) : (
              <span>
                <strong>Owner view:</strong> {owner.name} · Managing{' '}
                {homes.length} demo listings
              </span>
            )}
            <span className="muted-text">{label} · Fictional profiles</span>
          </div>

          {notice && (
            <div className="notice-bar" role="status">
              <span>{notice}</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setNotice('')}
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === 'buy' ? (
            <section className="card coming-soon-card" aria-label="Buy homes">
              <h2 className="card-title">Coming soon</h2>
              <p className="muted-text">
                Rent Lens currently focuses on rental homes, risk checks, and
                consent-based verification. Switch back to <strong>Rent</strong>{' '}
                to explore.
              </p>
            </section>
          ) : userView === 'tenant' ? (
            <>
              <div className="search-layout">
              <SearchMap
                defaultCenter={defaultCenter}
                searchCenter={searchCenter}
                searchedLabel={searchedLabel}
                nearbyHomes={nearbyHomes}
                selectedHomeId={selectedHomeId}
                onSelectHome={setSelectedHomeId}
                onLocationSelect={handleLocationSelect}
                onResetSearch={handleResetSearch}
              />

              <section
                className="listings-column"
                aria-label="Rental listings"
              >
                <div className="section-heading-row">
                  <h2 className="section-heading">
                    Homes ({nearbyHomes.length})
                  </h2>
                  <span className="muted-text">
                    {compareIds.length}/2 selected to compare
                  </span>
                </div>

                {nearbyHomes.length === 0 ? (
                  <div className="card empty-state">
                    <p className="empty-state-title">
                      No demo data for this area yet
                    </p>
                    <p className="muted-text">
                      Try searching Delhi or click &ldquo;Reset to Delhi&rdquo; to
                      explore the 3 fictional demo homes.
                    </p>
                  </div>
                ) : (
                  <div className="property-list">
                    {nearbyHomes.map((home) => {
                      const { score } = calculateWeightedRisk(
                        home.risks,
                        weights,
                        riskFactors
                      );
                      return (
                        <PropertyCard
                          key={home.id}
                          home={home}
                          budgetMonthly={tenant.budgetMonthly}
                          riskScore={score}
                          isSelected={home.id === selectedHomeId}
                          isCompared={compareIds.includes(home.id)}
                          onSelectHome={setSelectedHomeId}
                          onToggleCompare={handleToggleCompare}
                          onContactOwner={handleContactOwner}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

              {nearbyHomes.length > 0 && (
                <div className="section-spacer">
                  <RiskReport
                    home={selectedHome}
                    factors={riskFactors}
                    weights={weights}
                    onWeightChange={handleWeightChange}
                    onResetWeights={handleResetWeights}
                  />
                </div>
              )}

              {comparedHomes.length > 0 && (
                <div className="section-spacer">
                  <CompareView
                    comparedHomes={comparedHomes}
                    factors={riskFactors}
                    weights={weights}
                    budgetMonthly={tenant.budgetMonthly}
                    onRemoveHome={handleToggleCompare}
                    onClearCompare={() => setCompareIds([])}
                  />
                </div>
              )}

              {contactRequests.length > 0 && (
                <section
                  className="card section-spacer"
                  aria-label="Sent demo requests"
                >
                  <div className="section-heading-row">
                    <h2 className="card-title">Your demo contact requests</h2>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setContactRequests([])}
                    >
                      Clear requests
                    </button>
                  </div>
                  <div className="request-list">
                    {contactRequests.map((req) => (
                      <div key={req.id} className="request-item">
                        <div className="request-item-head">
                          <strong>{req.homeName}</strong>
                          <span className="demo-pill">Demo request</span>
                        </div>
                        <p className="muted-text request-meta">
                          To {req.ownerName} · Move-in: {req.moveInWindow} · Sent{' '}
                          {req.createdAt}
                        </p>
                        <p className="request-message">{req.message}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <div className="section-spacer">
                <VerificationPanel
                  userView="tenant"
                  items={verificationItems}
                  verificationState={verificationState}
                  tenantName={tenant.name}
                  ownerName={owner.name}
                  onOwnerRequest={handleOwnerRequestVerification}
                  onTenantApprove={handleTenantApproveVerification}
                  onTenantDecline={handleTenantDeclineVerification}
                  onResetDemo={handleResetVerification}
                />
              </div>
            </>
          ) : (
            <>
              <section className="card" aria-label="Owner workspace">
                <div className="section-heading-row">
                  <div>
                    <span className="demo-pill">Demo data</span>
                    <h2 className="card-title compare-title">
                      Incoming tenant requests ({contactRequests.length})
                    </h2>
                  </div>
                  {contactRequests.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setContactRequests([])}
                    >
                      Clear requests
                    </button>
                  )}
                </div>

                {contactRequests.length === 0 ? (
                  <p className="muted-text">
                    No demo requests yet. Switch to{' '}
                    <strong>Tenant view</strong> and click{' '}
                    <strong>Contact owner</strong> on any home to create one.
                  </p>
                ) : (
                  <div className="request-list">
                    {contactRequests.map((req) => (
                      <div key={req.id} className="request-item">
                        <div className="request-item-head">
                          <strong>
                            {req.tenantName} → {req.homeName}
                          </strong>
                          <span className="demo-pill">Demo request</span>
                        </div>
                        <p className="muted-text request-meta">
                          {req.district} · Move-in: {req.moveInWindow} ·
                          Received {req.createdAt}
                        </p>
                        <p className="request-message">{req.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className="section-spacer">
                <VerificationPanel
                  userView="owner"
                  items={verificationItems}
                  verificationState={verificationState}
                  tenantName={tenant.name}
                  ownerName={owner.name}
                  onOwnerRequest={handleOwnerRequestVerification}
                  onTenantApprove={handleTenantApproveVerification}
                  onTenantDecline={handleTenantDeclineVerification}
                  onResetDemo={handleResetVerification}
                />
              </div>
            </>
          )}
        </div>
      </main>

      {contactHome && (
        <ContactModal
          home={contactHome}
          tenant={tenant}
          owner={owner}
          onClose={() => setContactHomeId(null)}
          onSubmit={handleSubmitContactRequest}
        />
      )}

      <footer className="site-footer">
        <div className="container">
          Rent Lens · {label} only — fictional people, homes, and risk scores.
        </div>
      </footer>
    </div>
  );
}
