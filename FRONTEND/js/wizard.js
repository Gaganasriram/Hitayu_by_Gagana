// ── State ────────────────────────────────────────────────────
let allSymptoms      = [];   // all 377 symptoms from model
let selectedSymptoms = [];   // symptoms user picked
let currentStep      = 1;    // current wizard step
let severity         = null; // severity selected by user
let patientInfo      = {};   // name, age, gender

// ── Load symptoms from JSON ───────────────────────────────────
async function loadSymptoms() {
    try {
        const response = await fetch('../data/symptoms.json');
        allSymptoms = await response.json();
        console.log("✅ Symptoms loaded:", allSymptoms.length);
        renderChips('');  // render all chips on load
    } catch (error) {
        console.error("❌ Could not load symptoms.json:", error);
    }
}

// ── Render symptom chips based on search ─────────────────────
function renderChips(query) {
    const chipGrid = document.getElementById('chip-grid');
    if (!chipGrid) return;

    // filter symptoms matching search query
    const filtered = query.length === 0
        ? allSymptoms.slice(0, 40)   // show first 40 by default
        : allSymptoms.filter(s =>
            s.toLowerCase().includes(query.toLowerCase())
          ).slice(0, 40);            // max 40 results

    // render chips using your existing .chip CSS class
    chipGrid.innerHTML = filtered.map(symptom => `
        <div 
            class="chip ${selectedSymptoms.includes(symptom) ? 'selected' : ''}"
            onclick="toggleSymptom('${symptom.replace(/'/g, "\\'")}')"
        >
            ${symptom}
        </div>
    `).join('');

    // update selected count
    updateSelectedCount();
}

// ── Toggle symptom selected/unselected ────────────────────────
function toggleSymptom(symptom) {
    if (selectedSymptoms.includes(symptom)) {
        // remove if already selected
        selectedSymptoms = selectedSymptoms.filter(s => s !== symptom);
    } else {
        // add if not selected
        selectedSymptoms.push(symptom);
    }
    renderChips(document.getElementById('symptom-search')?.value || '');
    updateSelectedCount();
}

// ── Update selected count text ────────────────────────────────
function updateSelectedCount() {
    const counter = document.getElementById('selected-count');
    if (counter) {
        counter.textContent = selectedSymptoms.length === 0
            ? 'No symptoms selected'
            : `${selectedSymptoms.length} symptom(s) selected`;
    }
}

// ── Search symptoms as user types ─────────────────────────────
function searchSymptoms(query) {
    renderChips(query);
}

// ── Severity selection ────────────────────────────────────────
function selectSeverity(level) {
    severity = level;

    // update UI — use your existing .sev-btn.selected CSS class
    document.querySelectorAll('.sev-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    document.getElementById(`sev-${level}`).classList.add('selected');

    // show feedback text
    const feedback = {
        1: "Mild — symptoms are manageable",
        2: "Mild-Moderate — noticeable but bearable",
        3: "Moderate — affecting daily activities",
        4: "Moderate-Severe — significant discomfort",
        5: "Severe — needs immediate attention"
    };
    const feedbackEl = document.getElementById('sev-feedback');
    if (feedbackEl) feedbackEl.textContent = feedback[level];
}

// ── Step navigation ───────────────────────────────────────────
function goToStep(step) {

    // validate before moving forward
    if (step > currentStep) {
        if (currentStep === 1) {
            // collect patient info from step 1
            patientInfo.name   = document.getElementById('patient-name')?.value || '';
            patientInfo.age    = document.getElementById('patient-age')?.value  || '';
            patientInfo.gender = document.getElementById('patient-gender')?.value || '';
        }
        if (currentStep === 2 && selectedSymptoms.length === 0) {
            alert("Please select at least one symptom!");
            return;
        }
        if (currentStep === 3 && !severity) {
            alert("Please select a severity level!");
            return;
        }
    }

    // hide current step
    document.querySelector(`.step-content[data-step="${currentStep}"]`)
        ?.classList.remove('active');
    document.querySelector(`.step-item[data-step="${currentStep}"]`)
        ?.classList.remove('active');
    document.querySelector(`.step-item[data-step="${currentStep}"]`)
        ?.classList.add('done');
    document.querySelector(`.step-line[data-after="${currentStep}"]`)
        ?.classList.add('done');

    // show new step
    currentStep = step;
    document.querySelector(`.step-content[data-step="${currentStep}"]`)
        ?.classList.add('active');
    document.querySelector(`.step-item[data-step="${currentStep}"]`)
        ?.classList.add('active');

    // update step counter
    const counter = document.querySelector('.step-counter');
    if (counter) counter.textContent = `Step ${currentStep} of 4`;

    // if step 4 — show review summary
    if (currentStep === 4) renderReview();
}

// ── Render review summary ─────────────────────────────────────
function renderReview() {
    // show patient info
    const nameEl = document.getElementById('review-name');
    const ageEl  = document.getElementById('review-age');
    const genEl  = document.getElementById('review-gender');
    if (nameEl) nameEl.textContent = patientInfo.name   || 'Not provided';
    if (ageEl)  ageEl.textContent  = patientInfo.age    || 'Not provided';
    if (genEl)  genEl.textContent  = patientInfo.gender || 'Not provided';

    // show selected symptoms
    const symEl = document.getElementById('review-symptoms');
    if (symEl) {
        symEl.innerHTML = selectedSymptoms.map(s =>
            `<span class="chip selected">${s}</span>`
        ).join('');
    }

    // show severity
    const sevEl = document.getElementById('review-severity');
    if (sevEl) sevEl.textContent = severity ? `${severity} / 5` : 'Not selected';
}

// ── Submit to FastAPI ─────────────────────────────────────────
async function submitDiagnosis() {
    if (selectedSymptoms.length === 0) {
        alert("Please select at least one symptom!");
        return;
    }

    // show loading state
    const btn = document.getElementById('submit-btn');
    if (btn) {
        btn.textContent  = 'Analysing...';
        btn.disabled     = true;
    }

    try {
        // send symptoms to FastAPI
        const response = await fetch('http://localhost:8000/predict', {
            method : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body   : JSON.stringify({ symptoms: selectedSymptoms })  
        });

        const result = await response.json();
        console.log("✅ Prediction:", result);

        // save to localStorage for result.html to use
        localStorage.setItem('prediction',  JSON.stringify(result));
        localStorage.setItem('symptoms',    JSON.stringify(selectedSymptoms));
        localStorage.setItem('severity',    severity);
        localStorage.setItem('patientInfo', JSON.stringify(patientInfo));

        // redirect to result page
        window.location.href = 'result.html';

    } catch (error) {
        console.error("❌ API Error:", error);
        alert("Could not connect to API. Make sure FastAPI is running on port 8000!");
        if (btn) {
            btn.textContent = 'Submit for Diagnosis';
            btn.disabled    = false;
        }
    }
}

// ── Start on page load ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadSymptoms();

    // activate first step
    document.querySelector('.step-content[data-step="1"]')?.classList.add('active');
    document.querySelector('.step-item[data-step="1"]')?.classList.add('active');
});