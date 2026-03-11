const path = require('path');
const fleetData = require(path.join(__dirname, '_data', 'fleet.json'));

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json(fleetData);
};
