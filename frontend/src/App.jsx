import { useEffect, useMemo, useState } from "react";

const initialMilestones = [
  { key: "friendsStart", label: "Started as Friends", startDate: "2022-01-01" },
  { key: "bfGfStart", label: "Bf & Gf Phase", startDate: "2023-01-01" },
  { key: "officialStart", label: "Official Relationship", startDate: "2025-01-01" },
  { key: "livingTogether", label: "Living Together", startDate: "2026-04-11" },
];

function parseDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDuration(startDate) {
  const now = new Date();
  if (!startDate) {
    return "0 yrs 0 mos 0 days";
  }

  let years = now.getFullYear() - startDate.getFullYear();
  let months = now.getMonth() - startDate.getMonth();
  let days = now.getDate() - startDate.getDate();

  if (days < 0) {
    const previousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += previousMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  if (years < 0) {
    years = 0;
    months = 0;
    days = 0;
  }

  return `${years} yrs ${months} mos ${days} days`;
}

function formatClock(startDate) {
  const now = new Date();
  const diff = Math.max(0, Math.floor((now - startDate) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, "0");
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
  const s = String(diff % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function App() {
  const [milestones, setMilestones] = useState(initialMilestones);
  const [images, setImages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadAppData();
    const timer = setInterval(loadAppData, 10000);
    return () => clearInterval(timer);
  }, []);

  const loadAppData = async () => {
    try {
      const [milestoneRes, imageRes] = await Promise.all([
        fetch("/api/milestones"),
        fetch("/api/images"),
      ]);

      if (!milestoneRes.ok || !imageRes.ok) {
        throw new Error("Unable to load app data.");
      }

      const [milestoneData, imageData] = await Promise.all([
        milestoneRes.json(),
        imageRes.json(),
      ]);

      setMilestones(milestoneData.length ? milestoneData : initialMilestones);
      setImages(imageData);
    } catch (err) {
      setError("Could not load data. Refresh the page or check the backend.");
      console.error(err);
    }
  };

  const handleDateChange = (key, value) => {
    setMilestones((current) =>
      current.map((item) => (item.key === key ? { ...item, startDate: value } : item))
    );
  };

  const handleSaveDates = async (event) => {
    event.preventDefault();
    setStatus("Saving...");
    setError("");

    try {
      const response = await fetch("/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(milestones),
      });

      if (!response.ok) {
        throw new Error("Failed to save milestone dates.");
      }

      await loadAppData();
      setStatus("Milestones updated.");
    } catch (err) {
      setError(err.message || "Save failed.");
      console.error(err);
    } finally {
      setTimeout(() => setStatus(""), 2500);
    }
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setError("Pick an image file first.");
      return;
    }

    setStatus("Uploading image...");
    setError("");

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const response = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || "Upload failed.");
      }

      await loadAppData();
      setSelectedFile(null);
      setStatus("Image uploaded successfully.");
    } catch (err) {
      setError(err.message || "Upload failed.");
      console.error(err);
    } finally {
      setTimeout(() => setStatus(""), 3000);
    }
  };

  const timeline = useMemo(
    () =>
      milestones.map((item) => ({
        ...item,
        duration: formatDuration(parseDate(item.startDate)),
        clock: parseDate(item.startDate) ? formatClock(parseDate(item.startDate)) : "00:00:00",
      })),
    [milestones]
  );

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-copy">
          <span className="hero-badge">Ann & Peter</span>
          <h1>Love that grows every day</h1>
          <p>Track your milestones and upload memories online through your app.</p>
        </div>
        <div className="hero-visual">
          <span className="heart">♥</span>
          <span className="heart">♥</span>
          <span className="heart">♥</span>
        </div>
      </header>

      <section className="stats-grid">
        {timeline.map((item) => (
          <article key={item.key} className="stat-card">
            <span className="label">{item.label}</span>
            <strong className="value">{item.duration}</strong>
            <span>{item.clock}</span>
          </article>
        ))}
      </section>

      <section className="editor-panel">
        <div className="panel-block">
          <h2>Update milestone dates</h2>
          <form className="form-grid" onSubmit={handleSaveDates}>
            {milestones.map((item) => (
              <label key={item.key}>
                {item.label}
                <input
                  type="date"
                  value={item.startDate}
                  onChange={(event) => handleDateChange(item.key, event.target.value)}
                />
              </label>
            ))}
            <button type="submit" className="primary-button">
              Save dates
            </button>
          </form>
        </div>

        <div className="panel-block">
          <h2>Upload new moment</h2>
          <form className="upload-form" onSubmit={handleUpload}>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            />
            <button type="submit" className="primary-button" disabled={!selectedFile}>
              Upload image
            </button>
          </form>
          {status && <p className="status-text">{status}</p>}
          {error && <p className="error-text">{error}</p>}
        </div>
      </section>

      <section className="gallery-section">
        <h2>Online memory gallery</h2>
        <div className="gallery-grid">
          {images.length ? (
            images.map((image) => (
              <div key={image._id} className="gallery-card">
                <img src={image.url} alt={image.filename} />
              </div>
            ))
          ) : (
            <div className="empty-card">No photos yet. Upload one to share your moments.</div>
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
