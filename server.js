const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/devopsdb';

app.use(express.json());

// Simple Mongoose schema to demonstrate persistent storage in MongoDB
const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Item = mongoose.model('Item', itemSchema);

let dbConnected = false;

async function connectWithRetry() {
  try {
    await mongoose.connect(MONGO_URI);
    dbConnected = true;
    console.log('Connected to MongoDB successfully');
  } catch (err) {
    dbConnected = false;
    console.error('MongoDB connection failed, retrying in 5s...', err.message);
    setTimeout(connectWithRetry, 5000);
  }
}

app.get('/', (req, res) => {
  res.json({
    message: 'Node.js + MongoDB DevOps Application is running!',
    version: '1.0.0',
    mongodb: dbConnected && mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.get('/health', (req, res) => {
  const isHealthy = mongoose.connection.readyState === 1;
  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'UP' : 'DOWN',
    database: isHealthy ? 'connected' : 'disconnected'
  });
});

app.get('/api/info', (req, res) => {
  res.json({
    app: 'node-mongo-devops-app',
    nodeVersion: process.version,
    uptimeSeconds: Math.floor(process.uptime())
  });
});

app.get('/api/items', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/items', async (req, res) => {
  try {
    const item = new Item({ name: req.body.name || `Item ${Date.now()}` });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

if (require.main === module) {
  connectWithRetry();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
