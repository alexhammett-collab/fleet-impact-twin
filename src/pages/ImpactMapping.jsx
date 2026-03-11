import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GitBranch, ChevronRight, ArrowRight, AlertTriangle, CheckCircle } from 'lucide-react'
import { fetchImpactMap } from '../api'
import { useApp } from '../App'

export default function ImpactMapping() {
  const [impactMap, setImpactMap] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { selectedScenario, simulationResults } = useApp()

  useEffect(() => {
    if (selectedScenario) {
      setLoading(true)
      fetchImpactMap(selectedScenario.id)
        .then(data => { setImpactMap(data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [selectedScenario])

  if (!selectedScenario) {
    return (
      <div className="loading-container">
        <GitBranch size={40} style={{ color: 'var(--rr-text-dim)' }} />
        <p>No scenario selected. Go to <a href="/ingest">Change Ingest</a> to select a scenario first.</p>
      </div>
    )
  }

  if (loading || !impactMap) {
    return <div className="loading-container"><div className="spinner" /><span>Loading impact map...</span></div>
  }

  return (
    <div>
      {/* Flow Diagram */}
      <div className="card section">
        <div className="card-header">
          <h3><GitBranch size={14} style={{ marginRight: 6 }} />Change Impact Flow</h3>
          <span className="badge badge-blue">{selectedScenario.category}</span>
        </div>
        <div className="flow-container">
          <div className="flow-node highlight">
            <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginBottom: 2 }}>SOFTWARE CHANGE</div>
            <div>{selectedScenario.shortName || selectedScenario.name}</div>
          </div>
          <div className="flow-arrow"><ArrowRight size={18} /></div>
          <div className="flow-node highlight">
            <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginBottom: 2 }}>SUBSYSTEMS</div>
            <div>{impactMap.impactedSubsystems.length} impacted</div>
          </div>
          <div className="flow-arrow"><ArrowRight size={18} /></div>
          <div className="flow-node highlight">
            <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginBottom: 2 }}>FAILURE MODES</div>
            <div>{impactMap.impactedFailureModes.length} affected</div>
          </div>
          <div className="flow-arrow"><ArrowRight size={18} /></div>
          <div className="flow-node highlight">
            <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginBottom: 2 }}>CONFIGURATIONS</div>
            <div>{impactMap.impactedConfigurations.length} of 15</div>
          </div>
          <div className="flow-arrow"><ArrowRight size={18} /></div>
          <div className="flow-node" style={{ borderColor: 'var(--rr-green)', background: 'rgba(34,197,94,.08)' }}>
            <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginBottom: 2 }}>FLEET IMPACT</div>
            <div style={{ color: 'var(--rr-green)' }}>Simulated</div>
          </div>
        </div>
      </div>

      <div className="grid-2 section">
        {/* Impacted Subsystems */}
        <div className="card">
          <div className="card-header">
            <h3>Impacted Subsystems</h3>
          </div>
          {impactMap.impactedSubsystems.map(sub => (
            <div key={sub} style={{
              padding: '12px 16px', marginBottom: 8, background: 'rgba(59,130,246,.06)',
              borderRadius: 'var(--rr-radius)', border: '1px solid rgba(59,130,246,.15)'
            }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Impacted Failure Modes */}
        <div className="card">
          <div className="card-header">
            <h3><AlertTriangle size={14} style={{ marginRight: 6 }} />Impacted Failure Modes</h3>
            <span className="badge badge-amber">{impactMap.impactedFailureModes.length} modes</span>
          </div>
          {impactMap.impactedFailureModes.map(ifm => {
            const multiplier = ifm.value
            const reductionPct = ((1 - multiplier) * 100).toFixed(0)
            return (
              <div key={ifm.failureModeId} style={{
                padding: '14px 16px', marginBottom: 10, background: 'var(--rr-navy)',
                borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div>
                    <strong style={{ fontSize: 13 }}>{ifm.failureModeName}</strong>
                    <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', marginTop: 2 }}>{ifm.subsystem}</div>
                  </div>
                  <span className={`badge ${multiplier < 1 ? 'badge-green' : 'badge-red'}`} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20 }}>
                    {multiplier < 1 ? `${reductionPct}% reduction` : `${((multiplier - 1) * 100).toFixed(0)}% increase`}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>{ifm.description}</p>
                <div style={{ marginTop: 8, display: 'flex', gap: 16, fontSize: 11 }}>
                  <span>Hazard Multiplier: <strong style={{ color: multiplier < 1 ? 'var(--rr-green)' : 'var(--rr-red)' }}>{multiplier.toFixed(2)}x</strong></span>
                  <span>AOG Risk: <strong style={{ color: ifm.aogRisk > 0.3 ? 'var(--rr-red)' : 'var(--rr-amber)' }}>{(ifm.aogRisk * 100).toFixed(0)}%</strong></span>
                </div>
                <div style={{ marginTop: 6 }}>
                  <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginBottom: 3 }}>Baseline Hazard Rates by Regime</div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11 }}>
                    {Object.entries(ifm.baselineHazardRates).map(([regime, rate]) => (
                      <span key={regime}>
                        {regime.replace('REG-', '')}: <strong>{(rate * 10000).toFixed(1)}/10k hrs</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Configuration Coverage */}
      <div className="card section">
        <div className="card-header">
          <h3>Configuration Coverage</h3>
          <span className="badge badge-blue">
            {impactMap.impactedConfigurations.length} of {impactMap.impactedConfigurations.length + impactMap.nonImpactedConfigurations.length} impacted
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Config ID</th>
                <th>Name</th>
                <th>Engines</th>
                <th>FADEC</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {impactMap.impactedConfigurations.map(cfg => (
                <tr key={cfg.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{cfg.id}</td>
                  <td>{cfg.name}</td>
                  <td><strong>{cfg.engineCount}</strong></td>
                  <td style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>{cfg.fadecVersion}</td>
                  <td>
                    <span className="heatmap-cell heat-low" style={{ display: 'inline-flex', padding: '2px 10px' }}>
                      <CheckCircle size={12} style={{ marginRight: 4 }} /> Impacted
                    </span>
                  </td>
                </tr>
              ))}
              {impactMap.nonImpactedConfigurations.map(cfg => (
                <tr key={cfg.id} style={{ opacity: 0.5 }}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{cfg.id}</td>
                  <td>{cfg.name}</td>
                  <td>{cfg.engineCount}</td>
                  <td style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>—</td>
                  <td>
                    <span className="heatmap-cell heat-none" style={{ display: 'inline-flex', padding: '2px 10px' }}>
                      No Change
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {simulationResults && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <button className="btn btn-primary" onClick={() => navigate('/results')} style={{ padding: '12px 32px' }}>
            <ChevronRight size={16} /> View Simulation Results
          </button>
        </div>
      )}
    </div>
  )
}
