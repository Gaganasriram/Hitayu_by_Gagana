#Handles the GET /find-specialist endpoint. It takes the disease name and returns the type of specialist the patient should visit. This feeds directly into your specialist-map.html Leaflet.js map.
from fastapi import APIRouter

router = APIRouter()

# maps disease to specialist type
specialist_db = {
    "malaria"          : "Infectious Disease Specialist",
    "dengue"           : "Infectious Disease Specialist",
    "pneumonia"        : "Pulmonologist",
    "diabetes"         : "Endocrinologist",
    "hypertension"     : "Cardiologist",
    "migraine"         : "Neurologist",
    "tuberculosis"     : "Pulmonologist",
    "jaundice"         : "Gastroenterologist",
    "arthritis"        : "Rheumatologist",
    "heart attack"     : "Cardiologist",
    "typhoid"          : "Infectious Disease Specialist",
    "chicken pox"      : "Dermatologist",
    "urinary tract infection": "Urologist",
    "anaemia"          : "Hematologist",
    "gastroenteritis"  : "Gastroenterologist"
    # add more as needed
}

@router.get("/find-specialist")
def find_specialist(disease: str):
    disease_lower = disease.lower().strip()

    specialist = specialist_db.get(
        disease_lower,
        "General Physician"  # default if disease not in list
    )

    return {
        "disease"   : disease,
        "specialist": specialist
    }