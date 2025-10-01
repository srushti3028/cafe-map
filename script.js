let map;
let userMarker;
let cafeMarkers = [];
let cafesData = [];

// Initialize map
function initMap(lat, lng) {
  map = L.map("map").setView([lat, lng], 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
  }).addTo(map);

  // 🔴 Custom pulsing marker for user location
  const userIcon = L.divIcon({
    className: "leaflet-user-location"
  });

  userMarker = L.marker([lat, lng], { icon: userIcon })
    .addTo(map)
    .bindPopup("📍 You are here")
    .openPopup();
}

// Render cafes as cards + markers
function renderCafes(cafes, query = "") {
  const list = document.getElementById("cafe-list");
  list.innerHTML = "";

  // Remove old markers
  cafeMarkers.forEach((m) => map.removeLayer(m));
  cafeMarkers = [];

  cafes.forEach((cafe) => {
    const marker = L.marker([cafe.lat, cafe.lng]).addTo(map);

    // Popup with image + name
    marker.bindPopup(`
      <div style="text-align:center; max-width:200px;">
        <img src="${cafe.image}" alt="${cafe.name}" 
             style="width:100%; height:120px; object-fit:cover; border-radius:6px; margin-bottom:6px;">
        <p style="margin:0;"><b>${cafe.name}</b></p>
      </div>
    `);

    cafeMarkers.push(marker);

    // Highlight search matches
    const highlightedName = cafe.name.replace(
      new RegExp(query, "gi"),
      (match) => `<mark>${match}</mark>`
    );

    // Create cafe card with image
    const card = document.createElement("div");
    card.className = "cafe-card";
    card.innerHTML = `
      <img src="${cafe.image}" alt="${cafe.name}">
      <div class="cafe-card-content">
        <h3 class="cafe-name">${highlightedName}</h3>
        <button class="view-btn">View on Map</button>
      </div>
    `;

    // Button → focus on cafe
    card.querySelector(".view-btn").addEventListener("click", () => {
      map.flyTo([cafe.lat, cafe.lng], 17, { animate: true, duration: 1.5 });
      marker.openPopup();
    });

    // Hover card → bounce marker
    card.addEventListener("mouseenter", () => {
      marker.setBounceOptions({ duration: 500, height: 50 });
      marker.bounce();
    });

    list.appendChild(card);
  });
}

// Load cafe data
function loadCafes() {
  fetch("cafes.json")
    .then((res) => res.json())
    .then((data) => {
      cafesData = data.cafes;
      renderCafes(cafesData);

      // Search filter
      const searchBox = document.getElementById("search-box");
      searchBox.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = cafesData.filter((cafe) =>
          cafe.name.toLowerCase().includes(query)
        );
        renderCafes(filtered, query);
      });
    })
    .catch((err) => console.error("Error loading cafes:", err));
}

// Geolocation
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      initMap(latitude, longitude);
      loadCafes();
    },
    () => {
      console.warn("Geolocation denied, using fallback.");
      initMap(40.7128, -74.006);
      loadCafes();
    }
  );
} else {
  alert("Geolocation not supported.");
  initMap(40.7128, -74.006);
  loadCafes();
}
