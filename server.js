const express = require("express");
const mongoose = require("mongoose");
const dns = require("dns");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();

const Url = require("./models/url");
const app = express();

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static("public"));

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Serve homepage
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// POST: Create short URL
app.post("/api/shorturl", (req, res) => {
  const url = req.body.url;

  try {
    const hostname = new URL(url).hostname;

    dns.lookup(hostname, async (err) => {
      if (err) return res.json({ error: "Invalid URL" });

      const count = await Url.countDocuments({});
      const newUrl = new Url({ original_url: url, short_url: count + 1 });

      await newUrl.save();
      res.json({ original_url: url, short_url: newUrl.short_url });
    });
  } catch {
    res.json({ error: "Invalid URL" });
  }
});

// GET: Redirect to original URL
app.get("/api/shorturl/:short", async (req, res) => {
  const short = req.params.short;

  const found = await Url.findOne({ short_url: short });
  if (found) {
    res.redirect(found.original_url);
  } else {
    res.json({ error: "No short URL found for given input" });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
