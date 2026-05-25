const storageKey = "annPeterMilestones";
const defaultDates = {
  friendsStart: "2022-01-01",
  bfGfStart: "2023-01-01",
  officialStart: "2025-01-01",
  livingTogether: "2026-04-11",
};

const imageStorageKey = "annPeterGallery";

const elements = {
  friendsDate: document.getElementById("friendsDate"),
  bfgfDate: document.getElementById("bfgfDate"),
  officialDate: document.getElementById("officialDate"),
  livingDate: document.getElementById("livingDate"),
  officialDuration: document.getElementById("officialDuration"),
  officialClock: document.getElementById("officialClock"),
  livingDuration: document.getElementById("livingDuration"),
  livingClock: document.getElementById("livingClock"),
  friendsDuration: document.getElementById("friendsDuration"),
  friendsClock: document.getElementById("friendsClock"),
  bfgfDuration: document.getElementById("bfgfDuration"),
  bfgfClock: document.getElementById("bfgfClock"),
  imageUpload: document.getElementById("imageUpload"),
  previewGrid: document.getElementById("previewGrid"),
};

function loadDates() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    return { ...defaultDates };
  }

  try {
    const parsed = JSON.parse(stored);
    return {
      friendsStart: parsed.friendsStart || defaultDates.friendsStart,
      bfGfStart: parsed.bfGfStart || defaultDates.bfGfStart,
      officialStart: parsed.officialStart || defaultDates.officialStart,
      livingTogether: parsed.livingTogether || defaultDates.livingTogether,
    };
  } catch (error) {
    return { ...defaultDates };
  }
}

function saveDates(dates) {
  localStorage.setItem(storageKey, JSON.stringify(dates));
}

function loadImages() {
  const stored = localStorage.getItem(imageStorageKey);
  if (!stored) {
    return [];
  }

  try {
    return JSON.parse(stored);
  } catch (error) {
    return [];
  }
}

function saveImages(images) {
  localStorage.setItem(imageStorageKey, JSON.stringify(images));
}

function renderImagePreviews(images) {
  elements.previewGrid.innerHTML = "";

  if (!images || !images.length) {
    elements.previewGrid.innerHTML = "<p class='preview-empty'>No photos yet. Upload a few happy moments.</p>";
    return;
  }

  images.slice(0, 9).forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "preview-card";
    card.innerHTML = `<img src="${item}" alt="Memory ${index + 1}" /><span>Photo ${index + 1}</span>`;
    elements.previewGrid.appendChild(card);
  });
}

function handleImageUpload(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) {
    return;
  }

  const promises = files.map((file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  });

  Promise.all(promises).then((results) => {
    const currentImages = loadImages();
    const updated = [...results, ...currentImages].slice(0, 9);
    saveImages(updated);
    renderImagePreviews(updated);
    elements.imageUpload.value = "";
  });
}

function isValidDateValue(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function parseDate(value) {
  if (!isValidDateValue(value)) {
    return null;
  }
  const parts = value.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatClock(duration) {
  const h = String(Math.floor(duration / 3600)).padStart(2, "0");
  const m = String(Math.floor((duration % 3600) / 60)).padStart(2, "0");
  const s = String(duration % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function formatDuration(startDate) {
  const now = new Date();
  if (!startDate || isNaN(startDate)) {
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

function updateCounter(startDateValue, durationElement, clockElement) {
  const startDate = parseDate(startDateValue);
  if (!startDate) {
    durationElement.textContent = "0 yrs 0 mos 0 days";
    clockElement.textContent = "00:00:00";
    return;
  }

  const now = new Date();
  const diffMs = Math.max(0, now - startDate);
  const seconds = Math.floor(diffMs / 1000);
  durationElement.textContent = formatDuration(startDate);
  clockElement.textContent = formatClock(seconds % 86400);
}

function updateAllCounters(milestones) {
  updateCounter(milestones.officialStart, elements.officialDuration, elements.officialClock);
  updateCounter(milestones.livingTogether, elements.livingDuration, elements.livingClock);
  updateCounter(milestones.friendsStart, elements.friendsDuration, elements.friendsClock);
  updateCounter(milestones.bfGfStart, elements.bfgfDuration, elements.bfgfClock);
}

function fillForm(dates) {
  elements.friendsDate.value = dates.friendsStart;
  elements.bfgfDate.value = dates.bfGfStart;
  elements.officialDate.value = dates.officialStart;
  elements.livingDate.value = dates.livingTogether;
}

function handleFormSubmit(event) {
  event.preventDefault();
  const newDates = {
    friendsStart: elements.friendsDate.value || defaultDates.friendsStart,
    bfGfStart: elements.bfgfDate.value || defaultDates.bfGfStart,
    officialStart: elements.officialDate.value || defaultDates.officialStart,
    livingTogether: elements.livingDate.value || defaultDates.livingTogether,
  };

  saveDates(newDates);
  fillForm(newDates);
  updateAllCounters(newDates);
}

function init() {
  const dates = loadDates();
  fillForm(dates);
  updateAllCounters(dates);

  document.getElementById("milestoneForm").addEventListener("submit", handleFormSubmit);
  elements.imageUpload.addEventListener("change", handleImageUpload);

  renderImagePreviews(loadImages());
  setInterval(() => updateAllCounters(loadDates()), 1000);
}

window.addEventListener("DOMContentLoaded", init);
