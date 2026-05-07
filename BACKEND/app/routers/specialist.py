from fastapi import APIRouter

router = APIRouter()

specialist_db = {
    "panic disorder"              : "Psychiatrist",
    "pneumonia"                   : "Pulmonologist",
    "hypoglycemia"                : "Endocrinologist",
    "conjunctivitis due to allergy": "Ophthalmologist",
    "gout"                        : "Rheumatologist",
    "diverticulitis"              : "Gastroenterologist",
    "infectious gastroenteritis"  : "Gastroenterologist",
    "acute bronchitis"            : "Pulmonologist",
    "cystitis"                    : "Urologist",
    "esophagitis"                 : "Gastroenterologist",
    "spondylosis"                 : "Orthopedic Surgeon",
    "malaria"                     : "Infectious Disease Specialist",
    "dengue"                      : "Infectious Disease Specialist",
    "diabetes"                    : "Endocrinologist",
    "hypertension"                : "Cardiologist",
    "migraine"                    : "Neurologist",
    "tuberculosis"                : "Pulmonologist",
    "arthritis"                   : "Rheumatologist",
    "heart attack"                : "Cardiologist",
    "typhoid"                     : "Infectious Disease Specialist",
    "anxiety"                     : "Psychiatrist",
    "depression"                  : "Psychiatrist",
    "asthma"                      : "Pulmonologist",
    "anemia"                      : "Hematologist",
    "urinary tract infection"     : "Urologist",
    "gastroenteritis"             : "Gastroenterologist",
    "jaundice"                    : "Gastroenterologist",
    "chicken pox"                 : "Dermatologist",
    "skin rash"                   : "Dermatologist",
    "acne"                        : "Dermatologist",
}

@router.get("/find-specialist")
def find_specialist(disease: str):
    disease_lower = disease.lower().strip()

    # find exact match first
    specialist = specialist_db.get(disease_lower)

    # if no exact match — try partial match
    if not specialist:
        for key in specialist_db:
            if key in disease_lower or disease_lower in key:
                specialist = specialist_db[key]
                break

    # default fallback
    if not specialist:
        specialist = "General Physician"

    return {
        "disease"   : disease,
        "specialist": specialist
    }