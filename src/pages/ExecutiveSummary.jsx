import { useNavigate } from 'react-router-dom'
import {
  FileText, TrendingUp, DollarSign, Shield, AlertTriangle,
  CheckCircle, Clock, Plane, ArrowLeft
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { useApp } from '../App'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#06b6d4']

function formatCurrency(val) {
  if (Math.abs(val) >= 1e6) return `$${(val / 1e6).toFixed(1)}M`
  if (Math.abs(val) >= 1e3) return `$${(val / 1e3).toFixed(0)}K`
  return `$${val.toLocaleString()}`
}

export default function ExecutiveSummary() {
  const navigate = useNavigate()
  const { simulationResults: results, selectedScenario } = useApp()

  if (!results || !selectedScenario) {
    return (
      <div className="loading-container">
        <FileText size={40} style={{ color: 'var(--rr-text-dim)' }} />
        <p>No simulation results available. Go to <a href="/ingest">Change Ingest</a> to run a simulation.</p>
      </div>
    )
  }

  const exec = results.executiveSummary
  const kpis = exec.kpis
  const commercial = exec.commercial
  const etia = results.fleetImpact.etia

  const recClass = exec.recommendation.startsWith('STRONG')
    ? 'rec-strong' : exec.recommendation.startsWith('POSITIVE')
      ? 'rec-positive' : 'rec-marginal'

  const benefitBreakdown = [
    { name: 'Revenue Protected', value: commercial.revenueProtected },
    { name: 'Shop Visit Savings', value: commercial.shopVisitSavings },
    { name: 'AOG Penalties Avoided', value: commercial.penaltiesAvoided },
    { name: 'Removal Cost Savings', value: commercial.removalSavings },
  ].filter(b => b.value > 0)

  const availabilityData = [
    { name: 'Current', value: commercial.availabilityBaseline },
    { name: 'Projected', value: commercial.availabilityNew },
  ]

  return (
    <div>
      {/* Page header - one-page executive summary styling */}
      <div style={{
        background: 'linear-gradient(135deg, var(--rr-dark) 0%, var(--rr-mid) 100%)',
        borderRadius: 'var(--rr-radius)', padding: '32px 40px', marginBottom: 24,
        border: '1px solid var(--rr-border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Plane size={24} style={{ color: 'var(--rr-accent)' }} />
          <div>
            <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', textTransform: 'uppercase', letterSpacing: 1 }}>
              Fleet Impact Twin — Executive Summary
            </div>
            <div style={{ fontSize: 13, color: 'var(--rr-text-dim)' }}>
              {results.scenario.name} • {results.scenario.category} • {results.scenario.serviceBulletin}
            </div>
          </div>
        </div>

        <div className="exec-headline">
          {exec.headline}
        </div>
        <div className="exec-subheadline">{exec.subheadline}</div>

        <div className={`exec-recommendation ${recClass}`}>
          <CheckCircle size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          {exec.recommendation}
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="section">
        <div className="section-title">
          <TrendingUp size={16} className="icon" />
          Predicted Impact
        </div>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="label">ETIA per Aircraft-Year</div>
            <div className="value" style={{ color: kpis.etiaPerAircraftYear > 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
              {kpis.etiaPerAircraftYear > 0 ? '+' : ''}{kpis.etiaPerAircraftYear.toLocaleString()}
            </div>
            <div className="sub">additional flight hours per aircraft per year</div>
          </div>
          <div className="kpi-card">
            <div className="label">Unscheduled Removals Avoided</div>
            <div className="value" style={{ color: 'var(--rr-green)' }}>
              {kpis.removalReduction > 0 ? '' : '+'}{Math.abs(kpis.removalReduction)}
            </div>
            <div className="sub">{Math.abs(kpis.removalReductionPercent)}% reduction in removal rate</div>
          </div>
          <div className="kpi-card">
            <div className="label">AOG Events Reduced</div>
            <div className="value" style={{ color: 'var(--rr-green)' }}>
              {kpis.aogReduction > 0 ? '' : '+'}{Math.abs(kpis.aogReduction)}
            </div>
            <div className="sub">{Math.abs(kpis.aogReductionPercent)}% reduction in AOG probability</div>
          </div>
          <div className="kpi-card">
            <div className="label">Shop Visit Interval</div>
            <div className="value" style={{ color: kpis.shopIntervalChange > 0 ? 'var(--rr-green)' : 'var(--rr-red)' }}>
              {kpis.shopIntervalChange > 0 ? '+' : ''}{kpis.shopIntervalChange}
            </div>
            <div className="sub">months extended between shop visits</div>
          </div>
        </div>
      </div>

      {/* Commercial Outcomes */}
      <div className="section">
        <div className="section-title">
          <DollarSign size={16} className="icon" />
          Commercial Outcomes
        </div>
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3>Total Commercial Benefit</h3>
              <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--rr-green)' }}>
                {formatCurrency(commercial.totalBenefit)}
              </span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 8 }}>
                Estimated annual benefit across entire fleet ({results.simulationParams.totalEngines.toLocaleString()} engines)
              </div>
              {benefitBreakdown.map((item, i) => (
                <div key={item.name} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 14px', marginBottom: 6,
                  background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i] }} />
                    <span style={{ fontSize: 13 }}>{item.name}</span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--rr-green)' }}>
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
            </div>
            {benefitBreakdown.length > 0 && (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={benefitBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    paddingAngle={2}
                  >
                    {benefitBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--rr-card)', border: '1px solid var(--rr-border)', borderRadius: 8, fontSize: 12 }}
                    formatter={(val) => [formatCurrency(val)]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header">
                <h3>Fleet Availability Impact</h3>
              </div>
              <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 16 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', marginBottom: 4 }}>Current</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--rr-text)' }}>
                    {commercial.availabilityBaseline.toFixed(1)}%
                  </div>
                </div>
                <div style={{ fontSize: 24, color: 'var(--rr-green)' }}>→</div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--rr-text-dim)', marginBottom: 4 }}>Projected</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--rr-green)' }}>
                    {commercial.availabilityNew.toFixed(3)}%
                  </div>
                </div>
              </div>
              <div style={{ padding: '10px 14px', background: 'var(--rr-navy)', borderRadius: 'var(--rr-radius)', border: '1px solid var(--rr-border)', fontSize: 12, color: 'var(--rr-text-dim)' }}>
                +{commercial.availabilityImprovement.toFixed(3)} percentage points improvement in fleet dispatch availability
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header">
                <h3>ETIA Confidence Range</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--rr-text-dim)' }}>Low ({(etia.ci95Lower).toLocaleString()} hrs)</span>
                    <span style={{ fontSize: 11, color: 'var(--rr-text-dim)' }}>High ({(etia.ci95Upper).toLocaleString()} hrs)</span>
                  </div>
                  <div style={{ height: 24, background: 'var(--rr-border)', borderRadius: 12, overflow: 'hidden', position: 'relative' }}>
                    <div style={{
                      position: 'absolute',
                      left: `${Math.max(0, (etia.ci95Lower / etia.ci95Upper) * 100 * 0.5)}%`,
                      right: '5%',
                      top: 2, bottom: 2,
                      background: 'linear-gradient(90deg, rgba(34,197,94,.3), rgba(34,197,94,.6))',
                      borderRadius: 10
                    }} />
                    <div style={{
                      position: 'absolute',
                      left: `${((etia.deltaTotal - etia.ci95Lower) / (etia.ci95Upper - etia.ci95Lower)) * 90 + 5}%`,
                      top: 0, bottom: 0, width: 3,
                      background: 'var(--rr-green)', borderRadius: 2
                    }} />
                  </div>
                  <div style={{ textAlign: 'center', marginTop: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--rr-green)' }}>
                      Best Estimate: {etia.deltaTotal > 0 ? '+' : ''}{etia.deltaTotal.toLocaleString()} hours
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3><Shield size={14} style={{ marginRight: 6 }} />Key Parameters</h3>
              </div>
              <div style={{ fontSize: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--rr-border)' }}>
                  <span style={{ color: 'var(--rr-text-dim)' }}>Fleet Size</span>
                  <strong>{results.simulationParams.totalEngines.toLocaleString()} engines</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--rr-border)' }}>
                  <span style={{ color: 'var(--rr-text-dim)' }}>Impacted Configurations</span>
                  <strong>{results.assuranceReadiness.impactedConfigurations} of {results.assuranceReadiness.totalConfigurations}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--rr-border)' }}>
                  <span style={{ color: 'var(--rr-text-dim)' }}>Simulation Horizon</span>
                  <strong>{results.simulationParams.horizonMonths} months</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--rr-border)' }}>
                  <span style={{ color: 'var(--rr-text-dim)' }}>Monte Carlo Trials</span>
                  <strong>{results.simulationParams.numTrials.toLocaleString()} per engine</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--rr-border)' }}>
                  <span style={{ color: 'var(--rr-text-dim)' }}>Revenue per Flight Hour</span>
                  <strong>$12,500</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span style={{ color: 'var(--rr-text-dim)' }}>Service Bulletin</span>
                  <strong style={{ color: 'var(--rr-accent)' }}>{results.scenario.serviceBulletin}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        marginTop: 24, padding: '16px 24px',
        background: 'var(--rr-dark)', borderRadius: 'var(--rr-radius)',
        border: '1px solid var(--rr-border)', fontSize: 11, color: 'var(--rr-text-dim)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <strong>Fleet Impact Twin</strong> — Rolls-Royce Aerospace | Prototype Simulation | All values are modelled estimates with stated assumptions | {new Date().toLocaleDateString()}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/results')}>
            <ArrowLeft size={12} /> Full Results
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
            <FileText size={12} /> Print / Export
          </button>
        </div>
      </div>
    </div>
  )
}
