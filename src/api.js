const API_BASE = '/api';

export async function fetchFleet() {
  const res = await fetch(`${API_BASE}/fleet`);
  return res.json();
}

export async function fetchFailureModes() {
  const res = await fetch(`${API_BASE}/failure-modes`);
  return res.json();
}

export async function fetchScenarios() {
  const res = await fetch(`${API_BASE}/scenarios`);
  return res.json();
}

export async function fetchScenario(id) {
  const res = await fetch(`${API_BASE}/scenarios/${id}`);
  return res.json();
}

export async function fetchImpactMap(scenarioId) {
  const res = await fetch(`${API_BASE}/impact-map/${scenarioId}`);
  return res.json();
}

export async function runSimulation(scenarioId, numTrials = 200, horizonMonths = 12) {
  const res = await fetch(`${API_BASE}/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenarioId, numTrials, horizonMonths })
  });
  return res.json();
}
