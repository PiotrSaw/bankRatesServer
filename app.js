const express = require('express');
const http = require('http');
const dotenv = require('dotenv');
const soap = require('soap');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

dotenv.config();

const app = express();
const server = http.createServer(app);

// === Middleware ===
app.use(cors({
  origin: 'http://localhost:3000',
  methods: 'GET,POST,OPTIONS',
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));


app.use(express.json());

// === Logowanie requestów (opcjonalne debugowanie) ===
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

// === SOAP WSDL obsługa ===
app.get('/soap', (req, res) => {
  if (req.query.wsdl !== undefined) {
    console.log('[SOAP] WSDL requested');
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'text/xml');

    try {
      const wsdl = fs.readFileSync(path.join(__dirname, 'service.wsdl'), 'utf8');
      res.send(wsdl);
    } catch (err) {
      console.error('[SOAP] Error reading WSDL:', err);
      res.status(500).send('Internal Server Error');
    }
  } else {
    res.status(404).send('Not Found');
  }
});

// === Własna obsługa OPTIONS dla SOAP ===
app.options('/soap', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(200);
});

// === REST API routes ===
require('./db'); // Inicjalizacja DB

const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');

app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);

// === Healthcheck ===
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// === SOAP Service — oddzielnie ===
const soapService = require('./soapService');
const wsdlXml = fs.readFileSync(path.join(__dirname, 'service.wsdl'), 'utf8');

const soapServer = soap.listen(server, '/soap', soapService.service, wsdlXml);

// Wstrzyknięcie nagłówków CORS do SOAP (również przy ?wsdl)
soapServer.authorizeConnection = function (req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return true;
};

// Opcjonalnie: loguj SOAP requesty
soapServer.log = (type, data) => {
  if (type === 'received') {
    console.log('[SOAP Request]', data);
  }
};


// === Uruchom serwer ===
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`🚀 Serwer działa na porcie ${PORT}`);
});
