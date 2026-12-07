const fs = require('fs');
const path = require('path');
module.exports = (req, res) => {
  let file = req.url === '/' ? 'index.html' : req.url.slice(1);
  let p = path.join(__dirname, '..', file);
  if (!fs.existsSync(p)) p = path.join(__dirname, '..', 'index.html');
  let ext = path.extname(p);
  let type = ext === '.css' ? 'text/css' : ext === '.js' ? 'text/javascript' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.png' ? 'image/png' : ext === '.jfif' ? 'image/jpeg' : 'text/html';
  res.setHeader('Content-Type', type);
  res.end(fs.readFileSync(p));
};
