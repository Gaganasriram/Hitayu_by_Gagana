// ── State ─────────────────────────────────────────────────────
let map     = null;
let markers = [];

// ── On page load ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {

    // get prediction from localStorage
    const prediction = JSON.parse(localStorage.getItem('prediction'));

    if (!prediction) {
        // no diagnosis — show prompt
        document.getElementById('no-prediction').style.display = 'block';
        return;
    }

    // show main content
    document.getElementById('main-content').style.display = 'block';

    // show disease name
    document.getElementById('disease-display').textContent =
        capitalise(prediction.disease);

    // get specialist type from FastAPI
    const specialist = await getSpecialist(prediction.disease);
    document.getElementById('specialist-display').textContent = specialist;

    // get user location and show map
    getUserLocation(specialist);
});

// ── Get specialist from FastAPI ───────────────────────────────
async function getSpecialist(disease) {
    try {
        const response = await fetch(
            `http://localhost:8000/find-specialist?disease=${encodeURIComponent(disease)}`
        );
        const data = await response.json();
        return data.specialist;
    } catch (error) {
        console.error("Specialist fetch error:", error);
        return "General Physician";
    }
}

// ── Get user's current location ───────────────────────────────
function getUserLocation(specialist) {
    if (!navigator.geolocation) {
        // geolocation not supported — use default location
        initMap(12.9716, 77.5946, specialist); // Bengaluru default
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            initMap(lat, lng, specialist);
        },
        (error) => {
            console.warn("Location access denied — using default");
            initMap(12.9716, 77.5946, specialist); // Bengaluru default
        }
    );
}

// ── Initialise Leaflet map ────────────────────────────────────
function initMap(lat, lng, specialist) {

    // create map centered on user location
    map = L.map('map').setView([lat, lng], 14);

    // add OpenStreetMap tiles (free, no API key needed)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // add user location marker
    const userIcon = L.divIcon({
        html: `<div style="
            width: 16px; height: 16px;
            background: #1D9E75;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [16, 16],
        className: ''
    });

    L.marker([lat, lng], { icon: userIcon })
        .addTo(map)
        .bindPopup('<b>📍 Your Location</b>')
        .openPopup();

    // generate nearby doctors
    const doctors = generateNearbyDoctors(lat, lng, specialist);

    // show doctors on map and sidebar
    renderDoctors(doctors);
}

// ── Generate realistic nearby doctors ────────────────────────
function generateNearbyDoctors(userLat, userLng, specialist) {

    // doctor name pools
    const firstNames = [
        'Rajesh', 'Priya', 'Suresh', 'Anita', 'Vikram',
        'Meera', 'Arun', 'Kavitha', 'Sanjay', 'Deepa'
    ];
    const lastNames = [
        'Sharma', 'Patel', 'Kumar', 'Reddy', 'Nair',
        'Iyer', 'Gupta', 'Singh', 'Rao', 'Menon'
    ];
    const hospitals = [
        'City Medical Centre',
        'Apollo Clinic',
        'Fortis Hospital',
        'Manipal Health',
        'Narayana Health',
        'Columbia Asia',
        'Sakra Hospital',
        'Baptist Hospital'
    ];

    // generate 6 doctors near user location
    const doctors = [];
    for (let i = 0; i < 6; i++) {
        // random offset within ~2km
        const latOffset = (Math.random() - 0.5) * 0.03;
        const lngOffset = (Math.random() - 0.5) * 0.03;

        const docLat = userLat + latOffset;
        const docLng = userLng + lngOffset;

        // calculate distance
        const distance = calculateDistance(userLat, userLng, docLat, docLng);

        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName  = lastNames[Math.floor(Math.random() * lastNames.length)];
        const hospital  = hospitals[Math.floor(Math.random() * hospitals.length)];
        const rating    = (4.0 + Math.random() * 1.0).toFixed(1);
        const experience = Math.floor(5 + Math.random() * 20);

        doctors.push({
            id        : i,
            name      : `Dr. ${firstName} ${lastName}`,
            specialty : specialist,
            hospital  : hospital,
            lat       : docLat,
            lng       : docLng,
            distance  : distance.toFixed(1),
            rating    : rating,
            experience: experience
        });
    }

    // sort by distance
    return doctors.sort((a, b) => a.distance - b.distance);
}

// ── Calculate distance in km ──────────────────────────────────
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R    = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a    =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng/2) * Math.sin(dLng/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ── Render doctors on map and sidebar ────────────────────────
function renderDoctors(doctors) {

    // update count
    document.getElementById('doctor-count').textContent =
        ` (${doctors.length} found)`;

    // custom doctor marker icon
    const doctorIcon = L.divIcon({
        html: `<div style="
            width: 32px; height: 32px;
            background: white;
            border: 2px solid #1D9E75;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        ">🏥</div>`,
        iconSize: [32, 32],
        className: ''
    });

    // render sidebar cards + map markers
    const listEl = document.getElementById('doctor-list');
    listEl.innerHTML = '';

    doctors.forEach((doctor, index) => {

        // add marker to map
        const marker = L.marker([doctor.lat, doctor.lng], { icon: doctorIcon })
            .addTo(map)
            .bindPopup(`
                <div style="min-width:180px">
                    <b>${doctor.name}</b><br>
                    <span style="color:#1D9E75;font-size:12px">
                        ${doctor.specialty}
                    </span><br>
                    <span style="font-size:12px;color:#888">
                        ${doctor.hospital}
                    </span><br>
                    <span style="font-size:12px">
                        ⭐ ${doctor.rating} · ${doctor.distance} km away
                    </span>
                </div>
            `);

        markers.push(marker);

        // add card to sidebar
        const card = document.createElement('div');
        card.className = 'doctor-card';
        card.innerHTML = `
            <div class="doctor-name">${doctor.name}</div>
            <div class="doctor-specialty">${doctor.specialty}</div>
            <div class="doctor-address">
                🏥 ${doctor.hospital}
            </div>
            <div class="doctor-meta">
                <span class="doctor-rating">
                    ⭐ ${doctor.rating}
                </span>
                <span style="font-size:12px;color:var(--text-muted)">
                    ${doctor.experience} yrs exp
                </span>
                <span class="doctor-distance">
                    📍 ${doctor.distance} km
                </span>
            </div>
        `;

        // click card → highlight on map
        card.addEventListener('click', () => {
            // remove active from all cards
            document.querySelectorAll('.doctor-card')
                .forEach(c => c.classList.remove('active'));

            // highlight this card
            card.classList.add('active');

            // fly to doctor on map
            map.flyTo([doctor.lat, doctor.lng], 16);
            markers[index].openPopup();
        });

        listEl.appendChild(card);
    });
}

// ── Helper ────────────────────────────────────────────────────
function capitalise(str) {
    if (!str) return '';
    return str.split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}