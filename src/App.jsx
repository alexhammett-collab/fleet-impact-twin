import { useState, createContext, useContext } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Upload, GitBranch, BarChart3, FileText, Plane } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import ChangeIngest from './pages/ChangeIngest'
import ImpactMapping from './pages/ImpactMapping'
import SimulationResults from './pages/SimulationResults'
import ExecutiveSummary from './pages/ExecutiveSummary'

export const AppContext = createContext()

export function useApp() {
  return useContext(AppContext)
}

function App() {
  const [selectedScenario, setSelectedScenario] = useState(null)
  const [simulationResults, setSimulationResults] = useState(null)
  const [demoMode, setDemoMode] = useState(true)
  const [demoScenario, setDemoScenario] = useState('SCENARIO-A')
  const location = useLocation()

  const pageTitle = {
    '/': 'Fleet Overview Dashboard',
    '/ingest': 'Software Change Ingest',
    '/impact': 'Impact Mapping',
    '/results': 'Simulation Results',
    '/executive': 'Executive Summary'
  }[location.pathname] || 'Fleet Impact Twin'

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Overview' },
    { path: '/ingest', icon: Upload, label: 'Change Ingest' },
    { path: '/impact', icon: GitBranch, label: 'Impact Mapping' },
    { path: '/results', icon: BarChart3, label: 'Simulation Results' },
    { path: '/executive', icon: FileText, label: 'Executive Summary' },
  ]

  return (
    <AppContext.Provider value={{
      selectedScenario, setSelectedScenario,
      simulationResults, setSimulationResults,
      demoMode, setDemoMode,
      demoScenario, setDemoScenario
    }}>
      <div className="top-bar">
        <h1>{pageTitle}</h1>
        <div className="demo-toggle">
          <label>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={e => setDemoMode(e.target.checked)}
            />
            Demo Mode
          </label>
          {demoMode && (
            <select
              className="demo-select"
              value={demoScenario}
              onChange={e => {
                setDemoScenario(e.target.value)
                setSelectedScenario(null)
                setSimulationResults(null)
              }}
            >
              <option value="SCENARIO-A">A) False Positive Reduction</option>
              <option value="SCENARIO-B">B) Early Anomaly Detection</option>
              <option value="SCENARIO-C">C) Hot-and-High Optimisation</option>
            </select>
          )}
        </div>
      </div>
      <div className="app-layout">
        <nav className="sidebar">
          <div className="sidebar-brand">
            <Plane size={20} />
            <div>
              <h2>Fleet Impact Twin</h2>
              <span>Rolls-Royce Aerospace</span>
            </div>
          </div>
          <div className="sidebar-nav">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => isActive ? 'active' : ''}
                end={item.path === '/'}
              >
                <item.icon size={16} />
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="sidebar-footer">
            Fleet Impact Twin v0.1.0<br />
            Prototype — Mocked Data
          </div>
        </nav>
        <main className="main-content">
          <div className="page">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/ingest" element={<ChangeIngest />} />
              <Route path="/impact" element={<ImpactMapping />} />
              <Route path="/results" element={<SimulationResults />} />
              <Route path="/executive" element={<ExecutiveSummary />} />
            </Routes>
          </div>
        </main>
      </div>
    </AppContext.Provider>
  )
}

export default App
