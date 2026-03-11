const path = require('path');
const scenarioData = require(path.join(__dirname, '..', '_data', 'scenarios.json'));

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { id } = req.query;
  const scenario = scenarioData.scenarios.find(s => s.id === id);
  if (!scenario) return res.status(404).json({ error: 'Scenario not found' });
  res.json(scenario);
};
