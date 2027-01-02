const config = window.APP_CONFIG || {};
const GPS_MAP_ZOOM = 18;
const CB_RESIDENTS_CSV_URL = "https://docs.google.com/spreadsheets/d/1eM1fqZ2nrTrlTLn5Qu8HHhOl0DV9mX223LjH8psHg3k/gviz/tq?tqx=out:csv&tq=select%20A%2CC";
const DR_RESIDENTS_CSV_URLS = [
  "https://docs.google.com/spreadsheets/d/19Lq35a1X5YYL330YrRrLzYYSr3JNKDWwZuknlqCmWQE/gviz/tq?tqx=out:csv&sheet=DR4&tq=select%20A%2CC",
  "https://docs.google.com/spreadsheets/d/19Lq35a1X5YYL330YrRrLzYYSr3JNKDWwZuknlqCmWQE/gviz/tq?tqx=out:csv&sheet=DR5&tq=select%20A%2CC",
  "https://docs.google.com/spreadsheets/d/19Lq35a1X5YYL330YrRrLzYYSr3JNKDWwZuknlqCmWQE/gviz/tq?tqx=out:csv&sheet=DR8&tq=select%20A%2CC"
];
const DR6_RESIDENT_REVISIONS = [
  ["Matthew Nicholas Nadapdap", "626"],
  ["Ignasius Wesly Sumbayak", "628"],
  ["Darwin Sitompul", "625"],
  ["Simon Trisasetia Zai", "643"],
  ["Muhamad Nurriel Alminuri", "638"],
  ["Johannes Imanuel Simanjuntak", "637"],
  ["Rastra Juliano Wardhana", "630"],
  ["Hafizh Wirahadikusumah", "643"],
  ["BINOTO PARDEDE", "634"],
  ["Beryl Aryaputra Alfandi", "635"],
  ["Melza Haidar Rasyiq", "637"],
  ["Mochammad Iin Rohimat", "626"],
  ["Zufar Fikhar Mukhtarullah", "631"],
  ["Raffael Christian Kuncoro", "642"],
  ["M Naufaldy", "628"],
  ["Abhinaya Naghamal Ilmany", "635"],
  ["Anugraha", "629"],
  ["Nizhi Reawaruw", "641"],
  ["Raffi Zidan Nabil", "643"],
  ["Muhammad Dafarrel Raditya Kuncoro", "637"],
  ["Fathu Hanifi", "627"],
  ["Rifki Candra Kurniawan", "633"],
  ["Aditya Valentino Situmorang", "632"],
  ["Dandi Atha Viedie Saputra", "641"],
  ["Muhammad Rishad Karim Ramadhan", "636"],
  ["Azriyad Ramadhansyah Lubis", "635"],
  ["Muhammad Darda Pardinal", "629"],
  ["Dika Pratama", "631"],
  ["Fiqhi Ahmad Maulidani", "638"],
  ["Rafkan Fataya", "641"],
  ["Farrel Maulana Afif", "623"],
  ["Rafif Aulia Rizky", "632"],
  ["Daffa Fadhila Pratama", "623"],
  ["Fakhri Rizqullah Riyanta", "625"],
  ["Dzakwan Al Farizky", "632"],
  ["Farrel Guruh Hartono Putra", "628"],
  ["Dylan Aristo Nandana", "623"],
  ["Marco Fernando Garing", "623"],
  ["Nathan Saverio Gorat", "629"],
  ["Revan Johns Sibarani", "631"],
  ["Fasya Handry Perdana", "637"],
  ["R. Arfa Mirza Ramadhan", "641"],
  ["Zaydan Ibrahim Andyas", "636"],
  ["Rigan Syaban Wijaya", "632"],
  ["Muhammad Nadhif Rabbani", "634"],
  ["Rafi Phalasava Handoyo", "640"],
  ["Adam Naswar Din Haqi", "627"],
  ["Hizkia Holong Hutahaean", "638"],
  ["Muhammad Dimyati", "642"],
  ["Hastung Safir Purwanto", "627"],
  ["Farhad Dewansyah", "633"],
  ["Crist Theodora Lumban Goal", "627"],
  ["Muhammad Naufal", "628"],
  ["Muhammad Iqbal Anwar", "630"],
  ["Valerio Marc Noya", "630"],
  ["Nemesio Bizar Bubun Pegan", "638"],
  ["Michael Ragil Arya Dewangga", "633"],
  ["Muhammad aldy", "625"],
  ["Firman Putra Ramadhan", "634"],
  ["Rasya Dzaki Sabwa", "631"],
  ["Ida Bagus Made Aditya Setyawan", "634"],
  ["Farhan Muhammad Suri", "625"],
  ["Natraya El Daffa", "642"],
  ["bakrie Lampag", "640"],
  ["Arya Sabda Prayoga", "640"],
  ["Muhamad Syaiful Nugroho", "626"],
  ["Ahmad Faruq", "643"],
  ["I MADE BANGKIT SANJAYA", "636"],
  ["Kaleb Yehuda Suyasa Junior", "635"],
  ["Muhammad Nathan Ravhael", "642"],
  ["Muhammad Yudha Nugraha", "626"],
  ["Prayoga Putra Ramadhan", "629"],
  ["Ahmad Taufik Sikettang", "630"],
  ["RIZKY RAFAEL BENITEZE", "640"],
  ["Muhammad Haikal Al Ghifari", "633"],
  ["Muhammad Fadzriel Hakim", "636"]
];
const LEGACY_RESIDENT_CHECKLIST_KEY = "timestamp-camera-checked-residents-v1";
const CB_RESIDENT_CHECKLIST_KEY = "timestamp-camera-checked-residents-cb-v1";
const DR_RESIDENT_CHECKLIST_KEY = "timestamp-camera-checked-residents-dr-v1";
const CHECKLIST_DRIVE_FILE_NAME = "timestamp-camera-checklist.json";
const $ = (selector) => document.querySelector(selector);

const ui = {
  video: $("#cameraVideo"),
  preview: $("#photoPreview"),
  placeholder: $("#cameraPlaceholder"),
  clock: $("#liveClock"),
  liveDate: $("#liveDate"),
  timezone: $("#timezoneText"),
  viewfinderClock: $("#viewfinderClock"),
  overlayTime: $("#overlayTime"),
  overlayDate: $("#overlayDate"),
  overlayHeading: $("#overlayHeading"),
  overlayLocation: $("#overlayLocation"),
  overlayCoordinates: $("#overlayCoordinates"),
  viewfinder: $(".viewfinder"),
  headingValue: $("#headingValue"),
  headingDirection: $("#headingDirection"),
  compassDial: $("#compassDial"),
  compassMessage: $("#compassMessage"),
  coordinates: $("#coordinatesText"),
  locationName: $("#locationName"),
  locationMessage: $("#locationMessage"),
  map: $("#googleMap"),
  osmMap: $("#osmMap"),
  mapMessage: $("#mapMessage"),
  mapPlaceholder: $("#mapPlaceholder"),
  cameraStatus: $("#cameraStatus"),
  statusDot: $("#statusDot"),
  cameraMessage: $("#cameraMessage"),
  driveFolderText: $("#driveFolderText"),
  driveMessage: $("#driveMessage"),
  chooseFolderButton: $("#chooseFolderButton"),
  uploadButton: $("#uploadButton"),
  logoutDriveButton: $("#logoutDriveButton"),
  drivePermissionsLink: $("#drivePermissionsLink"),
  photoName: $("#photoName"),
  residentPicker: $("#residentPicker"),
  residentSuggestions: $("#residentSuggestions"),
  residentDataMessage: $("#residentDataMessage"),
  residentName: $("#residentName"),
  residentRoom: $("#residentRoom"),
  residentChecklistSearch: $("#residentChecklistSearch"),
  residentChecklist: $("#residentChecklist"),
  residentChecklistCount: $("#residentChecklistCount"),
  residentChecklistStatus: $("#residentChecklistStatus"),
  syncChecklistButton: $("#syncChecklistButton"),
  exportChecklistButton: $("#exportChecklistButton"),
  importChecklistButton: $("#importChecklistButton"),
  importChecklistFile: $("#importChecklistFile"),
  captureButton: $("#captureButton"),
  switchCameraButton: $("#switchCameraButton"),
  mirrorCameraButton: $("#mirrorCameraButton"),
  retakeButton: $("#retakeButton"),
  toast: $("#toast"),
  canvas: $("#captureCanvas")
};

let cameraStream = null;
let cameraFacingMode = "environment";
let isFrontCameraMirrored = false;
let capturedPhoto = null;
let currentLocation = null;
let currentHeading = null;
let geolocationWatch = null;
let mapInstance = null;
let mapMarker = null;
let accuracyCircle = null;
let mapFallbackTimer = null;
let osmMapVisible = false;
let lastOsmMapCenter = null;
let lastGeocodeLocation = null;
let lastGeocodeAt = 0;
let geocodeInFlight = false;
let locationAddress = "";
let mapsScriptPromise = null;
let pickerScriptPromise = null;
let accessToken = null;
let tokenExpiresAt = 0;
let selectedFolder = null;
let toastTimeout;
let photoNameEdited = false;
let residentRecords = [];
let visibleResidentSuggestions = [];
let residentSearchInput = null;
let legacyCheckedResidents = new Set();
let checkedResidentsByBuilding = {
  CB: new Set(),
  DR: new Set()
};
let residentChecklistStorageError = "";
let checklistAccountReady = false;
let checklistFileId = null;
let checklistSaveQueue = Promise.resolve();

try {
  selectedFolder = JSON.parse(localStorage.getItem("timestamp-drive-folder") || "null");
} catch {
  selectedFolder = null;
}

try {
  const savedBuildingResidents = {
    CB: JSON.parse(localStorage.getItem(CB_RESIDENT_CHECKLIST_KEY) || "[]"),
    DR: JSON.parse(localStorage.getItem(DR_RESIDENT_CHECKLIST_KEY) || "[]")
  };
  for (const building of ["CB", "DR"]) {
    if (!Array.isArray(savedBuildingResidents[building]) ||
      savedBuildingResidents[building].some((key) => typeof key !== "string")) {
      throw new Error(`Format penyimpanan checklist ${building} tidak valid.`);
    }
    checkedResidentsByBuilding[building] = new Set(savedBuildingResidents[building]);
  }

  const savedLegacyResidents = JSON.parse(localStorage.getItem(LEGACY_RESIDENT_CHECKLIST_KEY) || "[]");
  if (Array.isArray(savedLegacyResidents) &&
    savedLegacyResidents.every((key) => typeof key === "string")) {
    legacyCheckedResidents = new Set(savedLegacyResidents);
  } else {
    throw new Error("Format penyimpanan checklist lama tidak valid.");
  }
} catch (error) {
  const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
  residentChecklistStorageError = `Status checklist sebelumnya tidak dapat dibaca (${message}).`;
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => ui.toast.classList.remove("show"), 2800);
}

function formatTime(date) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(date);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function getOffsetLabel(date) {
  const minutes = -date.getTimezoneOffset();
  const sign = minutes >= 0 ? "+" : "-";
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const remainder = absolute % 60;
  return `UTC${sign}${hours}${remainder ? `:${String(remainder).padStart(2, "0")}` : ""}`;
}

function defaultPhotoName(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `timestamp-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function getResidentForNaming() {
  return {
    name: ui.residentName.value.trim(),
    room: ui.residentRoom.value.trim()
  };
}

function buildPhotoName(date) {
  const resident = getResidentForNaming();
  const sanitizePart = (value) => value
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const roomNumber = resident.room.match(/\d+/g)?.pop() || "";
  const identity = resident
    ? [sanitizePart(roomNumber), sanitizePart(resident.name)].filter(Boolean)
    : [];
  return identity.length
    ? identity.join("_").slice(0, 100).replace(/_+$/g, "")
    : defaultPhotoName(date);
}

function updatePhotoNameSuggestion() {
  ui.photoName.value = buildPhotoName(new Date());
  photoNameEdited = false;
  updateUploadAvailability();
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (insideQuotes) {
      if (character === '"' && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        value += character;
      }
    } else if (character === '"' && value === "") {
      insideQuotes = true;
    } else if (character === ",") {
      row.push(value);
      value = "";
    } else if (character === "\n") {
      row.push(value.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      value = "";
    } else {
      value += character;
    }
  }

  if (value || row.length) {
    row.push(value.replace(/\r$/, ""));
    rows.push(row);
  }
  return rows;
}

function hideResidentSuggestions() {
  ui.residentSuggestions.hidden = true;
  ui.residentName.setAttribute("aria-expanded", "false");
  ui.residentRoom.setAttribute("aria-expanded", "false");
  visibleResidentSuggestions = [];
}

function showResidentSuggestions(input) {
  residentSearchInput = input;
  const query = input.value.trim().toLocaleLowerCase("id-ID");
  if (!query || !residentRecords.length) {
    hideResidentSuggestions();
    if (residentRecords.length) {
      ui.residentDataMessage.textContent = "Daftar siap. Ketik nama atau kode kamar untuk mencari.";
    }
    return;
  }

  visibleResidentSuggestions = residentRecords
    .filter((resident) => resident.name.toLocaleLowerCase("id-ID").includes(query)
      || resident.room.toLocaleLowerCase("id-ID").includes(query))
    .slice(0, 8);
  ui.residentSuggestions.replaceChildren();

  for (let index = 0; index < visibleResidentSuggestions.length; index += 1) {
    const resident = visibleResidentSuggestions[index];
    const option = document.createElement("button");
    option.type = "button";
    option.className = "resident-suggestion";
    option.setAttribute("role", "option");
    option.dataset.residentIndex = String(index);
    option.textContent = `${resident.name} — ${resident.room}`;
    ui.residentSuggestions.append(option);
  }

  const hasSuggestions = visibleResidentSuggestions.length > 0;
  ui.residentSuggestions.hidden = !hasSuggestions;
  ui.residentName.setAttribute("aria-expanded", String(hasSuggestions));
  ui.residentRoom.setAttribute("aria-expanded", String(hasSuggestions));
  ui.residentDataMessage.textContent = hasSuggestions
    ? "Pilih nama dan kamar dari hasil pencarian."
    : "Tidak ada kecocokan; nama dan kamar tetap bisa diisi manual.";
}

function selectResident(index) {
  const resident = visibleResidentSuggestions[index];
  if (!resident) return;
  ui.residentName.value = resident.name;
  ui.residentRoom.value = resident.room;
  hideResidentSuggestions();
  updatePhotoNameSuggestion();
}

function getResidentKey(resident) {
  return `${resident.name.trim().toLocaleLowerCase("id-ID")}\u0000${resident.room.trim().toLocaleLowerCase("id-ID")}`;
}

function getResidentFloor(resident) {
  const roomNumber = resident.room.match(/\d+/g)?.join("");
  if (!roomNumber) return null;
  const floor = Number(roomNumber.charAt(0));
  return floor >= 2 && floor <= 8 ? floor : null;
}

function updateResidentChecklistStatus() {
  const counts = ["CB", "DR"].map((building) => {
    const residents = residentRecords.filter((resident) => getResidentBuilding(resident) === building);
    const checkedCount = residents.filter((resident) =>
      checkedResidentsByBuilding[building].has(getResidentKey(resident))).length;
    return `${building} ${checkedCount}/${residents.length}`;
  });
  ui.residentChecklistCount.textContent = `${counts.join(" · ")} dicentang`;
  ui.residentChecklistStatus.textContent = [
    "Checklist disimpan otomatis di perangkat ini.",
    residentChecklistStorageError
  ].filter(Boolean).join(" ");
}

function persistCheckedResidents() {
  try {
    localStorage.setItem(CB_RESIDENT_CHECKLIST_KEY,
      JSON.stringify([...checkedResidentsByBuilding.CB]));
    localStorage.setItem(DR_RESIDENT_CHECKLIST_KEY,
      JSON.stringify([...checkedResidentsByBuilding.DR]));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
    residentChecklistStorageError = `Checklist tidak dapat disimpan di perangkat (${message}).`;
  }
  updateResidentChecklistStatus();
  if (checklistAccountReady && accessToken) {
    const snapshot = getChecklistSnapshot();
    checklistSaveQueue = checklistSaveQueue
      .catch(() => {})
      .then(() => saveChecklistToDrive(snapshot));
  }
}

function getChecklistSnapshot() {
  return {
    CB: [...checkedResidentsByBuilding.CB],
    DR: [...checkedResidentsByBuilding.DR],
    updatedAt: new Date().toISOString()
  };
}

async function getChecklistDriveError(response) {
  const text = await response.text();
  try {
    const payload = JSON.parse(text);
    return payload.error?.message || `HTTP ${response.status}`;
  } catch {
    return text || `HTTP ${response.status}`;
  }
}

async function loadChecklistFromDrive(token) {
  const params = new URLSearchParams({
    spaces: "appDataFolder",
    q: `name='${CHECKLIST_DRIVE_FILE_NAME}' and trashed=false`,
    fields: "files(id,name)"
  });
  const listResponse = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!listResponse.ok) throw new Error(await getChecklistDriveError(listResponse));
  const files = await listResponse.json();
  const file = files.files?.[0];
  if (!file) return null;

  const contentResponse = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!contentResponse.ok) throw new Error(await getChecklistDriveError(contentResponse));
  let content;
  try {
    content = JSON.parse(await contentResponse.text());
  } catch {
    throw new Error("Data checklist Google Drive tidak valid.");
  }
  if (!Array.isArray(content.CB) || !Array.isArray(content.DR)
    || content.CB.some((key) => typeof key !== "string")
    || content.DR.some((key) => typeof key !== "string")) {
    throw new Error("Format checklist Google Drive tidak valid.");
  }
  return { id: file.id, CB: content.CB, DR: content.DR };
}

async function saveChecklistToDrive(snapshot) {
  if (!accessToken) throw new Error("Akun Google belum terhubung.");
  const content = JSON.stringify(snapshot);
  let response;
  if (checklistFileId) {
    response = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(checklistFileId)}?uploadType=media`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: content
    });
  } else {
    const boundary = `timestamp_checklist_${Date.now()}`;
    const metadata = {
      name: CHECKLIST_DRIVE_FILE_NAME,
      mimeType: "application/json",
      parents: ["appDataFolder"]
    };
    response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body: new Blob([
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`,
        JSON.stringify(metadata),
        `\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n`,
        content,
        `\r\n--${boundary}--`
      ])
    });
  }
  if (!response.ok) throw new Error(await getChecklistDriveError(response));
  if (!checklistFileId) {
    const file = await response.json();
    if (!file.id) throw new Error("Google Drive tidak mengembalikan ID checklist.");
    checklistFileId = file.id;
  }
}

async function syncChecklistAccount() {
  if (!config.googleClientId) {
    residentChecklistStorageError = "OAuth Client ID belum diatur untuk sinkron Google.";
    updateResidentChecklistStatus();
    return;
  }
  ui.syncChecklistButton.disabled = true;
  residentChecklistStorageError = "Memeriksa checklist Google Drive...";
  updateResidentChecklistStatus();
  try {
    const token = await getAccessToken("select_account");
    const remote = await loadChecklistFromDrive(token);
    checklistFileId = remote?.id || null;
    if (remote) {
      checkedResidentsByBuilding.CB = new Set(remote.CB);
      checkedResidentsByBuilding.DR = new Set(remote.DR);
    } else {
      await saveChecklistToDrive(getChecklistSnapshot());
    }
    checklistAccountReady = true;
    persistCheckedResidents();
    residentChecklistStorageError = "Checklist tersinkron dengan akun Google.";
  } catch (error) {
    checklistAccountReady = false;
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
    residentChecklistStorageError = `Sinkron Google gagal: ${message}`;
  } finally {
    ui.syncChecklistButton.disabled = false;
    ui.syncChecklistButton.textContent = checklistAccountReady
      ? "Sinkron ulang"
      : "Sinkron Google";
    persistCheckedResidents();
  }
}

function exportChecklist() {
  const blob = new Blob([JSON.stringify(getChecklistSnapshot(), null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `timestamp-camera-checklist-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  residentChecklistStorageError = "Cadangan checklist berhasil diekspor.";
  updateResidentChecklistStatus();
}

function importChecklistFile() {
  ui.importChecklistFile.click();
}

async function applyImportedChecklist(file) {
  if (!file) return;
  try {
    const content = JSON.parse(await file.text());
    if (!Array.isArray(content.CB) || !Array.isArray(content.DR)
      || content.CB.some((key) => typeof key !== "string")
      || content.DR.some((key) => typeof key !== "string")) {
      throw new Error("Format cadangan checklist tidak valid.");
    }
    checkedResidentsByBuilding.CB = new Set(content.CB);
    checkedResidentsByBuilding.DR = new Set(content.DR);
    persistCheckedResidents();
    if (checklistAccountReady) await saveChecklistToDrive(getChecklistSnapshot());
    residentChecklistStorageError = "Cadangan checklist berhasil dipulihkan.";
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
    residentChecklistStorageError = `Impor checklist gagal: ${message}`;
  } finally {
    ui.importChecklistFile.value = "";
    renderResidentChecklist();
  }
}

function renderResidentChecklist() {
  const query = ui.residentChecklistSearch.value.trim().toLocaleLowerCase("id-ID");
  const residents = residentRecords.filter((resident) =>
    !query
    || resident.name.toLocaleLowerCase("id-ID").includes(query)
    || resident.room.toLocaleLowerCase("id-ID").includes(query));
  ui.residentChecklist.replaceChildren();

  if (!residents.length) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "resident-checklist-empty";
    emptyMessage.textContent = "Tidak ada nama atau kamar yang cocok.";
    ui.residentChecklist.append(emptyMessage);
  } else {
    for (const building of ["CB", "DR"]) {
      const buildingResidents = residents.filter((resident) =>
        getResidentBuilding(resident) === building);
      if (!buildingResidents.length) continue;
      const panel = document.createElement("details");
      panel.className = "resident-building-checklist";
      if (query) panel.open = true;
      const summary = document.createElement("summary");
      const checkedCount = buildingResidents.filter((resident) =>
        checkedResidentsByBuilding[building].has(getResidentKey(resident))).length;
      summary.textContent = `${building} — ${checkedCount}/${buildingResidents.length} dicentang`;
      panel.append(summary);

      const buildingBulkButton = document.createElement("button");
      buildingBulkButton.type = "button";
      buildingBulkButton.className = "resident-bulk-button";
      const buildingAllChecked = buildingResidents.every((resident) =>
        checkedResidentsByBuilding[building].has(getResidentKey(resident)));
      buildingBulkButton.textContent = buildingAllChecked
        ? `Batalkan semua ${building}`
        : `Pilih semua ${building}`;
      buildingBulkButton.addEventListener("click", () => {
        for (const resident of buildingResidents) {
          if (buildingAllChecked) checkedResidentsByBuilding[building].delete(getResidentKey(resident));
          else checkedResidentsByBuilding[building].add(getResidentKey(resident));
        }
        persistCheckedResidents();
        renderResidentChecklist();
      });
      panel.append(buildingBulkButton);

      const floorContainer = document.createElement("div");
      floorContainer.className = "resident-floor-container";
      for (let floor = 2; floor <= 8; floor += 1) {
        const floorResidents = buildingResidents.filter((resident) =>
          getResidentFloor(resident) === floor);
        if (!floorResidents.length) continue;

        const floorPanel = document.createElement("details");
        floorPanel.className = "resident-floor-checklist";
        if (query) floorPanel.open = true;
        const floorSummary = document.createElement("summary");
        const floorCheckedCount = floorResidents.filter((resident) =>
          checkedResidentsByBuilding[building].has(getResidentKey(resident))).length;
        floorSummary.textContent = `Lantai ${floor} — ${floorCheckedCount}/${floorResidents.length} dicentang`;
        floorPanel.append(floorSummary);

        const floorBulkButton = document.createElement("button");
        floorBulkButton.type = "button";
        floorBulkButton.className = "resident-bulk-button";
        const floorAllChecked = floorResidents.every((resident) =>
          checkedResidentsByBuilding[building].has(getResidentKey(resident)));
        floorBulkButton.textContent = floorAllChecked
          ? `Batalkan semua lantai ${floor}`
          : `Pilih semua lantai ${floor}`;
        floorBulkButton.addEventListener("click", () => {
          for (const resident of floorResidents) {
            if (floorAllChecked) checkedResidentsByBuilding[building].delete(getResidentKey(resident));
            else checkedResidentsByBuilding[building].add(getResidentKey(resident));
          }
          persistCheckedResidents();
          renderResidentChecklist();
        });
        floorPanel.append(floorBulkButton);

        const roomContainer = document.createElement("div");
        roomContainer.className = "resident-room-container";
        const rooms = new Map();
        for (const resident of floorResidents) {
          const roomNumber = resident.room.match(/\d+/g)?.pop() || resident.room;
          if (!rooms.has(roomNumber)) rooms.set(roomNumber, []);
          rooms.get(roomNumber).push(resident);
        }

        for (const [roomNumber, roomResidents] of [...rooms.entries()].sort((first, second) =>
          Number(first[0]) - Number(second[0]))) {
          const roomPanel = document.createElement("details");
          roomPanel.className = "resident-room-checklist";
          if (query) roomPanel.open = true;
          const roomSummary = document.createElement("summary");
          const roomCheckedCount = roomResidents.filter((resident) =>
            checkedResidentsByBuilding[building].has(getResidentKey(resident))).length;
          roomSummary.textContent = `Kamar ${roomNumber} — ${roomCheckedCount}/${roomResidents.length}`;
          roomPanel.append(roomSummary);

          const roomBulkButton = document.createElement("button");
          roomBulkButton.type = "button";
          roomBulkButton.className = "resident-bulk-button resident-room-bulk";
          const roomAllChecked = roomResidents.every((resident) =>
            checkedResidentsByBuilding[building].has(getResidentKey(resident)));
          roomBulkButton.textContent = roomAllChecked ? "Batalkan semua" : "Pilih semua";
          roomBulkButton.addEventListener("click", () => {
            for (const resident of roomResidents) {
              if (roomAllChecked) checkedResidentsByBuilding[building].delete(getResidentKey(resident));
              else checkedResidentsByBuilding[building].add(getResidentKey(resident));
            }
            persistCheckedResidents();
            renderResidentChecklist();
          });
          roomPanel.append(roomBulkButton);

          const list = document.createElement("div");
          list.className = "resident-checklist-list";
          for (const resident of roomResidents) {
            const key = getResidentKey(resident);
            const label = document.createElement("label");
            label.className = "resident-checklist-item";
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = checkedResidentsByBuilding[building].has(key);
            checkbox.setAttribute("aria-label", `Sudah foto: ${resident.name}, kamar ${resident.room}`);
            checkbox.addEventListener("change", () => {
              if (checkbox.checked) checkedResidentsByBuilding[building].add(key);
              else checkedResidentsByBuilding[building].delete(key);
              persistCheckedResidents();
              renderResidentChecklist();
            });
            const text = document.createElement("span");
            text.textContent = resident.name;
            label.append(checkbox, text);
            list.append(label);
          }
          roomPanel.append(list);
          roomContainer.append(roomPanel);
        }
        floorPanel.append(roomContainer);
        floorContainer.append(floorPanel);
      }
      panel.append(floorContainer);
      ui.residentChecklist.append(panel);
    }
  }

  updateResidentChecklistStatus();
}

function getResidentBuilding(resident) {
  return /^CB(?:-|[\s\d])/i.test(resident.room.trim()) ? "CB"
    : /^DR(?:-|[\s\d])/i.test(resident.room.trim()) ? "DR"
      : "DR";
}

function normalizeResidentText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLocaleLowerCase("id-ID");
}

function markUploadedResident(photoName) {
  const uploadedName = (photoName || "").replace(/\.jpe?g$/i, "").trim();
  let fileRoom = "";
  let fileResidentName = "";
  const underscoreIndex = uploadedName.indexOf("_");
  if (underscoreIndex >= 0) {
    fileRoom = uploadedName.slice(0, underscoreIndex).match(/\d+/g)?.pop() || "";
    fileResidentName = uploadedName.slice(underscoreIndex + 1).trim();
  } else {
    fileResidentName = ui.residentName.value.trim();
  }

  const normalizedFileName = normalizeResidentText(fileResidentName);
  const selectedRoom = ui.residentRoom.value.match(/\d+/g)?.pop() || "";
  const normalizedSelectedName = normalizeResidentText(ui.residentName.value);
  const roomToMatch = fileRoom || selectedRoom;
  const nameToMatch = normalizedFileName || normalizedSelectedName;
  if (!nameToMatch) return;

  const resident = residentRecords.find((record) => {
    if (normalizeResidentText(record.name) !== nameToMatch) return false;
    if (!roomToMatch) return true;
    const recordRoom = record.room.match(/\d+/g)?.pop() || "";
    return recordRoom === roomToMatch;
  });
  if (!resident) return;
  const building = getResidentBuilding(resident);
  checkedResidentsByBuilding[building].add(getResidentKey(resident));
  persistCheckedResidents();
  renderResidentChecklist();
}

async function loadResidentRecords() {
  try {
    const uniqueResidents = new Map();
    const loadSource = async (url, sourceName, allowedBuilding) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${sourceName}: HTTP ${response.status}`);
      const rows = parseCsv(await response.text());
      const headers = rows.shift()?.map((header) =>
        header.replace(/^\uFEFF/, "").trim().toLocaleLowerCase("id-ID")) || [];
      const nameIndex = headers.findIndex((header) =>
        header === "nama mahasiswa" || headers.indexOf(header) === 0);
      const roomIndex = headers.findIndex((header) => header === "kamar");
      if (nameIndex < 0 || roomIndex < 0) {
        throw new Error(`${sourceName}: kolom nama atau kamar tidak ditemukan.`);
      }

      let previousRoom = "";
      for (const row of rows) {
        const name = row[nameIndex]?.trim() || "";
        const roomValue = row[roomIndex]?.trim() || "";
        if (roomValue) previousRoom = roomValue;
        const room = previousRoom;
        if (!name || !room) continue;
        if (allowedBuilding === "CB" && !/^CB(?:-|[\s\d])/i.test(room)) continue;
        if (allowedBuilding === "ALL" && /^DR(?:-|[\s\d])/i.test(room) === false &&
          /^CB(?:-|[\s\d])/i.test(room) === false) {
          const numericRoom = room.match(/\d+/g)?.pop();
          if (!numericRoom) continue;
        }
        if (allowedBuilding === "DR") {
          const numericRoom = room.match(/\d+/g)?.pop();
          if (!numericRoom) continue;
          previousRoom = numericRoom;
        }
        const residentRoom = allowedBuilding === "DR"
          ? previousRoom
          : room;
        if (allowedBuilding === "CB" && /^DR(?:-|[\s\d])/i.test(residentRoom)) continue;
        const normalizedRoom = /^\d+$/.test(residentRoom)
          ? residentRoom
          : residentRoom;
        const key = `${name.toLocaleLowerCase("id-ID")}\u0000${normalizedRoom.toLocaleLowerCase("id-ID")}`;
        if (!uniqueResidents.has(key)) uniqueResidents.set(key, { name, room: normalizedRoom });
      }
    };

    const errors = [];
    try {
      await loadSource(CB_RESIDENTS_CSV_URL, "Data lama CB dan DR", "ALL");
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Data lama gagal dimuat.");
    }

    for (const [key, resident] of [...uniqueResidents.entries()]) {
      if (getResidentBuilding(resident) !== "DR") continue;
      const roomNumber = resident.room.match(/\d+/g)?.pop();
      if (!roomNumber) continue;
      const roomRange = Number(roomNumber);
      if ((roomRange >= 400 && roomRange < 500)
        || (roomRange >= 500 && roomRange < 600)
        || (roomRange >= 600 && roomRange < 700)
        || (roomRange >= 800 && roomRange < 900)) {
        uniqueResidents.delete(key);
      }
    }

    for (let index = 0; index < DR_RESIDENTS_CSV_URLS.length; index += 1) {
      try {
        await loadSource(DR_RESIDENTS_CSV_URLS[index], `Data DR ${[4, 5, 8][index]}`, "DR");
      } catch (error) {
        errors.push(error instanceof Error ? error.message : `Data DR ${[4, 5, 8][index]} gagal dimuat.`);
      }
    }

    for (const [name, room] of DR6_RESIDENT_REVISIONS) {
      const normalizedName = normalizeResidentText(name);
      for (const [key, resident] of [...uniqueResidents.entries()]) {
        if (getResidentBuilding(resident) === "DR"
          && normalizeResidentText(resident.name) === normalizedName) {
          uniqueResidents.delete(key);
        }
      }
      const key = `${name.toLocaleLowerCase("id-ID")}\u0000${room}`;
      uniqueResidents.set(key, { name, room });
    }

    if (!uniqueResidents.size) {
      throw new Error(errors.join(" "));
    }
    residentRecords = [...uniqueResidents.values()].sort((first, second) =>
      first.name.localeCompare(second.name, "id") || first.room.localeCompare(second.room, "id"));
    if (!residentRecords.length) throw new Error("Tidak ada nama dan kamar yang bisa digunakan.");
    for (const resident of residentRecords) {
      const key = getResidentKey(resident);
      const legacyNameKeys = [...legacyCheckedResidents].filter((legacyKey) =>
        legacyKey.split("\u0000")[0] === resident.name.trim().toLocaleLowerCase("id-ID"));
      if (legacyCheckedResidents.has(key) || legacyNameKeys.length) {
        checkedResidentsByBuilding[getResidentBuilding(resident)].add(key);
      }
    }
    if (legacyCheckedResidents.size) {
      persistCheckedResidents();
      legacyCheckedResidents.clear();
      try {
        localStorage.removeItem(LEGACY_RESIDENT_CHECKLIST_KEY);
      } catch {
        residentChecklistStorageError = "Checklist lama tidak dapat dibersihkan dari perangkat.";
      }
    }
    renderResidentChecklist();
    ui.residentDataMessage.textContent = errors.length
      ? `Sebagian daftar siap. ${errors.join(" ")}`
      : "Daftar siap. Ketik nama atau kode kamar untuk mencari.";
    if (document.activeElement === ui.residentName || document.activeElement === ui.residentRoom) {
      showResidentSuggestions(document.activeElement);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
    ui.residentDataMessage.textContent = `Daftar spreadsheet gagal dimuat (${message}); nama dan kamar tetap bisa diisi manual.`;
    ui.residentChecklist.replaceChildren();
    ui.residentChecklistCount.textContent = "Daftar tidak tersedia";
    ui.residentChecklistStatus.textContent = `Checklist tidak tersedia karena daftar gagal dimuat. ${residentChecklistStorageError}`;
  }
}

function updateUploadAvailability() {
  ui.uploadButton.disabled = !capturedPhoto || !selectedFolder || !ui.photoName.value.trim();
}

function updateDriveConnectionUI() {
  ui.logoutDriveButton.hidden = !accessToken && !selectedFolder;
}

function updateClock() {
  const now = new Date();
  const time = formatTime(now);
  ui.clock.textContent = time;
  ui.viewfinderClock.textContent = time;
  ui.overlayTime.textContent = `${time} ${getOffsetLabel(now)}`;
  ui.overlayDate.textContent = formatDate(now);
  ui.liveDate.textContent = formatDate(now);
  ui.timezone.textContent = `${Intl.DateTimeFormat().resolvedOptions().timeZone || "Waktu lokal"} · ${getOffsetLabel(now)}`;
}

function compassDirection(degrees) {
  return ["U", "TL", "T", "TG", "S", "BD", "B", "BL"][Math.round(degrees / 45) % 8];
}

function updateHeading(degrees) {
  currentHeading = ((degrees % 360) + 360) % 360;
  const rounded = Math.round(currentHeading);
  const direction = compassDirection(currentHeading);
  ui.headingValue.textContent = String(rounded).padStart(3, "0");
  ui.headingDirection.textContent = direction;
  ui.compassDial.querySelector("i").style.transform = `rotate(${rounded}deg)`;
  ui.compassDial.setAttribute("aria-label", `Arah kompas ${rounded} derajat ${direction}`);
  ui.overlayHeading.textContent = `Kompas ${rounded}° ${direction}`;
  ui.compassMessage.textContent = "Arah dari sensor perangkat";
}

function updateLocation(position) {
  currentLocation = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: position.coords.accuracy
  };
  const { latitude, longitude, accuracy } = currentLocation;
  ui.coordinates.textContent = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
  ui.locationMessage.textContent = `Akurasi GPS sekitar ±${Math.round(accuracy)} m`;
  $("#copyCoordinates").disabled = false;
  ui.overlayCoordinates.textContent = `${latitude.toFixed(6)}, ${longitude.toFixed(6)} · ±${Math.round(accuracy)} m`;
  ui.overlayLocation.textContent = locationAddress || "Mencari nama lokasi...";
  if (!locationAddress) ui.locationName.textContent = "Mencari nama lokasi...";
  updateMap();
  requestLocationAddress();
}

function handleLocationError(error) {
  const messages = {
    1: "Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser.",
    2: "Lokasi belum tersedia. Coba pindah ke area dengan sinyal GPS lebih baik.",
    3: "GPS terlalu lama merespons. Lokasi akan dicoba lagi."
  };
  ui.locationMessage.textContent = messages[error.code] || "Tidak dapat membaca lokasi GPS.";
}

function updateMap() {
  if (osmMapVisible) {
    updateOsmFallbackMap();
    return;
  }
  if (!currentLocation || !mapInstance || !window.google?.maps) return;
  const point = { lat: currentLocation.latitude, lng: currentLocation.longitude };
  mapInstance.setCenter(point);
  mapInstance.setZoom(GPS_MAP_ZOOM);
  if (!mapMarker) {
    mapMarker = new google.maps.Marker({ map: mapInstance, position: point, title: "Lokasi saat ini" });
    accuracyCircle = new google.maps.Circle({
      map: mapInstance,
      center: point,
      radius: currentLocation.accuracy,
      strokeColor: "#56a8ff",
      strokeOpacity: 0.75,
      strokeWeight: 1,
      fillColor: "#56a8ff",
      fillOpacity: 0.12
    });
  } else {
    mapMarker.setPosition(point);
    accuracyCircle.setCenter(point);
    accuracyCircle.setRadius(currentLocation.accuracy);
  }
}

function updateOsmFallbackMap() {
  const center = currentLocation || { latitude: -2.5, longitude: 118 };
  if (lastOsmMapCenter && distanceBetween(lastOsmMapCenter, center) < 50) return;
  const latitudeSpan = 0.006;
  const longitudeSpan = latitudeSpan / Math.max(0.1, Math.cos(center.latitude * Math.PI / 180));
  const params = new URLSearchParams({
    bbox: `${center.longitude - longitudeSpan},${center.latitude - latitudeSpan},${center.longitude + longitudeSpan},${center.latitude + latitudeSpan}`,
    layer: "mapnik",
    marker: `${center.latitude},${center.longitude}`
  });
  ui.osmMap.src = `https://www.openstreetmap.org/export/embed.html?${params}`;
  lastOsmMapCenter = center;
}

function showOsmMapFallback(message) {
  if (osmMapVisible) return;
  osmMapVisible = true;
  clearTimeout(mapFallbackTimer);
  ui.map.hidden = true;
  ui.osmMap.hidden = false;
  ui.mapPlaceholder.hidden = true;
  ui.mapMessage.hidden = false;
  ui.mapMessage.textContent = message;
  updateOsmFallbackMap();
}

function distanceBetween(first, second) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latitudeDifference = radians(second.latitude - first.latitude);
  const longitudeDifference = radians(second.longitude - first.longitude);
  const value = Math.sin(latitudeDifference / 2) ** 2
    + Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude))
    * Math.sin(longitudeDifference / 2) ** 2;
  const clampedValue = Math.min(1, Math.max(0, value));
  return 6371000 * 2 * Math.atan2(Math.sqrt(clampedValue), Math.sqrt(1 - clampedValue));
}

function formatOpenStreetMapAddress(result) {
  const address = result.address || {};
  const street = [address.house_number, address.road].filter(Boolean).join(" ");
  const parts = [
    street,
    address.neighbourhood || address.suburb || address.quarter,
    address.city || address.town || address.village || address.municipality || address.county,
    address.state,
    address.postcode,
    address.country
  ].filter(Boolean);
  return [...new Set(parts)].join(", ") || result.display_name || "";
}

async function requestLocationAddress() {
  if (!currentLocation || geocodeInFlight) return;
  const now = Date.now();
  if (lastGeocodeLocation) {
    const moved = distanceBetween(lastGeocodeLocation, currentLocation);
    if (now - lastGeocodeAt < 30000 || moved < 100) return;
  }

  const requestLocation = { ...currentLocation };
  lastGeocodeLocation = requestLocation;
  lastGeocodeAt = now;
  geocodeInFlight = true;
  if (!locationAddress) ui.locationName.textContent = "Mencari nama lokasi...";

  const query = new URLSearchParams({
    format: "jsonv2",
    lat: String(requestLocation.latitude),
    lon: String(requestLocation.longitude),
    zoom: "18",
    addressdetails: "1"
  });
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${query}`, {
      headers: { "Accept-Language": "id" }
    });
    if (!response.ok) throw new Error(`Layanan nama lokasi merespons HTTP ${response.status}.`);
    const result = await response.json();
    if (distanceBetween(requestLocation, currentLocation) > 250) return;

    locationAddress = formatOpenStreetMapAddress(result);
    if (!locationAddress) throw new Error("Nama tempat tidak tersedia untuk koordinat ini.");
    ui.locationName.textContent = locationAddress;
    ui.overlayLocation.textContent = locationAddress;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nama lokasi tidak tersedia.";
    ui.locationName.textContent = "Nama lokasi tidak tersedia";
    ui.overlayLocation.textContent = "Nama lokasi tidak tersedia";
    ui.locationMessage.textContent = `${message} Koordinat GPS tetap tersedia.`;
  } finally {
    geocodeInFlight = false;
  }
}

function initializeMap() {
  if (!window.google?.maps || osmMapVisible) return;
  const center = currentLocation
    ? { lat: currentLocation.latitude, lng: currentLocation.longitude }
    : { lat: -2.5, lng: 118 };
  mapInstance = new google.maps.Map(ui.map, {
    center,
    zoom: currentLocation ? GPS_MAP_ZOOM : 4,
    disableDefaultUI: true,
    zoomControl: true,
    clickableIcons: false,
    gestureHandling: "cooperative",
    styles: [
      { elementType: "geometry", stylers: [{ color: "#17263d" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#a8c0de" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#17263d" }] },
      { featureType: "road", elementType: "geometry", stylers: [{ color: "#304b70" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#102f55" }] }
    ]
  });
  ui.mapPlaceholder.hidden = true;
  ui.mapMessage.hidden = true;
  updateMap();
  requestLocationAddress();
  clearTimeout(mapFallbackTimer);
  mapFallbackTimer = setTimeout(() => {
    showOsmMapFallback("Google Maps tidak memuat peta; menampilkan OpenStreetMap.");
  }, 8000);
  google.maps.event.addListenerOnce(mapInstance, "tilesloaded", () => {
    if (ui.map.querySelector(".gm-err-container")) {
      showOsmMapFallback("Google Maps API atau kuota bermasalah; menampilkan OpenStreetMap.");
    } else {
      clearTimeout(mapFallbackTimer);
    }
  });
}

window.initTimestampMap = initializeMap;
window.gm_authFailure = () => {
  showOsmMapFallback("Google Maps menolak akses API; menampilkan OpenStreetMap.");
};

function loadMaps() {
  if (!config.googleMapsApiKey) {
    showOsmMapFallback("Google Maps API key belum diatur; menampilkan OpenStreetMap.");
    return Promise.resolve(false);
  }
  if (window.google?.maps) {
    initializeMap();
    return Promise.resolve(true);
  }
  if (!mapsScriptPromise) {
    mapsScriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.googleMapsApiKey)}&callback=initTimestampMap&loading=async`;
      script.async = true;
      mapFallbackTimer = setTimeout(() => {
        showOsmMapFallback("Google Maps tidak merespons; menampilkan OpenStreetMap.");
        resolve(false);
      }, 10000);
      script.onerror = () => {
        showOsmMapFallback("Google Maps gagal dimuat; menampilkan OpenStreetMap.");
        resolve(false);
      };
      window.initTimestampMap = () => {
        if (osmMapVisible) {
          resolve(false);
          return;
        }
        try {
          initializeMap();
          resolve(true);
        } catch (error) {
          const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
          showOsmMapFallback(`Google Maps gagal (${message}); menampilkan OpenStreetMap.`);
          resolve(false);
        }
      };
      document.head.appendChild(script);
    });
  }
  return mapsScriptPromise;
}

function handleOrientation(event) {
  let heading = Number.isFinite(event.webkitCompassHeading) ? event.webkitCompassHeading : null;
  if (heading === null && event.absolute === true && Number.isFinite(event.alpha)) {
    const screenAngle = window.screen.orientation?.angle || 0;
    heading = 360 - event.alpha + screenAngle;
  }
  if (heading !== null) updateHeading(heading);
}

async function requestOrientationPermission() {
  const orientationEvent = window.DeviceOrientationEvent;
  if (typeof orientationEvent?.requestPermission === "function") {
    const result = await orientationEvent.requestPermission();
    if (result !== "granted") throw new Error("Izin sensor kompas ditolak.");
  }
  window.addEventListener("deviceorientationabsolute", handleOrientation, true);
  window.addEventListener("deviceorientation", handleOrientation, true);
}

function startLocation() {
  if (!navigator.geolocation) {
    ui.locationMessage.textContent = "Browser ini tidak mendukung GPS.";
    return;
  }
  if (geolocationWatch !== null) navigator.geolocation.clearWatch(geolocationWatch);
  ui.locationMessage.textContent = "Mengambil lokasi GPS...";
  geolocationWatch = navigator.geolocation.watchPosition(updateLocation, handleLocationError, {
    enableHighAccuracy: true,
    maximumAge: 2000,
    timeout: 20000
  });
}

async function startCamera() {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    ui.cameraMessage.textContent = "Kamera perlu HTTPS atau localhost. Buka melalui domain Vercel atau server lokal.";
    return;
  }

  ui.cameraMessage.textContent = "Meminta izin kamera...";
  $("#startCameraButton").disabled = true;
  const orientationPermission = requestOrientationPermission();
  orientationPermission.catch((error) => {
    ui.compassMessage.textContent = error.message || "Sensor kompas tidak tersedia di perangkat ini.";
  });

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: cameraFacingMode } }
    });
    ui.video.srcObject = cameraStream;
    await ui.video.play();
    setCameraPreviewOrientation();
    ui.placeholder.hidden = true;
    ui.video.hidden = false;
    ui.captureButton.disabled = false;
    $("#startCameraButton").hidden = true;
    ui.switchCameraButton.hidden = false;
    ui.cameraStatus.textContent = "KAMERA AKTIF";
    ui.statusDot.classList.add("active");
    ui.cameraMessage.textContent = `Kamera ${cameraFacingMode === "user" ? "depan" : "belakang"} aktif.`;
    startLocation();
    loadMaps().catch((error) => {
      const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      showOsmMapFallback(`Google Maps gagal (${message}); menampilkan OpenStreetMap.`);
    });
  } catch (error) {
    ui.cameraMessage.textContent = error.name === "NotAllowedError"
      ? "Izin kamera ditolak. Izinkan kamera di browser lalu coba lagi."
      : error.name === "NotFoundError"
        ? "Kamera tidak ditemukan pada perangkat ini."
        : `Kamera gagal dibuka: ${error.message || "periksa izin perangkat."}`;
  } finally {
    $("#startCameraButton").disabled = false;
  }
}

function setCameraPreviewOrientation() {
  const isFrontCamera = cameraFacingMode === "user";
  ui.video.classList.toggle("front-camera-corrected", isFrontCamera && !isFrontCameraMirrored);
  if (!ui.mirrorCameraButton) return;
  ui.mirrorCameraButton.hidden = !isFrontCamera;
  ui.mirrorCameraButton.textContent = `Mirror: ${isFrontCameraMirrored ? "Aktif" : "Mati"}`;
  ui.mirrorCameraButton.setAttribute("aria-label", `${isFrontCameraMirrored ? "Matikan" : "Aktifkan"} mirror kamera depan`);
  ui.mirrorCameraButton.setAttribute("aria-pressed", String(isFrontCameraMirrored));
}

function toggleFrontCameraMirror() {
  if (cameraFacingMode !== "user") return;
  isFrontCameraMirrored = !isFrontCameraMirrored;
  setCameraPreviewOrientation();
  ui.cameraMessage.textContent = `Mirror kamera depan ${isFrontCameraMirrored ? "aktif" : "mati"}.`;
}

async function switchCamera() {
  if (!cameraStream || ui.switchCameraButton.disabled) return;

  const previousFacingMode = cameraFacingMode;
  const nextFacingMode = previousFacingMode === "environment" ? "user" : "environment";
  cameraStream.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  ui.switchCameraButton.disabled = true;
  ui.captureButton.disabled = true;
  ui.cameraMessage.textContent = `Mengaktifkan kamera ${nextFacingMode === "user" ? "depan" : "belakang"}...`;

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { exact: nextFacingMode } }
    });
    ui.video.srcObject = cameraStream;
    await ui.video.play();
    cameraFacingMode = nextFacingMode;
    setCameraPreviewOrientation();
    ui.captureButton.disabled = false;
    ui.cameraMessage.textContent = `Kamera ${cameraFacingMode === "user" ? "depan" : "belakang"} aktif.`;
  } catch (error) {
    if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: previousFacingMode } }
      });
      ui.video.srcObject = cameraStream;
      await ui.video.play();
      setCameraPreviewOrientation();
      ui.captureButton.disabled = false;
      ui.cameraMessage.textContent = `Kamera ${previousFacingMode === "user" ? "depan" : "belakang"} tetap aktif. Kamera lain tidak tersedia di perangkat ini.`;
    } catch (restoreError) {
      ui.video.srcObject = null;
      ui.video.hidden = true;
      ui.placeholder.hidden = false;
      ui.captureButton.disabled = true;
      ui.switchCameraButton.hidden = true;
      if (ui.mirrorCameraButton) ui.mirrorCameraButton.hidden = true;
      $("#startCameraButton").hidden = false;
      ui.cameraStatus.textContent = "KAMERA TIDAK AKTIF";
      ui.statusDot.classList.remove("active");
      ui.cameraMessage.textContent = `Kamera gagal dipulihkan: ${restoreError.message || "coba aktifkan kembali kamera."}`;
    }
    if (cameraStream) {
      ui.cameraMessage.textContent = `Kamera ${previousFacingMode === "user" ? "depan" : "belakang"} tetap aktif. Tidak bisa beralih: ${error.message || "kamera lain tidak tersedia."}`;
    }
  } finally {
    ui.switchCameraButton.disabled = false;
  }
}

function drawWatermark(context, width, height, date) {
  const scale = Math.max(0.65, width / 640);
  const pad = Math.round(13 * scale);
  const lineHeight = Math.round(18 * scale);
  const panelHeight = lineHeight * 5 + pad * 2;
  const gradient = context.createLinearGradient(0, height - panelHeight - 15 * scale, 0, height);
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(0.25, "rgba(0,0,0,.68)");
  gradient.addColorStop(1, "rgba(0,0,0,.84)");
  context.fillStyle = gradient;
  context.fillRect(0, height - panelHeight - 15 * scale, width, panelHeight + 15 * scale);
  const leftX = pad;
  const rightX = width - pad;
  const labelY = height - pad - lineHeight * 4;
  const addressFirstY = height - pad - lineHeight * 3;
  const addressSecondY = height - pad - lineHeight * 2;
  const coordinatesY = height - pad - lineHeight;
  const bottomY = height - pad;
  const leftWidth = width * 0.61;
  const rightWidth = width * 0.36;
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.fillStyle = "#8dffce";
  context.font = `700 ${Math.round(10 * scale)}px Arial, sans-serif`;
  context.fillText("LOKASI GPS · © OpenStreetMap contributors", leftX, labelY, leftWidth);
  context.fillStyle = "#ffffff";
  context.font = `500 ${Math.round(12 * scale)}px Arial, sans-serif`;
  const address = locationAddress || "Nama lokasi belum tersedia";
  const addressLines = [];
  let line = "";
  for (const word of address.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > leftWidth) {
      addressLines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) addressLines.push(line);
  if (addressLines.length > 2) {
    addressLines.length = 2;
    let lastLine = addressLines[1];
    while (lastLine && context.measureText(`${lastLine}…`).width > leftWidth) {
      lastLine = lastLine.slice(0, -1);
    }
    addressLines[1] = `${lastLine.trimEnd()}…`;
  }
  context.fillText(addressLines[0] || "", leftX, addressFirstY, leftWidth);
  context.fillText(addressLines[1] || "", leftX, addressSecondY, leftWidth);
  context.fillStyle = "#ffffff";
  context.font = `${Math.round(10 * scale)}px Arial, sans-serif`;
  context.fillText(
    currentLocation
      ? `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}`
      : "Lokasi belum tersedia",
    leftX,
    coordinatesY,
    leftWidth
  );
  const compassText = currentHeading === null
    ? "Kompas tidak tersedia"
    : `Kompas ${Math.round(currentHeading)}° ${compassDirection(currentHeading)}`;
  context.fillStyle = "rgba(255,255,255,.82)";
  context.font = `${Math.round(10 * scale)}px Arial, sans-serif`;
  context.fillText(currentLocation ? `Akurasi ±${Math.round(currentLocation.accuracy)} m · ${compassText}` : compassText, leftX, bottomY, leftWidth);
  context.textAlign = "right";
  context.fillStyle = "#ffffff";
  context.font = `600 ${Math.round(16 * scale)}px Arial, sans-serif`;
  context.fillText(`${formatTime(date)} ${getOffsetLabel(date)}`, rightX, coordinatesY, rightWidth);
  context.fillStyle = "rgba(255,255,255,.86)";
  context.font = `${Math.round(11 * scale)}px Arial, sans-serif`;
  context.fillText(formatDate(date), rightX, bottomY, rightWidth);
}

function createPhotoBlob() {
  return new Promise((resolve, reject) => {
    ui.canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Foto tidak dapat diproses oleh browser."));
    }, "image/jpeg", 0.92);
  });
}

async function capturePhoto() {
  if (!cameraStream || !ui.video.videoWidth) {
    ui.cameraMessage.textContent = "Tunggu sampai tampilan kamera siap, lalu coba lagi.";
    return;
  }
  const now = new Date();
  const width = ui.video.videoWidth;
  const height = ui.video.videoHeight;
  ui.canvas.width = width;
  ui.canvas.height = height;
  const context = ui.canvas.getContext("2d");
  const shouldUnmirrorPhoto = cameraFacingMode === "user" && !isFrontCameraMirrored;
  context.setTransform(shouldUnmirrorPhoto ? -1 : 1, 0, 0, 1, shouldUnmirrorPhoto ? width : 0, 0);
  context.drawImage(ui.video, 0, 0, width, height);
  context.setTransform(1, 0, 0, 1, 0, 0);
  drawWatermark(context, width, height, now);
  try {
    capturedPhoto = await createPhotoBlob();
    ui.preview.src = URL.createObjectURL(capturedPhoto);
    ui.viewfinder.classList.add("photo-taken");
    ui.preview.hidden = false;
    ui.video.hidden = true;
    ui.captureButton.hidden = true;
    ui.switchCameraButton.hidden = true;
    if (ui.mirrorCameraButton) ui.mirrorCameraButton.hidden = true;
    ui.retakeButton.hidden = false;
    if (!photoNameEdited) ui.photoName.value = buildPhotoName(now);
    updateUploadAvailability();
    ui.cameraMessage.textContent = "Foto siap. Watermark waktu, kompas, dan GPS sudah tertanam.";
  } catch (error) {
    ui.cameraMessage.textContent = error.message;
  }
}

function retakePhoto() {
  if (ui.preview.src.startsWith("blob:")) URL.revokeObjectURL(ui.preview.src);
  ui.preview.removeAttribute("src");
  ui.preview.hidden = true;
  ui.viewfinder.classList.remove("photo-taken");
  ui.video.hidden = false;
  ui.captureButton.hidden = false;
  ui.switchCameraButton.hidden = false;
  setCameraPreviewOrientation();
  ui.retakeButton.hidden = true;
  capturedPhoto = null;
  updateUploadAvailability();
  ui.cameraMessage.textContent = "Kamera aktif. Ambil foto saat siap.";
}

function showDriveConfigMessage() {
  ui.driveMessage.textContent = "Isi Client ID, API key, dan Project Number Google di config.js; aktifkan Drive API dan Picker API.";
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Layanan Google gagal dimuat. Periksa koneksi internet."));
    document.head.appendChild(script);
  });
}

async function getAccessToken(prompt = "") {
  if (!prompt && accessToken && Date.now() < tokenExpiresAt - 60000) return accessToken;
  if (!window.google?.accounts?.oauth2) {
    await loadScript("https://accounts.google.com/gsi/client");
  }
  return new Promise((resolve, reject) => {
    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: config.googleClientId,
      scope: "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.appdata",
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }
        accessToken = response.access_token;
        tokenExpiresAt = Date.now() + Number(response.expires_in || 3600) * 1000;
        updateDriveConnectionUI();
        resolve(accessToken);
      },
      error_callback: (error) => reject(new Error(error.message || "Login Google dibatalkan."))
    });
    tokenClient.requestAccessToken({ prompt });
  });
}

async function loadPicker() {
  if (window.google?.picker) return;
  if (!pickerScriptPromise) {
    pickerScriptPromise = loadScript("https://apis.google.com/js/api.js").then(() => new Promise((resolve, reject) => {
      gapi.load("picker", {
        callback: resolve,
        onerror: () => reject(new Error("Google Picker gagal dimuat."))
      });
    }));
  }
  return pickerScriptPromise;
}

async function chooseDriveFolder() {
  const pickerApiKey = config.googlePickerApiKey || config.googleMapsApiKey;
  if (!config.googleClientId || !pickerApiKey || !config.googleProjectNumber) {
    ui.driveMessage.textContent = "Isi OAuth Client ID dan Project Number di config.js agar bisa membuka Drive Picker.";
    return;
  }
  ui.driveMessage.textContent = "Menghubungkan akun Google...";
  ui.chooseFolderButton.disabled = true;
  ui.uploadButton.disabled = true;
  try {
    const token = await getAccessToken();
    await loadPicker();
    const folderView = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
      .setIncludeFolders(true)
      .setSelectFolderEnabled(true)
      .setMimeTypes("application/vnd.google-apps.folder");
    const picker = new google.picker.PickerBuilder()
      .addView(folderView)
      .setOAuthToken(token)
      .setDeveloperKey(pickerApiKey)
      .setAppId(config.googleProjectNumber)
      .setOrigin(`${window.location.protocol}//${window.location.host}`)
      .setTitle("Pilih folder Google Drive")
      .setCallback((data) => {
        if (data.action === google.picker.Action.PICKED) {
          selectedFolder = { id: data.docs[0].id, name: data.docs[0].name };
          try {
            localStorage.setItem("timestamp-drive-folder", JSON.stringify(selectedFolder));
          } catch {
            ui.driveMessage.textContent = "Folder dipilih, tetapi browser tidak dapat menyimpannya untuk kunjungan berikutnya.";
          }
          ui.driveFolderText.textContent = selectedFolder.name;
          updateUploadAvailability();
          if (capturedPhoto) ui.driveMessage.textContent = "Folder dipilih. Foto siap diupload.";
        } else if (data.action === google.picker.Action.CANCEL) {
          ui.driveMessage.textContent = "Pemilihan folder dibatalkan.";
        }
      })
      .build();
    picker.setVisible(true);
  } catch (error) {
    ui.driveMessage.textContent = `Google Drive tidak dapat dibuka: ${error.message}`;
  } finally {
    ui.chooseFolderButton.disabled = false;
    updateUploadAvailability();
  }
}

async function uploadPhoto() {
  if (!capturedPhoto || !selectedFolder) return;
  const name = ui.photoName.value.trim().replace(/\.jpe?g$/i, "");
  if (!name) {
    ui.driveMessage.textContent = "Isi nama foto sebelum mengunggah.";
    ui.photoName.focus();
    updateUploadAvailability();
    return;
  }
  ui.uploadButton.disabled = true;
  ui.photoName.disabled = true;
  ui.chooseFolderButton.disabled = true;
  ui.driveMessage.textContent = "Mengunggah foto ke Google Drive...";
  try {
    const token = await getAccessToken();
    const boundary = `timestamp_${Date.now()}`;
    const metadata = {
      name: `${name}.jpg`,
      mimeType: "image/jpeg",
      parents: [selectedFolder.id]
    };
    const body = new Blob([
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`,
      JSON.stringify(metadata),
      `\r\n--${boundary}\r\nContent-Type: image/jpeg\r\n\r\n`,
      capturedPhoto,
      `\r\n--${boundary}--`
    ]);
    const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || `Upload gagal (HTTP ${response.status}).`);
    ui.driveMessage.textContent = `Foto berhasil disimpan di “${selectedFolder.name}”.`;
    showToast("Foto berhasil diupload ke Google Drive");
    markUploadedResident(name);
    ui.residentName.value = "";
    ui.residentRoom.value = "";
    ui.photoName.value = "";
    photoNameEdited = false;
  } catch (error) {
    ui.driveMessage.textContent = `Upload gagal: ${error.message}`;
  } finally {
    ui.photoName.disabled = false;
    ui.chooseFolderButton.disabled = false;
    updateUploadAvailability();
  }
}

async function disconnectDrive() {
  ui.logoutDriveButton.disabled = true;
  ui.drivePermissionsLink.hidden = true;
  ui.chooseFolderButton.disabled = true;
  ui.uploadButton.disabled = true;
  ui.driveMessage.textContent = "Memutus akses Google Drive...";
  let revokeError = null;

  try {
    const token = await getAccessToken();
    await new Promise((resolve, reject) => {
      google.accounts.oauth2.revoke(token, (response) => {
        if (response?.successful || response?.error === "invalid_token") {
          resolve();
        } else {
          reject(new Error(response?.error_description || response?.error || "Google tidak mengonfirmasi pencabutan akses."));
        }
      });
    });
  } catch (error) {
    revokeError = error instanceof Error ? error.message : "Pencabutan akses gagal.";
  } finally {
    accessToken = null;
    tokenExpiresAt = 0;
    selectedFolder = null;
    ui.driveFolderText.textContent = "Pilih folder untuk menyimpan foto.";
    ui.logoutDriveButton.hidden = true;
    ui.logoutDriveButton.disabled = false;
    ui.chooseFolderButton.disabled = false;
    updateUploadAvailability();
    try {
      localStorage.removeItem("timestamp-drive-folder");
    } catch {
      revokeError = revokeError || "Browser tidak dapat menghapus folder tersimpan dari perangkat.";
    }

    if (revokeError) {
      ui.driveMessage.textContent = `Folder dilepas dari perangkat, tetapi akses Google mungkin belum dicabut: ${revokeError}`;
      ui.drivePermissionsLink.hidden = false;
    } else {
      ui.driveMessage.textContent = "Akses aplikasi ke Google Drive sudah dicabut. Login lagi untuk menghubungkan kembali.";
    }
  }
}

function restoreFolder() {
  if (selectedFolder?.id && selectedFolder?.name) {
    ui.driveFolderText.textContent = selectedFolder.name;
    ui.driveMessage.textContent = "Folder tersimpan di perangkat ini.";
    updateDriveConnectionUI();
  } else {
    selectedFolder = null;
  }
}

$("#startCameraButton").addEventListener("click", startCamera);
ui.captureButton.addEventListener("click", capturePhoto);
ui.switchCameraButton.addEventListener("click", switchCamera);
if (ui.mirrorCameraButton) {
  ui.mirrorCameraButton.addEventListener("click", toggleFrontCameraMirror);
}
ui.retakeButton.addEventListener("click", retakePhoto);
ui.chooseFolderButton.addEventListener("click", chooseDriveFolder);
ui.uploadButton.addEventListener("click", uploadPhoto);
ui.logoutDriveButton.addEventListener("click", disconnectDrive);
ui.syncChecklistButton.addEventListener("click", syncChecklistAccount);
ui.exportChecklistButton.addEventListener("click", exportChecklist);
ui.importChecklistButton.addEventListener("click", importChecklistFile);
ui.importChecklistFile.addEventListener("change", (event) =>
  applyImportedChecklist(event.target.files?.[0]));
const handleResidentInput = (event) => {
  showResidentSuggestions(event.currentTarget);
  updatePhotoNameSuggestion();
};
ui.residentName.addEventListener("input", handleResidentInput);
ui.residentRoom.addEventListener("input", handleResidentInput);
ui.residentChecklistSearch.addEventListener("input", renderResidentChecklist);
for (const input of [ui.residentName, ui.residentRoom]) {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideResidentSuggestions();
    } else if (event.key === "ArrowDown" && visibleResidentSuggestions.length) {
      event.preventDefault();
      ui.residentSuggestions.querySelector("button")?.focus();
    }
  });
}
ui.residentSuggestions.addEventListener("click", (event) => {
  const option = event.target.closest("button[data-resident-index]");
  if (option) selectResident(Number(option.dataset.residentIndex));
});
ui.residentSuggestions.addEventListener("keydown", (event) => {
  const option = event.target.closest("button[data-resident-index]");
  if (!option) return;
  const index = Number(option.dataset.residentIndex);
  if (event.key === "ArrowDown" && index < visibleResidentSuggestions.length - 1) {
    event.preventDefault();
    ui.residentSuggestions.querySelector(`[data-resident-index="${index + 1}"]`)?.focus();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (index > 0) {
      ui.residentSuggestions.querySelector(`[data-resident-index="${index - 1}"]`)?.focus();
    } else {
      residentSearchInput?.focus();
    }
  } else if (event.key === "Escape") {
    hideResidentSuggestions();
    residentSearchInput?.focus();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!ui.residentPicker.contains(event.target)) hideResidentSuggestions();
});
ui.photoName.addEventListener("input", () => {
  photoNameEdited = true;
  updateUploadAvailability();
  if (capturedPhoto && !ui.photoName.value.trim()) {
    ui.driveMessage.textContent = "Isi nama foto sebelum mengunggah.";
  }
});
$("#copyCoordinates").addEventListener("click", async () => {
  if (!currentLocation) return;
  try {
    await navigator.clipboard.writeText(`${currentLocation.latitude}, ${currentLocation.longitude}`);
    showToast("Koordinat disalin");
  } catch {
    ui.locationMessage.textContent = "Clipboard tidak tersedia di browser ini.";
  }
});

updateClock();
setInterval(updateClock, 1000);
ui.photoName.value = buildPhotoName(new Date());
loadResidentRecords();
restoreFolder();
startLocation();
loadMaps().catch((error) => {
  const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
  showOsmMapFallback(`Google Maps gagal (${message}); menampilkan OpenStreetMap.`);
});
