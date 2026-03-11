import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3, TrendingUp, Shield, ChevronRight, AlertTriangle,
  CheckCircle, Clock, Activity, FileText
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Area, AreaChart, Cell,
  RadialBarChart, RadialBar
} from 'recharts'
import { useApp } from '../App'

function ConfidenceMeter({ label, value, max, ci }) {
  const pct = Math.min(100, Math.max(0, (Math.abs(value) / Math.max(Math.abs(max), 1)) * 100))
  const color = value > 0 ? 'var(--rr-green)' : value < 0 ? 'var(--rr-red)' : 'var(--rr-text-dim)'
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{value > 0 ? '+' : ''}{typeof value === 'number' ? value.toLocaleString() : value}</span>
      </div>
      <div className="confidence-bar">
        <div className="confidence-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      {ci && (
        <div style={{ fontSize: 10, color: 'var(--rr-text-dim)', marginTop: 2 }}>
          95% CI: [{ci[0]?.toLocaleString()}, {ci[1]?.toLocaleString()}]
        </div>
      )}
    </div>
  )
}

function AssumptionCards({ assumptions }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? assumptions : assumptions.slice(0, 3)
  return (
    <div>
      {shown.map(a => (
        <div key={a.id} className="assumption-card">
          <div className="a-id">{a.id} — {a.category}</div>
          <div className="a-title">{a.title}</div>
          <div className="a-desc">{a.description}</div>
          <div className="a-meta">
            <span className={a.impact === 'High' ? 'badge-red' : a.impact === 'Medium' ? 'badge-amber' : 'badge-green'}>
              Impact: {a.impact}
            </span>
            <span className={a.sensitivity === 'High' ? 'badge-red' : a.sensitivity === 'Medium' ? 'badge-amber' : 'badge-green'}>
              Sensitivity: {a.sensitivity}
            </span>
          </div>
        </div>
      ))}
      {assumptions.length > 3 && (
        <button className="btn btn-secondary btn-sm" onClick={() => setExpanded(!expanded)} style={{ marginTop: 8 }}>
          {expanded ? 'Show Less' : `Show All ${assumptions.length} Assumptions`}
        </button>
      )}
    </div>
  )
}

function AssurancePanel({ assurance }) {
  if (!assurance) return null
  return (
    <div className="card section">
      <div className="card-header">
        <h3><Shield size={14} style={{ marginRight: 6 }} />Assurance Readiness</h3>
        <span className="badge badge-blue" style={{ fontSize: 12, padding: '3px 12px' }}>
          Score: {assurance.readinessScore}/100
        </span>
      </div>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        <div style={{ padding: 16, background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)' }}>
          <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', textTransform: 'uppercase', marginBottom: 4 }}>Configuration Coverage</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{assurance.impactedConfigurations} / {assurance.totalConfigurations}</div>
          <div style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>{assurance.coveragePercent}% of fleet configurations</div>
        </div>
        <div style={{ padding: 16, background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)' }}>
          <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', textTransform: 'uppercase', marginBottom: 4 }}>Recommended Tests</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{assurance.recommendedTests.length}</div>
          <div style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>Test categories identified</div>
        </div>
        <div style={{ padding: 16, background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)' }}>
          <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', textTransform: 'uppercase', marginBottom: 4 }}>Top Risks</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{assurance.topRisks.length}</div>
          <div style={{ fontSize: 12, color: 'var(--rr-text-dim)' }}>Identified with mitigations</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Recommended Validation Scope</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Test Category</th><th>Scope</th><th>Priority</th></tr>
              </thead>
              <tbody>
                {assurance.recommendedTests.map((t, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 12 }}>{t.name}</td>
                    <td><span className="badge badge-blue" style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4 }}>{t.scope}</span></td>
                    <td>
                      <span className={`badge ${t.priority === 'Critical' ? 'badge-red' : t.priority === 'High' ? 'badge-amber' : 'badge-gray'}`}
                        style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4 }}>
                        {t.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Top Risks & Mitigations</div>
          {assurance.topRisks.map(risk => (
            <div key={risk.id} style={{
              padding: '12px 14px', marginBottom: 8, background: 'var(--rr-navy)',
              borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <strong style={{ fontSize: 12 }}>{risk.title}</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <span className={`badge ${risk.severity === 'High' ? 'badge-red' : risk.severity === 'Medium' ? 'badge-amber' : 'badge-green'}`}
                    style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4 }}>
                    {risk.severity}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: 11, color: 'var(--rr-text-dim)' }}>
                <strong>Mitigation:</strong> {risk.mitigation}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '12px 16px', background: 'rgba(59,130,246,.06)', borderRadius: 'var(--rr-radius)', border: '1px solid rgba(59,130,246,.15)' }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--rr-accent)' }}>Certification Notes</div>
        {assurance.certificationNotes.map((note, i) => (
          <div key={i} style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 3, paddingLeft: 12 }}>
            • {note}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SimulationResults() {
  const navigate = useNavigate()
  const { simulationResults: results, selectedScenario } = useApp()

  if (!results || !selectedScenario) {
    return (
      <div className="loading-container">
        <BarChart3 size={40} style={{ color: 'var(--rr-text-dim)' }} />
        <p>No simulation results available. Go to <a href="/ingest">Change Ingest</a> to run a simulation.</p>
      </div>
    )
  }

  const { fleetImpact, configResults, regimeResults, survivalData, etiaForecast, assuranceReadiness, assumptions, simulationParams } = results
  const etia = fleetImpact.etia
  const removals = fleetImpact.unscheduledRemovals
  const shop = fleetImpact.shopVisits
  const aog = fleetImpact.aogRisk

  // Prepare survival chart data
  const survivalChartData = survivalData.baseline.map((bp, i) => ({
    hours: bp.hours,
    baseline: bp.survival,
    postChange: survivalData.postChange[i]?.survival || 0
  }))

  // Config heatmap data
  const heatmapData = configResults.map(c => ({
    ...c,
    color: c.riskLevel === 'improved' ? 'var(--rr-green)' : c.riskLevel === 'degraded' ? 'var(--rr-red)' : 'var(--rr-text-dim)'
  }))

  // Regime bar data
  const regimeBarData = regimeResults.map(r => ({
    name: r.name,
    etiaDelta: r.etiaDelta,
    removalDelta: r.removalDelta
  }))

  return (
    <div>
      {/* Simulation metadata */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 16, fontSize: 11, color: 'var(--rr-text-dim)' }}>
        <span>Scenario: <strong style={{ color: 'var(--rr-accent)' }}>{results.scenario.name}</strong></span>
        <span>Trials: <strong>{simulationParams.numTrials}</strong> per engine</span>
        <span>Horizon: <strong>{simulationParams.horizonMonths} months</strong></span>
        <span>Engines simulated: <strong>{simulationParams.totalEngineSimulations?.toLocaleString()}</strong></span>
        <span>Runtime: <strong>{results.simulationTimeMs}ms</strong></span>
      </div>

      {/* KPI Summary */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="label">ETIA Delta (Total)</div>
          <div className="value" style={{ color: etia.deltaTotal > 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
            {etia.deltaTotal > 0 ? '+' : ''}{etia.deltaTotal.toLocaleString()}
          </div>
          <div className="sub">hours over {simulationParams.horizonMonths} months</div>
          <div className="delta" style={{ fontSize: 11 }}>
            95% CI: [{etia.ci95Lower.toLocaleString()}, {etia.ci95Upper.toLocaleString()}]
          </div>
        </div>
        <div className="kpi-card">
          <div className="label">ETIA per Aircraft-Year</div>
          <div className="value" style={{ color: etia.deltaPerAircraftYear > 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
            {etia.deltaPerAircraftYear > 0 ? '+' : ''}{etia.deltaPerAircraftYear.toLocaleString()}
          </div>
          <div className="sub">hours/aircraft/year</div>
        </div>
        <div className="kpi-card">
          <div className="label">Unscheduled Removals</div>
          <div className="value" style={{ color: removals.delta < 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
            {removals.delta > 0 ? '+' : ''}{removals.delta}
          </div>
          <div className="sub">{removals.deltaPercent}% change</div>
          <div className="delta" style={{ fontSize: 11 }}>
            Baseline: {removals.baseline} → {removals.postChange}
          </div>
        </div>
        <div className="kpi-card">
          <div className="label">Shop Visit Interval</div>
          <div className="value" style={{ color: shop.intervalChangeMonths > 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
            {shop.intervalChangeMonths > 0 ? '+' : ''}{shop.intervalChangeMonths}
          </div>
          <div className="sub">months interval change</div>
          <div className="delta" style={{ fontSize: 11 }}>
            {shop.deltaPercent}% shop visit change
          </div>
        </div>
        <div className="kpi-card">
          <div className="label">AOG Risk Change</div>
          <div className="value" style={{ color: aog.delta < 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
            {aog.deltaPercent > 0 ? '+' : ''}{aog.deltaPercent}%
          </div>
          <div className="sub">AOG events: {aog.baseline} → {aog.postChange}</div>
        </div>
        <div className="kpi-card">
          <div className="label">ETIA per Month</div>
          <div className="value" style={{ color: etia.deltaPerMonth > 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
            {etia.deltaPerMonth > 0 ? '+' : ''}{etia.deltaPerMonth.toLocaleString()}
          </div>
          <div className="sub">hours/month fleet-wide</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2 section">
        {/* Survival Curve */}
        <div className="card">
          <div className="card-header">
            <h3>Survival Curve (Fleet-Averaged)</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={survivalChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--rr-border)" />
              <XAxis dataKey="hours" stroke="var(--rr-text-dim)" fontSize={11}
                tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
                label={{ value: 'Flight Hours', position: 'bottom', offset: -5, style: { fill: 'var(--rr-text-dim)', fontSize: 11 } }}
              />
              <YAxis stroke="var(--rr-text-dim)" fontSize={11} domain={[0, 100]}
                label={{ value: 'Survival %', angle: -90, position: 'insideLeft', style: { fill: 'var(--rr-text-dim)', fontSize: 11 } }}
              />
              <Tooltip
                contentStyle={{ background: 'var(--rr-card)', border: '1px solid var(--rr-border)', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: 'var(--rr-text-dim)' }}
                formatter={(val, name) => [`${val.toFixed(1)}%`, name]}
                labelFormatter={v => `${v.toLocaleString()} hours`}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#ef4444" fill="rgba(239,68,68,.1)" strokeWidth={2} />
              <Area type="monotone" dataKey="postChange" name="Post-Change" stroke="#22c55e" fill="rgba(34,197,94,.1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* ETIA Forecast */}
        <div className="card">
          <div className="card-header">
            <h3>ETIA Forecast (Monthly)</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={etiaForecast}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--rr-border)" />
              <XAxis dataKey="month" stroke="var(--rr-text-dim)" fontSize={11}
                label={{ value: 'Month', position: 'bottom', offset: -5, style: { fill: 'var(--rr-text-dim)', fontSize: 11 } }}
              />
              <YAxis stroke="var(--rr-text-dim)" fontSize={11}
                tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
                label={{ value: 'Fleet ETIA (hours)', angle: -90, position: 'insideLeft', style: { fill: 'var(--rr-text-dim)', fontSize: 11 } }}
              />
              <Tooltip
                contentStyle={{ background: 'var(--rr-card)', border: '1px solid var(--rr-border)', borderRadius: 8, fontSize: 12 }}
                formatter={(val) => [val.toLocaleString() + ' hrs']}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="baseline" name="Baseline ETIA" stroke="#ef4444" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="postChange" name="Post-Change ETIA" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2 section">
        {/* Regime Impact */}
        <div className="card">
          <div className="card-header">
            <h3>Impact by Operating Regime</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={regimeBarData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--rr-border)" />
              <XAxis type="number" stroke="var(--rr-text-dim)" fontSize={11}
                tickFormatter={v => v.toLocaleString()}
              />
              <YAxis type="category" dataKey="name" stroke="var(--rr-text-dim)" fontSize={11} width={100} />
              <Tooltip
                contentStyle={{ background: 'var(--rr-card)', border: '1px solid var(--rr-border)', borderRadius: 8, fontSize: 12 }}
                formatter={(val) => [val.toLocaleString()]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="etiaDelta" name="ETIA Delta (hrs)" fill="#22c55e" radius={[0, 4, 4, 0]} />
              <Bar dataKey="removalDelta" name="Removal Delta" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Risk Heatmap */}
        <div className="card">
          <div className="card-header">
            <h3>Configuration Risk Heatmap</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
            {heatmapData.map(c => (
              <div key={c.configId} style={{
                padding: '8px 6px', borderRadius: 6, textAlign: 'center',
                background: c.riskLevel === 'improved' ? 'rgba(34,197,94,.12)' :
                  c.riskLevel === 'degraded' ? 'rgba(239,68,68,.12)' : 'rgba(148,163,184,.06)',
                border: `1px solid ${c.riskLevel === 'improved' ? 'rgba(34,197,94,.25)' :
                  c.riskLevel === 'degraded' ? 'rgba(239,68,68,.25)' : 'rgba(148,163,184,.12)'}`,
              }}>
                <div style={{ fontSize: 9, fontFamily: 'monospace', color: 'var(--rr-text-dim)', marginBottom: 2 }}>
                  {c.configId.replace('CFG-', '')}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: c.color }}>
                  {c.etiaDelta > 0 ? '+' : ''}{c.etiaDelta.toLocaleString()}
                </div>
                <div style={{ fontSize: 9, color: 'var(--rr-text-dim)' }}>hrs</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 11, justifyContent: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: 'rgba(34,197,94,.3)' }} /> Improved
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: 'rgba(148,163,184,.15)' }} /> Unchanged
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: 'rgba(239,68,68,.3)' }} /> Degraded
            </span>
          </div>
        </div>
      </div>

      {/* Confidence Meters */}
      <div className="card section">
        <div className="card-header">
          <h3><Activity size={14} style={{ marginRight: 6 }} />Confidence Intervals</h3>
          <span className="badge badge-green">95% Confidence Level</span>
        </div>
        <div className="grid-2">
          <div>
            <ConfidenceMeter
              label="ETIA Delta (hours)"
              value={etia.deltaTotal}
              max={etia.ci95Upper}
              ci={[etia.ci95Lower, etia.ci95Upper]}
            />
            <ConfidenceMeter
              label="Unscheduled Removal Delta"
              value={removals.delta}
              max={Math.abs(removals.ci95Lower)}
              ci={[removals.ci95Lower, removals.ci95Upper]}
            />
          </div>
          <div>
            <ConfidenceMeter
              label="AOG Risk Change (%)"
              value={aog.deltaPercent}
              max={100}
            />
            <ConfidenceMeter
              label="Shop Visit Interval Change (months)"
              value={shop.intervalChangeMonths}
              max={12}
            />
          </div>
        </div>
      </div>

      {/* Assurance Readiness */}
      <AssurancePanel assurance={assuranceReadiness} />

      {/* Assumptions */}
      <div className="card section">
        <div className="card-header">
          <h3><FileText size={14} style={{ marginRight: 6 }} />Model Assumptions</h3>
          <span className="badge badge-gray">{assumptions.length} assumptions</span>
        </div>
        <AssumptionCards assumptions={assumptions} />
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
        <button className="btn btn-secondary" onClick={() => navigate('/impact')}>
          Back to Impact Mapping
        </button>
        <button className="btn btn-primary" onClick={() => navigate('/executive')} style={{ padding: '12px 32px' }}>
          <ChevronRight size={16} /> View Executive Summary
        </button>
      </div>
    </div>
  )
}
