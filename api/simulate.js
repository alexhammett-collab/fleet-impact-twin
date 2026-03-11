const { runSimulation } = require('./_simulation');

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { scenarioId, numTrials = 200, horizonMonths = 12 } = req.body || {};
    if (!scenarioId) return res.status(400).json({ error: 'scenarioId required' });

    const clampedTrials = Math.min(Math.max(numTrials, 50), 1000);
    const clampedHorizon = Math.min(Math.max(horizonMonths, 3), 36);

    const start = Date.now();
    const results = runSimulation(scenarioId, clampedTrials, clampedHorizon);
    const elapsed = Date.now() - start;

    res.json({ ...results, simulationTimeMs: elapsed });
  } catch (err) {
    console.error('Simulation error:', err);
    res.status(500).json({ error: err.message });
  }
};
