// const longitude = coordinates[0];
// const latitude = coordinates[1];

// const map = L.map("map").setView([latitude, longitude], 13);

// L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
//     maxZoom: 19,
//     attribution: "&copy; OpenStreetMap contributors"
// }).addTo(map);

// L.marker([latitude, longitude])
//     .addTo(map)
//     .bindPopup(listingLocation)
//     .openPopup();


// Wanderlust — listing show-page map.
// `coordinates` and `listingLocation` are injected inline before this file loads.
// coordinates is stored as GeoJSON order: [longitude, latitude].
document.addEventListener("DOMContentLoaded", () => {
    const mapEl = document.getElementById("map");
    if (!mapEl) return; // map isn't on this page

    const hasCoords =
        typeof coordinates !== "undefined" &&
        Array.isArray(coordinates) &&
        coordinates.length === 2 &&
        Number.isFinite(coordinates[0]) &&
        Number.isFinite(coordinates[1]);

    if (!hasCoords) {
        // No/invalid location data — show a clean fallback instead of a blank/broken map box.
        mapEl.outerHTML =
            '<div class="wl-map-fallback">' +
            '<i class="fa-solid fa-map-location-dot"></i>' +
            "<span>Exact location isn't available for this stay yet.</span>" +
            "</div>";
        return;
    }

    const longitude = coordinates[0];
    const latitude = coordinates[1];
    const popupLabel =
        typeof listingLocation !== "undefined" && listingLocation ? listingLocation : "Listing location";

    const map = L.map("map", {
        scrollWheelZoom: false,
    }).setView([latitude, longitude], 13);

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(map);

    const wlIcon = L.divIcon({
        className: "",
        html: '<div class="wl-map-marker"><i class="fa-solid fa-location-pin"></i></div>',
        iconSize: [34, 34],
        iconAnchor: [17, 32],
        popupAnchor: [0, -30],
    });

    L.marker([latitude, longitude], { icon: wlIcon })
        .addTo(map)
        .bindPopup(popupLabel)
        .openPopup();

    // Re-enable scroll zoom only once the user has intentionally focused the map,
    // so an ordinary page scroll never gets trapped inside it.
    map.on("focus", () => map.scrollWheelZoom.enable());
    map.on("blur", () => map.scrollWheelZoom.disable());

    // Leaflet sometimes renders grey tiles if the container's size changes
    // right after load (common with animated/reveal layouts) — fix that up.
    setTimeout(() => map.invalidateSize(), 250);
});