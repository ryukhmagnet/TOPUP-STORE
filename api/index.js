const fs = require('fs');
const path = require('path');
module.exports = (req, res) => {
  const p = path.join(__dirname, '..', 'index.html');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline');
  res.end(fs.readFileSync(p));
};
