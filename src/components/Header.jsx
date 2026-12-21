export default function Header({
  activeTab,
  onTabChange,
  userView,
  onUserViewChange,
  demoLabel,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-group">
          <h1 className="brand-title">Rent Lens</h1>
          <span className="demo-pill">{demoLabel}</span>
        </div>

        <div className="header-controls">
          <div
            className="segmented-control"
            role="tablist"
            aria-label="Property mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rent'}
              className={`segmented-btn is-accent ${
                activeTab === 'rent' ? 'is-active' : ''
              }`}
              onClick={() => onTabChange('rent')}
            >
              Rent
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'buy'}
              className={`segmented-btn is-accent ${
                activeTab === 'buy' ? 'is-active' : ''
              }`}
              onClick={() => onTabChange('buy')}
            >
              Buy
            </button>
          </div>

          <div
            className="segmented-control"
            role="group"
            aria-label="Switch perspective"
          >
            <button
              type="button"
              aria-pressed={userView === 'tenant'}
              className={`segmented-btn ${
                userView === 'tenant' ? 'is-active' : ''
              }`}
              onClick={() => onUserViewChange('tenant')}
            >
              Tenant view
            </button>
            <button
              type="button"
              aria-pressed={userView === 'owner'}
              className={`segmented-btn ${
                userView === 'owner' ? 'is-active' : ''
              }`}
              onClick={() => onUserViewChange('owner')}
            >
              Owner view
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
