import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plane, Settings, AlertTriangle, Clock, Wrench, Activity } from 'lucide-react'
import { fetchFleet, fetchFailureModes } from '../api'
import { useApp } from '../App'

export default function Dashboard() {
  const [fleet, setFleet] = useState(null)
  const [failures, setFailures] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { demoMode } = useApp()

  useEffect(() => {
    Promise.all([fetchFleet(), fetchFailureModes()])
      .then(([f, fm]) => { setFleet(f); setFailures(fm); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading || !fleet) {
    return <div className="loading-container"><div className="spinner" /><span>Loading fleet data...</span></div>
  }

  const { fleetSummary, configurations, operatingRegimes } = fleet
  const { failureModes } = failures || { failureModes: [] }

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="label">Total Engines</div>
          <div className="value">{fleetSummary.totalEngines.toLocaleString()}</div>
          <div className="sub">{fleetSummary.engineFamily}</div>
        </div>
        <div className="kpi-card">
          <div className="label">Configurations</div>
          <div className="value">{configurations.length}</div>
          <div className="sub">Active engine configs</div>
        </div>
        <div className="kpi-card">
          <div className="label">Operating Regimes</div>
          <div className="value">{operatingRegimes.length}</div>
          <div className="sub">Long-Haul / Short-Haul / Hot-and-High</div>
        </div>
        <div className="kpi-card">
          <div className="label">Operators</div>
          <div className="value">{fleetSummary.operators}</div>
          <div className="sub">Worldwide</div>
        </div>
        <div className="kpi-card">
          <div className="label">Avg Flight Hours/Month</div>
          <div className="value">{fleetSummary.averageFlightHoursPerMonth}</div>
          <div className="sub">Per engine</div>
        </div>
        <div className="kpi-card">
          <div className="label">Avg Cycles/Month</div>
          <div className="value">{fleetSummary.averageCyclesPerMonth}</div>
          <div className="sub">Per engine</div>
        </div>
      </div>

      <div className="grid-2 section">
        <div className="card">
          <div className="card-header">
            <h3><Settings size={14} style={{ marginRight: 6 }} />Engine Configurations</h3>
            <span className="badge badge-blue">{configurations.length} configs</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Config ID</th>
                  <th>Name</th>
                  <th>Engines</th>
                  <th>FADEC</th>
                  <th>SW Build</th>
                </tr>
              </thead>
              <tbody>
                {configurations.map(cfg => (
                  <tr key={cfg.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{cfg.id}</td>
                    <td>{cfg.name}</td>
                    <td><strong>{cfg.engineCount}</strong></td>
                    <td style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>{cfg.fadecVersion}</td>
                    <td style={{ fontSize: 12, fontFamily: 'monospace' }}>{cfg.softwareBuild}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <h3><Activity size={14} style={{ marginRight: 6 }} />Operating Regimes</h3>
            </div>
            {operatingRegimes.map(reg => (
              <div key={reg.id} style={{ marginBottom: 16, padding: '12px 16px', background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 13 }}>{reg.name}</strong>
                  <span className="badge badge-blue" style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20 }}>{reg.engineCount} engines</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 8 }}>{reg.description}</p>
                <div style={{ display: 'flex', gap: 16, fontSize: 11 }}>
                  <span>FH/mo: <strong>{reg.avgFlightHours}</strong></span>
                  <span>Cycles/mo: <strong>{reg.avgCycles}</strong></span>
                  <span>Thermal: <strong style={{ color: reg.thermalSeverity > 0.8 ? 'var(--rr-red)' : reg.thermalSeverity > 0.6 ? 'var(--rr-amber)' : 'var(--rr-green)' }}>{(reg.thermalSeverity * 100).toFixed(0)}%</strong></span>
                  <span>Cyclic: <strong style={{ color: reg.cyclicSeverity > 0.8 ? 'var(--rr-red)' : reg.cyclicSeverity > 0.6 ? 'var(--rr-amber)' : 'var(--rr-green)' }}>{(reg.cyclicSeverity * 100).toFixed(0)}%</strong></span>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3><AlertTriangle size={14} style={{ marginRight: 6 }} />Monitored Failure Modes</h3>
              <span className="badge badge-amber">{failureModes.length} modes</span>
            </div>
            {failureModes.map(fm => (
              <div key={fm.id} style={{ marginBottom: 10, padding: '10px 14px', background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <strong style={{ fontSize: 12 }}>{fm.name}</strong>
                  <span style={{ fontSize: 10, color: 'var(--rr-text-dim)', fontFamily: 'monospace' }}>{fm.id}</span>
                </div>
                <p style={{ fontSize: 11, color: 'var(--rr-text-dim)', marginBottom: 4 }}>{fm.subsystem}</p>
                <div style={{ display: 'flex', gap: 12, fontSize: 11 }}>
                  <span>AOG Risk: <strong style={{ color: fm.aogRisk > 0.3 ? 'var(--rr-red)' : 'var(--rr-amber)' }}>{(fm.aogRisk * 100).toFixed(0)}%</strong></span>
                  <span>Shop: <strong>${(fm.shopVisitCost / 1000).toFixed(0)}k</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {demoMode && (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <Plane size={32} style={{ color: 'var(--rr-accent)', marginBottom: 12 }} />
          <h3 style={{ marginBottom: 8 }}>Ready to Analyse a Software Change</h3>
          <p style={{ color: 'var(--rr-text-dim)', fontSize: 13, marginBottom: 16 }}>
            Select a demo scenario or ingest a custom change to see fleet-wide impact predictions
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/ingest')}>
            Start Change Analysis
          </button>
        </div>
      )}
    </div>
  )
}
