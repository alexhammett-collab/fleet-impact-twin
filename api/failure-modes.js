const path = require('path');
const failureData = require(path.join(__dirname, '_data', 'failureModes.json'));

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json(failureData);
};
