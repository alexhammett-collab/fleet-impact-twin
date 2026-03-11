const path = require('path');
const scenarioData = require(path.join(__dirname, '..', '_data', 'scenarios.json'));
const failureData = require(path.join(__dirname, '..', '_data', 'failureModes.json'));
const fleetData = require(path.join(__dirname, '..', '_data', 'fleet.json'));

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { scenarioId } = req.query;
  const scenario = scenarioData.scenarios.find(s => s.id === scenarioId);
  if (!scenario) return res.status(404).json({ error: 'Scenario not found' });

  const impactMap = {
    scenario: {
      id: scenario.id,
      name: scenario.name,
      category: scenario.category
    },
    impactedSubsystems: scenario.impactedSubsystems,
    impactedFailureModes: scenario.impactedFailureModes.map(ifm => {
      const fm = failureData.failureModes.find(f => f.id === ifm.failureModeId);
      return {
        ...ifm,
        failureModeName: fm ? fm.name : 'Unknown',
        subsystem: fm ? fm.subsystem : 'Unknown',
        baselineHazardRates: fm ? fm.baselineHazardRates : {},
        aogRisk: fm ? fm.aogRisk : 0
      };
    }),
    impactedConfigurations: scenario.impactedConfigurations.map(cfgId => {
      const cfg = fleetData.configurations.find(c => c.id === cfgId);
      return cfg || { id: cfgId, name: 'Unknown' };
    }),
    nonImpactedConfigurations: fleetData.configurations
      .filter(c => !scenario.impactedConfigurations.includes(c.id))
      .map(c => ({ id: c.id, name: c.name, engineCount: c.engineCount }))
  };

  res.json(impactMap);
};
