
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const admin = require('firebase-admin');
const archiver = require('archiver');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath, { extensions: ['html'] }));

app.get([
  '/admin', '/admin.html',
  '/dashboard', '/dashboard.html',
  '/projects', '/projects.html',
  '/about', '/about.html',
  '/login', '/login.html',
  '/register', '/register.html'
], (req, res) => {
  const routeMap = {
    '/admin': 'admin.html',
    '/admin.html': 'admin.html',
    '/dashboard': 'dashboard.html',
    '/dashboard.html': 'dashboard.html',
    '/projects': 'projects.html',
    '/projects.html': 'projects.html',
    '/about': 'about.html',
    '/about.html': 'about.html',
    '/login': 'login.html',
    '/login.html': 'login.html',
    '/register': 'register.html',
    '/register.html': 'register.html'
  };
  const fileName = routeMap[req.path];
  if (fileName) return res.sendFile(path.join(publicPath, fileName));
  res.status(404).send('Not found');
});

let db;
try {
  const servicePath = path.join(__dirname, 'firebase-key.json');
  let serviceAccount = null;

  if (fs.existsSync(servicePath)) {
    serviceAccount = require(servicePath);
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }

  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
    console.log('Firebase initialized successfully');
  } else {
    console.warn('Firebase key not found. Backend Firestore routes are disabled until configured.');
  }
} catch (error) {
  console.warn('Firebase initialization error:', error.message);
}

const ADMIN = { email: 'talonsemor@gmail.com', password: '40584043' };

function requireDb(res) {
  if (!db) {
    res.status(500).json({ error: 'Firebase backend not configured. Add firebase-key.json or set FIREBASE_SERVICE_ACCOUNT.' });
    return false;
  }
  return true;
}

app.post('/register', async (req, res) => {
  if (!requireDb(res)) return;
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  const userRef = db.collection('users').doc(email);
  const userDoc = await userRef.get();
  if (userDoc.exists) return res.status(400).json({ error: 'Email already registered' });
  await userRef.set({ email, password, progress: 0, membership: false, createdAt: new Date().toISOString() });
  res.json({ msg: 'registered' });
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  if (email === ADMIN.email && password === ADMIN.password) {
    return res.json({
      role: 'user',
      data: {
        email: ADMIN.email,
        progress: 100,
        membership: true,
        owner: true,
        adminAccess: true
      }
    });
  }

  if (!requireDb(res)) return;
  const userDoc = await db.collection('users').doc(email).get();
  if (!userDoc.exists) return res.status(400).json({ error: 'User not found' });
  const user = userDoc.data();
  if (user.password !== password) return res.status(400).json({ error: 'Incorrect credentials' });
  res.json({ role: 'user', data: user });
});

app.post('/progress', async (req, res) => {
  if (!requireDb(res)) return;
  const { email, progress } = req.body;
  if (!email || typeof progress !== 'number') return res.status(400).json({ error: 'Email and numeric progress are required' });
  await db.collection('users').doc(email).update({ progress });
  res.json({ msg: 'updated' });
});

app.post('/pay', async (req, res) => {
  if (!requireDb(res)) return;
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Email and M-Pesa code are required' });
  await db.collection('payments').add({ email, code, approved: false, createdAt: new Date().toISOString() });
  res.json({ msg: 'payment request submitted' });
});

app.post('/approve', async (req, res) => {
  if (!requireDb(res)) return;
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  await db.collection('users').doc(email).update({ membership: true });
  const payments = await db.collection('payments').where('email', '==', email).get();
  payments.forEach(doc => doc.ref.update({ approved: true, approvedAt: new Date().toISOString() }));
  res.json({ msg: 'approved' });
});

app.get('/users', async (req, res) => {
  if (!requireDb(res)) return;
  const snap = await db.collection('users').get();
  const users = [];
  snap.forEach(doc => users.push({ id: doc.id, ...doc.data() }));
  res.json(users);
});

app.get('/payments', async (req, res) => {
  if (!requireDb(res)) return;
  const snap = await db.collection('payments').orderBy('createdAt', 'desc').get();
  const payments = [];
  snap.forEach(doc => payments.push({ id: doc.id, ...doc.data() }));
  res.json(payments);
});

app.delete('/user/:email', async (req, res) => {
  if (!requireDb(res)) return;
  await db.collection('users').doc(req.params.email).delete();
  res.json({ msg: 'deleted' });
});

const downloads = {
  'starter-course': 'starter-course',
  'web-hack-lab': 'web-hack-lab',
  'automation-kit': 'automation-kit',
  'fullstack-landing': 'fullstack-landing',
  'fullstack-dashboard': 'fullstack-dashboard',
  'fullstack-api': 'fullstack-api'
};

app.get('/download/:project', (req, res) => {
  const project = req.params.project;
  const folder = downloads[project];
  if (!folder) return res.status(404).send('Project package not found');
  const projectPath = path.join(__dirname, 'project-files', folder);
  if (!fs.existsSync(projectPath)) return res.status(404).send('Project folder missing');

  res.setHeader('Content-Disposition', `attachment; filename=${folder}.zip`);
  res.setHeader('Content-Type', 'application/zip');

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', err => res.status(500).send({ error: err.message }));
  archive.pipe(res);
  archive.directory(projectPath, false);
  archive.finalize();
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
