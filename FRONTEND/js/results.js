// ── Load everything when page opens ──────────────────────────
document.addEventListener('DOMContentLoaded', async () => {

    // get prediction from localStorage
    // wizard.js saved this before redirecting here
    const prediction  = JSON.parse(localStorage.getItem('prediction'));
    const symptoms    = JSON.parse(localStorage.getItem('symptoms'));

    // if no prediction found — send back to wizard
    if (!prediction || !symptoms) {
        alert("No diagnosis found. Please complete the symptom checker first.");
        window.location.href = 'symptom-wizard.html';
        return;
    }

    // show disease name
    document.getElementById('disease-name').textContent =
        capitalise(prediction.disease);

    // show confidence percentage
    document.getElementById('confidence-text').textContent =
        (prediction.confidence * 100).toFixed(1) + '% confidence';

    // show symptoms as tags
    document.getElementById('symptoms-list').innerHTML =
        symptoms.map(s =>
            `<span class="symptom-tag">${s}</span>`
        ).join('');

    // fetch medicines from FastAPI
    await loadMedicines(prediction.disease);

    // fetch specialist from FastAPI
    await loadSpecialist(prediction.disease);

    // hide loading, show results
    document.getElementById('loading-state').style.display  = 'none';
    document.getElementById('result-content').style.display = 'block';
});

// ── Fetch medicine recommendations ───────────────────────────
async function loadMedicines(disease) {
    try {
        const response = await fetch('http://localhost:8000/recommend-medicine', {
            method : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body   : JSON.stringify({ disease: disease })
        });

        const data = await response.json();

        // show medicines
        document.getElementById('medicines-list').innerHTML =
            data.medicines.map(m => `<li>${m}</li>`).join('');

        // show precautions
        document.getElementById('precautions-list').innerHTML =
            data.precautions.map(p => `<li>${p}</li>`).join('');

    } catch (error) {
        console.error("❌ Medicine fetch error:", error);
        document.getElementById('medicines-list').innerHTML =
            '<li>Could not load medicines — please consult a doctor</li>';
        document.getElementById('precautions-list').innerHTML =
            '<li>Could not load precautions — please consult a doctor</li>';
    }
}

// ── Fetch specialist type ─────────────────────────────────────
async function loadSpecialist(disease) {
    try {
        const response = await fetch(
            `http://localhost:8000/find-specialist?disease=${encodeURIComponent(disease)}`
        );

        const data = await response.json();

        document.getElementById('specialist-type').textContent =
            data.specialist;

    } catch (error) {
        console.error("❌ Specialist fetch error:", error);
        document.getElementById('specialist-type').textContent =
            'General Physician';
    }
}

// ── Helper — capitalise first letter of each word ─────────────
function capitalise(str) {
    return str
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}