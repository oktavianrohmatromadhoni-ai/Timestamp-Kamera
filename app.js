const config = window.APP_CONFIG || {};
const GPS_MAP_ZOOM = 20;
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
  mapFrame: $(".map-frame"),
  headingValue: $("#headingValue"),
  headingDirection: $("#headingDirection"),
  compassDial: $("#compassDial"),
  compassMessage: $("#compassMessage"),
  coordinates: $("#coordinatesText"),
  locationName: $("#locationName"),
  locationMessage: $("#locationMessage"),
  map: $("#googleMap"),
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
let captureMapImage = null;
let captureMapRequestLocation = null;
let captureMapRequestedAt = 0;
let captureMapRequestId = 0;
let capturedPhoto = null;
let currentLocation = null;
let currentHeading = null;
let geolocationWatch = null;
let mapInstance = null;
let mapMarker = null;
let accuracyCircle = null;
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

try {
  selectedFolder = JSON.parse(localStorage.getItem("timestamp-drive-folder") || "null");
} catch {
  selectedFolder = null;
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
  updateCaptureMap();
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
      strokeColor: "#2dd4a4",
      strokeOpacity: 0.75,
      strokeWeight: 1,
      fillColor: "#2dd4a4",
      fillOpacity: 0.12
    });
  } else {
    mapMarker.setPosition(point);
    accuracyCircle.setCenter(point);
    accuracyCircle.setRadius(currentLocation.accuracy);
  }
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

function updateCaptureMap() {
  if (!currentLocation || !config.googleMapsApiKey) return;

  const now = Date.now();
  if (captureMapRequestLocation
    && now - captureMapRequestedAt < 60000
    && distanceBetween(captureMapRequestLocation, currentLocation) < 30) {
    return;
  }

  const requestLocation = { ...currentLocation };
  captureMapRequestLocation = requestLocation;
  captureMapRequestedAt = now;
  captureMapImage = null;
  const requestId = ++captureMapRequestId;
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => {
    if (requestId === captureMapRequestId) captureMapImage = image;
  };
  image.onerror = () => {
    if (requestId === captureMapRequestId) captureMapImage = null;
  };

  const params = new URLSearchParams({
    center: `${requestLocation.latitude},${requestLocation.longitude}`,
    zoom: String(GPS_MAP_ZOOM),
    size: "220x160",
    scale: "2",
    maptype: "roadmap",
    markers: `color:green|${requestLocation.latitude},${requestLocation.longitude}`,
    key: config.googleMapsApiKey
  });
  image.src = `https://maps.googleapis.com/maps/api/staticmap?${params}`;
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
  if (!window.google?.maps) return;
  const center = currentLocation
    ? { lat: currentLocation.latitude, lng: currentLocation.longitude }
    : { lat: -2.5, lng: 118 };
  mapInstance = new google.maps.Map(ui.map, {
    center,
    zoom: currentLocation ? GPS_MAP_ZOOM : 4,
    disableDefaultUI: true,
    zoomControl: false,
    clickableIcons: false,
    gestureHandling: "none",
    styles: [
      { elementType: "geometry", stylers: [{ color: "#172721" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#9bb6a8" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#172721" }] },
      { featureType: "road", elementType: "geometry", stylers: [{ color: "#31483b" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#102d30" }] }
    ]
  });
  ui.mapPlaceholder.hidden = true;
  updateMap();
  requestLocationAddress();
}

window.initTimestampMap = initializeMap;

function loadMaps() {
  if (!config.googleMapsApiKey) {
    ui.mapPlaceholder.textContent = "Tambahkan Google Maps API key di config.js untuk melihat peta.";
    return Promise.resolve(false);
  }
  if (window.google?.maps) {
    initializeMap();
    return Promise.resolve(true);
  }
  if (!mapsScriptPromise) {
    mapsScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.googleMapsApiKey)}&callback=initTimestampMap&loading=async`;
      script.async = true;
      script.onerror = () => reject(new Error("Google Maps gagal dimuat. Periksa API key dan pembatasan domain."));
      window.initTimestampMap = () => {
        initializeMap();
        resolve(true);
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
      ui.mapPlaceholder.hidden = false;
      ui.mapPlaceholder.textContent = error.message;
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

function drawViewfinderImage(context, image, element, width, height) {
  const viewfinderRect = ui.viewfinder.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();
  if (!viewfinderRect.width || !viewfinderRect.height || !elementRect.width || !elementRect.height) return;

  const scale = Math.max(viewfinderRect.width / width, viewfinderRect.height / height);
  const cropX = (width - viewfinderRect.width / scale) / 2;
  const cropY = (height - viewfinderRect.height / scale) / 2;
  const x = cropX + (elementRect.left - viewfinderRect.left) / scale;
  const y = cropY + (elementRect.top - viewfinderRect.top) / scale;
  context.drawImage(image, x, y, elementRect.width / scale, elementRect.height / scale);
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
  const hasCaptureMap = Boolean(captureMapImage);
  if (captureMapImage) {
    drawViewfinderImage(context, captureMapImage, ui.mapFrame, width, height);
  }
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
    if (!photoNameEdited) ui.photoName.value = defaultPhotoName(now);
    updateUploadAvailability();
    ui.cameraMessage.textContent = hasCaptureMap
      ? "Foto siap. Peta GPS dan watermark sudah tertanam."
      : "Foto siap. Watermark tertanam; peta GPS belum siap untuk dimasukkan.";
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
  if (accessToken && Date.now() < tokenExpiresAt - 60000) return accessToken;
  if (!window.google?.accounts?.oauth2) {
    await loadScript("https://accounts.google.com/gsi/client");
  }
  return new Promise((resolve, reject) => {
    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: config.googleClientId,
      scope: "https://www.googleapis.com/auth/drive.file",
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
  } catch (error) {
    ui.driveMessage.textContent = `Upload gagal: ${error.message}`;
  } finally {
    ui.photoName.disabled = false;
    updateUploadAvailability();
  }
}

async function disconnectDrive() {
  ui.logoutDriveButton.disabled = true;
  ui.drivePermissionsLink.hidden = true;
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
ui.photoName.value = defaultPhotoName(new Date());
restoreFolder();
startLocation();
loadMaps().catch((error) => {
  ui.mapPlaceholder.hidden = false;
  ui.mapPlaceholder.textContent = error.message;
});
