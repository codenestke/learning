const express = require('express');
const app = express();
app.get('/', (req, res) => res.json({ message: 'Fullstack API Starter running' }));
app.listen(4000, () => console.log('API starter available'));