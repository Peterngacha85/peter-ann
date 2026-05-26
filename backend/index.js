const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const dotenv = require("dotenv");
const { v2: cloudinary } = require("cloudinary");

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGODB_URI;
const cloudinaryUrl = process.env.CLOUDINARY_URL;

if (!mongoUri) {
  console.error("Missing MONGODB_URI in environment.");
  process.exit(1);
}

if (!cloudinaryUrl) {
  console.error("Missing CLOUDINARY_URL in environment.");
  process.exit(1);
}

cloudinary.config({ secure: true });

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const imageSchema = new mongoose.Schema({
  filename: String,
  url: String,
  uploadedAt: { type: Date, default: Date.now },
  width: Number,
  height: Number,
  size: Number,
});

const milestoneSchema = new mongoose.Schema({
  key: String,
  label: String,
  startDate: String,
});

const Image = mongoose.model("Image", imageSchema);
const Milestone = mongoose.model("Milestone", milestoneSchema);

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

const corsOptions = {
  origin: true,
  credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());

const defaultMilestones = [
  { key: "friendsStart", label: "Started as Friends", startDate: "2022-01-01" },
  { key: "bfGfStart", label: "Bf & Gf Phase", startDate: "2023-01-01" },
  { key: "officialStart", label: "Official Relationship", startDate: "2025-01-01" },
  { key: "livingTogether", label: "Living Together", startDate: "2026-04-11" },
];

app.get("/api/ping", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/milestones", async (req, res) => {
  try {
    const saved = await Milestone.find();
    if (!saved.length) {
      await Milestone.insertMany(defaultMilestones);
      return res.json(defaultMilestones);
    }
    return res.json(saved);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load milestones." });
  }
});

app.post("/api/milestones", async (req, res) => {
  const updates = Array.isArray(req.body) ? req.body : [];
  if (!updates.length) {
    return res.status(400).json({ error: "Invalid milestone payload." });
  }

  try {
    const saved = [];
    for (const item of updates) {
      const updated = await Milestone.findOneAndUpdate(
        { key: item.key },
        { label: item.label, startDate: item.startDate },
        { upsert: true, new: true }
      );
      saved.push(updated);
    }
    res.json(saved);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not save milestones." });
  }
});

app.get("/api/images", async (req, res) => {
  try {
    const images = await Image.find().sort({ uploadedAt: -1 });
    res.json(images);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load images." });
  }
});

app.post("/api/images", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file uploaded." });
  }

  try {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "peter_ann", resource_type: "image" },
      (error, result) => {
        if (error) {
          console.error(error);
          return res.status(500).json({ error: "Image upload failed." });
        }

        Image.create({
          filename: result.public_id,
          url: result.secure_url,
          size: result.bytes,
          width: result.width,
          height: result.height,
        })
          .then((stored) => res.json(stored))
          .catch((saveError) => {
            console.error(saveError);
            res.status(500).json({ error: "Could not save image metadata." });
          });
      }
    );

    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Image upload failed." });
  }
});

const clientDist = path.join(__dirname, "../frontend/dist");
app.use(express.static(clientDist));
app.get("*", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
