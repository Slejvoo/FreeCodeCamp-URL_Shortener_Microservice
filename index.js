require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

const bodyParser = require('body-parser');
const dns = require('dns');
const { URL } = require('url');

app.use(bodyParser.urlencoded({ extended: false }));

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});

// In-memory storage for URLs
let urlDatabase = {};
let urlCount = 1;

// POST endpoint to shorten URL
app.post('/api/shorturl', (req, res) => {
  let original_url = req.body.url;

  // Validate URL format
  let urlObj;
  try {
    urlObj = new URL(original_url);
    if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
      return res.json({ error: 'invalid url' });
    }
  } catch {
    return res.json({ error: 'invalid url' });
  }

  // DNS lookup to verify hostname
  dns.lookup(urlObj.hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    // Store and return short URL
    let short_url = urlCount++;
    urlDatabase[short_url] = original_url;
    res.json({ original_url, short_url });
  });
});

// Redirect endpoint
app.get('/api/shorturl/:short_url', (req, res) => {
  let short_url = req.params.short_url;
  let original_url = urlDatabase[short_url];
  if (original_url) {
    res.redirect(original_url);
  } else {
    res.json({ error: 'No short URL found for the given input' });
  }
});
