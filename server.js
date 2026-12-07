const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const SERVER_KEY = 'SB-Mid-server-XXXX-KAMU';
const JWT_SECRET = 'TOPUPKU-RAHASIA-123-GANTI-INI';
const AUTH = Buffer.from(SERVER_KEY + ':').toString('base64');
let orders = {};
const USERS_FILE = 'users.json';
let _usersCache = [];
try{ if(fs.existsSync(USERS_FILE)) _usersCache = JSON.parse(fs.readFileSync(USERS_FILE,'utf8')); }catch(e){ _usersCache = []; }
const getUsers = () => _usersCache;
const saveUsers = (u) => { _usersCache = u; try{ fs.writeFileSync(USERS_FILE, JSON.stringify(u, null, 2)); }catch(e){} };
const hash = (pw) => crypto.createHash('sha256').update(pw + 'TOPUPKU-SALT').digest('hex');

const GAMES = {
  mlbb: { name: 'Mobile Legends', items: [
    {label:'3 Diamonds', price:1000}, {label:'5 Diamonds', price:1500}, {label:'12 Diamonds', price:3200}, {label:'19 Diamonds', price:5200}, {label:'28 Diamonds', price:7500}, {label:'44 Diamonds', price:11500}, {label:'59 Diamonds', price:15500}, {label:'86 Diamonds', price:21500}, {label:'172 Diamonds', price:42500}, {label:'257 Diamonds', price:63000}, {label:'344 Diamonds', price:83500}, {label:'514 Diamonds', price:124000}, {label:'720 Diamonds', price:167000}, {label:'875 Diamonds', price:205000}, {label:'1445 Diamonds', price:335000}, {label:'2975 Diamonds', price:685000}, {label:'Weekly Diamond Pass', price:28500}, {label:'Twilight Pass', price:149000}
  ]},
  ff: { name: 'Free Fire', items: [
    {label:'5 Diamonds', price:1000}, {label:'12 Diamonds', price:2000}, {label:'50 Diamonds', price:7500}, {label:'70 Diamonds', price:9900}, {label:'100 Diamonds', price:14000}, {label:'140 Diamonds', price:19500}, {label:'210 Diamonds', price:29000}, {label:'355 Diamonds', price:49000}, {label:'500 Diamonds', price:69000}, {label:'720 Diamonds', price:98500}, {label:'1000 Diamonds', price:135000}, {label:'1450 Diamonds', price:195000}, {label:'2180 Diamonds', price:290000}, {label:'Weekly Membership', price:28500}, {label:'Monthly Membership', price:85000}
  ]},
  pubg: { name: 'PUBG Mobile', items: [
    {label:'60 UC', price:14800}, {label:'120 UC', price:29500}, {label:'180 UC', price:44500}, {label:'325 UC', price:74500}, {label:'660 UC', price:149000}, {label:'1800 UC', price:375000}, {label:'3850 UC', price:745000}, {label:'8100 UC', price:1495000}
  ]},
  valorant: { name: 'Valorant', items: [
    {label:'300 VP', price:32000}, {label:'625 VP', price:62500}, {label:'1050 VP', price:101000}, {label:'2025 VP', price:192000}, {label:'3650 VP', price:335000}, {label:'5550 VP', price:505000}, {label:'11500 VP', price:995000}
  ]},
  genshin: { name: 'Genshin Impact', items: [
    {label:'60 Genesis Crystal', price:15900}, {label:'300+30 Genesis', price:74900}, {label:'980+110 Genesis', price:249000}, {label:'1980+260 Genesis', price:479000}, {label:'3280+600 Genesis', price:799000}, {label:'6480+1600 Genesis', price:1599000}, {label:'Blessing of the Welkin Moon', price:74900}
  ]},
  ffmax: { name: 'Free Fire MAX', items: [{label:'100 Diamond', price:13000}, {label:'310 Diamond', price:39000}, {label:'520 Diamond', price:65000}, {label:'1060 Diamond', price:129000}, {label:'2180 Diamond', price:259000}] },

  hok: { name: 'Honor of Kings', items: [{label:'80 Token', price:15000}, {label:'240 Token', price:45000}, {label:'400 Token', price:75000}, {label:'800 Token', price:149000}, {label:'1800 Token', price:329000}] },

  mcgg: { name: 'Magic Chess Go Go', items: [{label:'60 Diamond', price:15000}, {label:'170 Diamond', price:39000}, {label:'350 Diamond', price:79000}, {label:'750 Diamond', price:159000}] },

  codm: { name: 'Call of Duty Mobile', items: [{label:'80 CP', price:15000}, {label:'420 CP', price:69000}, {label:'880 CP', price:139000}, {label:'2400 CP', price:349000}] },

  bloodstrike: { name: 'Blood Strike', items: [{label:'100 Gold', price:14000}, {label:'300 Gold', price:39000}, {label:'500 Gold', price:65000}, {label:'1000 Gold', price:129000}] },


  deltaforce: { name: 'Delta Force', items: [{label:'60 Coins', price:14000}, {label:'300 Coins', price:69000}, {label:'680 Coins', price:149000}, {label:'1280 Coins', price:279000}] },
  pb: { name: 'Point Blank', items: [{label:'1200 PB Cash', price:20000}, {label:'6000 PB Cash', price:95000}, {label:'12000 PB Cash', price:189000}] },
  sausage: { name: 'Sausage Man', items: [{label:'60 Candy', price:13000}, {label:'300 Candy', price:65000}, {label:'680 Candy', price:139000}] },
  hsr: { name: 'Honkai Star Rail', items: [{label:'60 Oneiric', price:15900}, {label:'300+30 Oneiric', price:79000}, {label:'980+110 Oneiric', price:249000}, {label:'1980+260 Oneiric', price:479000}, {label:'Express Supply Pass', price:74900}] },
  zzz: { name: 'Zenless Zone Zero', items: [{label:'60 Polychrome', price:15900}, {label:'300+30 Polychrome', price:79000}, {label:'980+110 Polychrome', price:249000}, {label:'Inter-Knot Membership', price:74900}] },
  wuwa: { name: 'Wuthering Waves', items: [{label:'60 Lunite', price:15900}, {label:'300+30 Lunite', price:79000}, {label:'980+110 Lunite', price:249000}, {label:'Lunite Subscription', price:74900}] },
  lad: { name: 'Love and Deepspace', items: [{label:'60 Diamond', price:15900}, {label:'300 Diamond', price:79000}, {label:'980 Diamond', price:249000}] },
  roblox: { name: 'Roblox (Robux)', items: [{label:'400 Robux', price:59900}, {label:'800 Robux', price:109000}, {label:'1700 Robux', price:219000}] },
  fcmobile: { name: 'FC Mobile', items: [{label:'100 FC Points', price:14900}, {label:'520 FC Points', price:69000}, {label:'1050 FC Points', price:129000}, {label:'2150 FC Points', price:259000}] },
  efootball: { name: 'eFootball', items: [{label:'100 Coin', price:14900}, {label:'550 Coin', price:79000}, {label:'1050 Coin', price:149000}, {label:'2150 Coin', price:289000}] },
  coc: { name: 'Clash of Clans', items: [{label:'Gold Pass', price:119000}, {label:'500 Gold', price:79000}, {label:'1200 Gold', price:189000}] },
};

app.post('/api/register', (req,res)=>{
  const { name, email, password, wa } = req.body;
  if(!name || !email || !password) return res.status(400).json({error:'Lengkapi semua data!'});
  if(password.length < 6) return res.status(400).json({error:'Password minimal 6 karakter!'});
  let users = getUsers();
  if(users.find(u=>u.email===email)) return res.status(400).json({error:'Email udah terdaftar, login aja!'});
  const user = { id: Date.now().toString(), name, email, wa: wa||'', password: hash(password), createdAt: new Date().toISOString(), saldo: 0 };
  users.push(user); saveUsers(users);
  const token = jwt.sign({id:user.id, email:user.email, name:user.name}, JWT_SECRET, {expiresIn:'7d'});
  res.json({ token, user:{ name:user.name, email:user.email, wa:user.wa } });
});

app.post('/api/login', (req,res)=>{
  const { email, password } = req.body;
  let users = getUsers();
  const user = users.find(u=>u.email===email && u.password===hash(password));
  if(!user) return res.status(400).json({error:'Email / Password salah!'});
  const token = jwt.sign({id:user.id, email:user.email, name:user.name}, JWT_SECRET, {expiresIn:'7d'});
  res.json({ token, user:{ name:user.name, email:user.email, wa:user.wa } });
});

function authMiddleware(req,res,next){
  const token = (req.headers.authorization||'').replace('Bearer ','');
  if(!token) return res.status(401).json({error:'Harus login dulu!'});
  try{ req.user = jwt.verify(token, JWT_SECRET); next(); } catch(e){ return res.status(401).json({error:'Sesi habis, login lagi!'}); }
}
app.get('/api/me', authMiddleware, (req,res)=>{
  const user = getUsers().find(u=>u.id===req.user.id);
  if(!user) return res.status(404).json({error:'User gak ketemu'});
  res.json({ name:user.name, email:user.email, wa:user.wa, createdAt:user.createdAt });
});

app.get('/api/games', (req,res)=> res.json(GAMES));

app.post('/create-payment', async (req, res) => {
  const { game, itemLabel, price, playerId } = req.body;
  let userId = 'guest';
  const token = (req.headers.authorization||'').replace('Bearer ','');
  if(token){ try{ userId = jwt.verify(token, JWT_SECRET).id; }catch(e){} }
  const order_id = 'TOPUP-' + Date.now();
  const response = await fetch('https://api.sandbox.midtrans.com/v2/charge', {
    method: 'POST',
    headers: { 'Authorization': 'Basic ' + AUTH, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ payment_type: 'qris', transaction_details: { order_id, gross_amount: parseInt(price) } })
  });
  const data = await response.json();
  const qrUrl = data.actions ? data.actions[0].url : null;
  orders[order_id] = { status: 'PENDING', qrUrl, game, itemLabel, playerId, price, userId, createdAt: new Date().toISOString() };
  res.json({ order_id, qrUrl });
});

app.get('/check/:order_id', (req,res)=> res.json(orders[req.params.order_id] || {status:'NOT_FOUND'}));
app.post('/webhook', (req,res)=>{
  const { order_id, transaction_status } = req.body;
  if(orders[order_id] && transaction_status==='settlement') orders[order_id].status='PAID';
  res.json({ok:true});
});
if (require.main === module) { app.listen(3000, ()=> console.log('TopUp + Login jalan di http://localhost:3000')); }
module.exports = app;
