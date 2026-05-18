import { useEffect, useState, useMemo } from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, Activity, GitPullRequest, Layers, Filter, Check, X, Info } from 'lucide-react';
import type { AnalyzedPR, DashboardData, ReleaseSummary, RiskAnalysis } from './types';

const fetchDashboardData = async (): Promise<DashboardData> => {
  const res = await fetch('/api/dashboard');
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
};

const RiskBadge = ({ risk }: { risk: RiskAnalysis }) => {
  const className = `badge badge-${risk.score.toLowerCase()}`;
  return <span className={className}>{risk.score}</span>;
};

const StatusBadge = ({ status }: { status: string }) => {
  const className = `badge badge-${status.toLowerCase()}`;
  return <span className={className}>{status}</span>;
};

const getReleaseHealth = (
  highRiskCount: number,
  missingPropagationCount: number,
  jiraComplianceIssues: number,
): ReleaseSummary['releaseHealth'] => {
  if (highRiskCount > 5 || missingPropagationCount > 10) return 'Critical';
  if (highRiskCount > 0 || missingPropagationCount > 0 || jiraComplianceIssues > 5) return 'At Risk';
  return 'Healthy';
};

const generateFilteredSummary = (prs: AnalyzedPR[], selectedBranch: string): ReleaseSummary => {
  const missingPropagationCount = prs.filter((pr) => (
    selectedBranch === 'All'
      ? pr.missingBranches.length > 0
      : pr.missingBranches.includes(selectedBranch)
  )).length;
  const highRiskCount = prs.filter((pr) => pr.risk.score === 'High').length;
  const jiraComplianceIssues = prs.filter((pr) => !pr.jiraCompliance.isValid).length;

  return {
    totalPRs: prs.length,
    missingPropagationCount,
    highRiskCount,
    jiraComplianceIssues,
    releaseHealth: getReleaseHealth(highRiskCount, missingPropagationCount, jiraComplianceIssues),
  };
};

const JiraTitleIndicator = ({ pr }: { pr: AnalyzedPR }) => {
  const hasValidJiraId = pr.jiraCompliance.isValid;
  const detail = hasValidJiraId ? pr.jiraTicket : pr.jiraTicket ? 'Malformed' : 'Missing';
  const label = hasValidJiraId ? `Jira ID present${detail ? `: ${detail}` : ''}` : `Jira ID ${detail}`;

  return (
    <span
      aria-label={label}
      className={`jira-title-indicator ${hasValidJiraId ? 'valid' : 'invalid'}`}
      role="img"
      title={detail ?? undefined}
    >
      {hasValidJiraId ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
    </span>
  );
};

const App = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterBranch, setFilterBranch] = useState<string>('All');
  const [filterRisk, setFilterRisk] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [showMissingPropagationInfo, setShowMissingPropagationInfo] = useState(false);

  useEffect(() => {
    fetchDashboardData()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  const filteredPRs = useMemo(() => {
    if (!data) return [];
    const prs = data.prs.filter((pr) => {
      if (filterBranch !== 'All') {
        const inTarget = pr.targetBranch === filterBranch;
        const inMerged = pr.mergedBranches.includes(filterBranch);
        const isMissingFromBranch = pr.missingBranches.includes(filterBranch);
        if (!inTarget && !inMerged && !isMissingFromBranch) return false;
      }

      if (filterRisk !== 'All' && pr.risk.score !== filterRisk) {
        return false;
      }

      // Filter by Status
      if (filterStatus !== 'All' && pr.status.toLowerCase() !== filterStatus.toLowerCase()) {
        return false;
      }

      // Filter by Category
      if (filterCategory !== 'All' && pr.category !== filterCategory) {
        return false;
      }

      return true;
    });

    if (filterBranch === 'All') return prs;

    return [...prs].sort((a, b) => {
      const aMissingSelectedBranch = a.missingBranches.includes(filterBranch);
      const bMissingSelectedBranch = b.missingBranches.includes(filterBranch);
      if (aMissingSelectedBranch === bMissingSelectedBranch) return 0;
      return aMissingSelectedBranch ? -1 : 1;
    });
  }, [data, filterBranch, filterRisk, filterStatus, filterCategory]);

  if (error) return <div className="loading" style={{color: 'var(--error-red)'}}>Error: {error}</div>;
  if (!data) return <div className="loading">Analyzing Release Intelligence...</div>;

  const { branches } = data;
  const summary = generateFilteredSummary(filteredPRs, filterBranch);
  const highRiskPrs = filteredPRs.filter(pr => pr.risk.score === 'High');
  const jiraIssues = filteredPRs.filter(pr => !pr.jiraCompliance.isValid);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <Activity color="var(--accent-cyan)" size={28} />
        <h1>Release Intelligence Platform</h1>
      </header>

      <main className="dashboard-content">
        {/* Release Summary View */}
        <section className="summary-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title"><Layers size={20} /> Release Health</h2>
              <span className={`badge badge-${summary.releaseHealth.toLowerCase().replace(' ', '-')}`}>
                {summary.releaseHealth}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
              <div>
                <p className="muted-text">Total PRs</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{summary.totalPRs}</p>
              </div>
              <div>
                <div className="summary-label">
                  <p className="muted-text">Missing Propagation</p>
                  <button
                    aria-expanded={showMissingPropagationInfo}
                    aria-label="More info about Missing Propagation"
                    className="info-button"
                    onClick={() => setShowMissingPropagationInfo((isOpen) => !isOpen)}
                    type="button"
                  >
                    <Info size={14} aria-hidden="true" />
                  </button>
                  {showMissingPropagationInfo && (
                    <div className="info-popover" role="status">
                      missed cherry pick
                    </div>
                  )}
                </div>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: summary.missingPropagationCount > 0 ? 'var(--error-red)' : 'inherit' }}>
                  {summary.missingPropagationCount}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title"><ShieldAlert size={20} /> Critical Indicators</h2>
            </div>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
              <div>
                <p className="muted-text">High Risk PRs</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: summary.highRiskCount > 0 ? 'var(--error-red)' : 'inherit' }}>
                  {summary.highRiskCount}
                </p>
              </div>
              <div>
                <p className="muted-text">Jira Issues</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: summary.jiraComplianceIssues > 0 ? 'var(--warning-yellow)' : 'inherit' }}>
                  {summary.jiraComplianceIssues}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="main-grid">
          {/* Main Table Content */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title"><GitPullRequest size={20} /> Pull Request Overview</h2>
            </div>
            
            <div className="filters-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Filter size={16} color="var(--text-gray)" />
                <span className="muted-text">Filters:</span>
              </div>
              <select className="filter-select" value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
                <option value="All">All Branches</option>
                {branches.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="open">Open</option>
                <option value="merged">Merged</option>
                <option value="closed">Closed</option>
              </select>
              <select className="filter-select" value={filterRisk} onChange={e => setFilterRisk(e.target.value)}>
                <option value="All">All Risk Levels</option>
                <option value="High">High Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="Low">Low Risk</option>
              </select>
              <select className="filter-select" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                <option value="All">All Categories</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Fullstack">Fullstack</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>PR</th>
                    <th>Status</th>
                    <th>Title</th>
                    <th>PR title include JIRA ID</th>
                    <th>Risk</th>
                    <th>Missing Branches</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPRs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{textAlign: 'center', padding: '2rem', color: 'var(--text-gray)'}}>
                        No pull requests match the selected filters.
                      </td>
                    </tr>
                  ) : filteredPRs.map(pr => {
                    return (
                      <tr key={pr.id}>
                        <td>
                          <span className="issue-pr-ref">#{pr.number}</span>
                        </td>
                        <td>
                          <StatusBadge status={pr.status} />
                        </td>
                        <td>
                          <div style={{maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                            {pr.title}
                          </div>
                          <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem'}}>
                            <span className="muted-text">{pr.author}</span>
                            <span className="muted-text">•</span>
                            {pr.jiraTicket ? (
                               <span style={{ fontSize: '0.875rem', color: pr.jiraCompliance.isValid ? 'var(--text-gray)' : 'var(--warning-yellow)' }}>
                                 {pr.jiraTicket}
                               </span>
                            ) : (
                               <span style={{ fontSize: '0.875rem', color: 'var(--error-red)' }}>
                                 Missing Jira
                               </span>
                            )}
                            <span className="muted-text">•</span>
                            <span className="badge badge-outline">{pr.category}</span>
                          </div>
                        </td>
                        <td><JiraTitleIndicator pr={pr} /></td>
                        <td><RiskBadge risk={pr.risk} /></td>
                        <td>
                          {pr.missingBranches.length > 0 
                            ? <span style={{color: 'var(--error-red)'}}>{pr.missingBranches.join(', ')}</span>
                            : <span style={{color: 'var(--text-gray)'}}>None</span>
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Panels Grid underneath the table */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
            <div className="card">
              <div className="card-header">
                <h2 className="card-title" style={{color: 'var(--error-red)'}}>
                  <AlertCircle size={20} /> Risk Assessment
                </h2>
              </div>
              <ul className="issue-list">
                {highRiskPrs.length === 0 ? (
                  <p className="muted-text">No high risk PRs match filters.</p>
                ) : (
                  highRiskPrs.map(pr => (
                    <li key={pr.id} className="issue-item">
                      <div>
                        <span className="issue-pr-ref">#{pr.number}</span>
                        {pr.title}
                      </div>
                      <ul style={{ paddingLeft: '1.5rem', marginTop: '0.25rem', color: 'var(--text-gray)', fontSize: '0.875rem' }}>
                        {pr.risk.reasons.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title" style={{color: 'var(--warning-yellow)'}}>
                  <AlertTriangle size={20} /> Compliance Issues
                </h2>
              </div>
              <ul className="issue-list">
                {jiraIssues.length === 0 ? (
                  <p className="muted-text">No Jira compliance issues match filters.</p>
                ) : (
                  jiraIssues.map(pr => (
                    <li key={pr.id} className="issue-item">
                      <div>
                        <span className="issue-pr-ref">#{pr.number}</span>
                        {pr.title}
                      </div>
                      <ul style={{ paddingLeft: '1.5rem', marginTop: '0.25rem', color: 'var(--text-gray)', fontSize: '0.875rem' }}>
                        {pr.jiraCompliance.issues.map((issue, i) => <li key={i}>{issue}</li>)}
                      </ul>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
