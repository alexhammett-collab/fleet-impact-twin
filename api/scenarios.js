const path = require('path');
const scenarioData = require(path.join(__dirname, '_data', 'scenarios.json'));

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json(scenarioData);
};
