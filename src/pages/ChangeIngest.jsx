import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Code, Flag, ChevronRight, Play } from 'lucide-react'
import { fetchScenarios, runSimulation } from '../api'
import { useApp } from '../App'

function DiffViewer({ diff }) {
  if (!diff) return null
  const lines = diff.split('\n')
  return (
    <div className="diff-viewer">
      {lines.map((line, i) => {
        let cls = ''
        if (line.startsWith('+') && !line.startsWith('+++')) cls = 'diff-add'
        else if (line.startsWith('-') && !line.startsWith('---')) cls = 'diff-remove'
        else if (line.startsWith('@@') || line.startsWith('---') || line.startsWith('+++')) cls = 'diff-header'
        return <div key={i} className={cls}>{line}</div>
      })}
    </div>
  )
}

export default function ChangeIngest() {
  const [scenarios, setScenarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [simulating, setSimulating] = useState(false)
  const [customDiff, setCustomDiff] = useState('')
  const [ingestMode, setIngestMode] = useState('scenario')
  const navigate = useNavigate()
  const { demoMode, demoScenario, selectedScenario, setSelectedScenario, setSimulationResults } = useApp()

  useEffect(() => {
    fetchScenarios().then(data => {
      setScenarios(data.scenarios || [])
      setLoading(false)
      if (demoMode && !selectedScenario) {
        const demo = (data.scenarios || []).find(s => s.id === demoScenario)
        if (demo) setSelectedScenario(demo)
      }
    })
  }, [demoMode, demoScenario])

  const handleSelectScenario = (scenario) => {
    setSelectedScenario(scenario)
    setSimulationResults(null)
  }

  const handleRunSimulation = async () => {
    if (!selectedScenario) return
    setSimulating(true)
    try {
      const results = await runSimulation(selectedScenario.id, 200, 12)
      setSimulationResults(results)
      navigate('/impact')
    } catch (err) {
      console.error('Simulation failed:', err)
    } finally {
      setSimulating(false)
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><span>Loading scenarios...</span></div>
  }

  return (
    <div>
      <div className="section">
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button
            className={`btn ${ingestMode === 'scenario' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setIngestMode('scenario')}
          >
            <Flag size={14} /> Select Scenario
          </button>
          <button
            className={`btn ${ingestMode === 'diff' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setIngestMode('diff')}
          >
            <Code size={14} /> Paste Diff
          </button>
        </div>

        {ingestMode === 'scenario' && (
          <div>
            <div className="section-title">Pre-Defined Change Scenarios</div>
            <div className="grid-3" style={{ marginBottom: 24 }}>
              {scenarios.map(scenario => (
                <div
                  key={scenario.id}
                  className={`scenario-card ${selectedScenario?.id === scenario.id ? 'selected' : ''}`}
                  onClick={() => handleSelectScenario(scenario)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--rr-text-dim)' }}>{scenario.id}</span>
                    <span className={`scenario-tag ${
                      scenario.id === 'SCENARIO-A' ? 'badge-green' :
                      scenario.id === 'SCENARIO-B' ? 'badge-blue' : 'badge-amber'
                    }`}>{scenario.category}</span>
                  </div>
                  <h4>{scenario.name}</h4>
                  <p>{scenario.description}</p>
                  <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {scenario.impactedSubsystems.map(sub => (
                      <span key={sub} className="badge badge-gray" style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4 }}>{sub}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: 'var(--rr-text-dim)' }}>
                    <Flag size={10} style={{ marginRight: 4 }} />
                    Feature Flag: <code style={{ color: 'var(--rr-accent)' }}>{scenario.featureFlag}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {ingestMode === 'diff' && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
              <h3><Code size={14} style={{ marginRight: 6 }} />Paste Software Diff</h3>
            </div>
            <textarea
              value={customDiff}
              onChange={e => setCustomDiff(e.target.value)}
              placeholder="Paste unified diff here (git diff output)..."
              style={{
                width: '100%', minHeight: 200, background: '#0d1117', color: '#e6edf3',
                border: '1px solid var(--rr-border)', borderRadius: 'var(--rr-radius)',
                padding: 16, fontFamily: 'monospace', fontSize: 12, lineHeight: 1.7, resize: 'vertical'
              }}
            />
            <p style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginTop: 8 }}>
              In the full product, the diff would be parsed to identify impacted modules and auto-map to subsystems.
              For this prototype, select a pre-defined scenario above to proceed.
            </p>
          </div>
        )}
      </div>

      {selectedScenario && (
        <div className="section">
          <div className="section-title">
            <ChevronRight size={16} className="icon" />
            Selected Change: {selectedScenario.name}
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3>Change Details</h3>
                <span className="badge badge-blue">{selectedScenario.category}</span>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 4 }}>Service Bulletin</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{selectedScenario.serviceBulletin}</div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 4 }}>Feature Flag</div>
                <code style={{ fontSize: 13, color: 'var(--rr-accent)' }}>{selectedScenario.featureFlag}</code>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 4 }}>Expected Outcome</div>
                <div style={{ fontSize: 13 }}>{selectedScenario.expectedOutcome}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--rr-text-dim)', marginBottom: 4 }}>Impacted Subsystems</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selectedScenario.impactedSubsystems.map(sub => (
                    <span key={sub} className="badge badge-blue" style={{ fontSize: 11, padding: '3px 8px', borderRadius: 4 }}>{sub}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Code Diff</h3>
              </div>
              <DiffViewer diff={selectedScenario.diff} />
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
            <button
              className="btn btn-primary"
              onClick={handleRunSimulation}
              disabled={simulating}
              style={{ padding: '12px 32px', fontSize: 14 }}
            >
              {simulating ? (
                <>
                  <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  Running Monte Carlo Simulation...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Run Fleet Impact Simulation
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
