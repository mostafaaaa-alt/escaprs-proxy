const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/hotels/search', async (req, res) => {
  try {
    const { apiKey, secret, body } = req.body;
    if (!apiKey || !secret) return res.status(400).json({ error: 'Missing credentials' });

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = crypto.createHash('sha256').update(apiKey + secret + timestamp).digest('hex');

    const response = await fetch('https://api.test.hotelbeds.com/hotel-api/1.0/hotels', {
      method: 'POST',
      headers: {
        'Api-key': apiKey,
        'X-Signature': signature,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => {
  res.json({ status: 'Escaprs HotelBeds proxy running', time: new Date().toISOString() });
});

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('Proxy running on port', process.env.PORT || 3000);
});
