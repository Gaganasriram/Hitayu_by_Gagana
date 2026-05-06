# Handles the POST /recommend-medicine endpoint
# Takes predicted disease name and returns list of medicines
from fastapi import APIRouter

router = APIRouter()

# simple medicine dictionary
medicine_db = {
    "malaria": {
        "medicines": ["Chloroquine", "Artemisinin", "Quinine"],
        "precautions": ["Use mosquito nets", "Avoid stagnant water", "Use repellents"]
    },
    "dengue": {
        "medicines": ["Paracetamol", "IV Fluids", "Pain relievers"],
        "precautions": ["Stay hydrated", "Rest", "Avoid aspirin"]
    },
    "pneumonia": {
        "medicines": ["Amoxicillin", "Azithromycin", "Levofloxacin"],
        "precautions": ["Rest", "Stay hydrated", "Take full antibiotic course"]
    },
    "diabetes": {
        "medicines": ["Metformin", "Insulin", "Glipizide"],
        "precautions": ["Monitor blood sugar", "Low sugar diet", "Regular exercise"]
    },
    "hypertension": {
        "medicines": ["Amlodipine", "Lisinopril", "Losartan"],
        "precautions": ["Low salt diet", "Avoid stress", "Regular monitoring"]
    }
}

@router.post("/recommend-medicine")
def recommend_medicine(disease: str):
    disease_lower = disease.lower().strip()
    
    if disease_lower in medicine_db:
        data = medicine_db[disease_lower]
        return {
            "disease": disease,
            "medicines": data["medicines"],
            "precautions": data["precautions"]
        }
    else:
        return {
            "disease": disease,
            "medicines": ["Please consult a doctor"],
            "precautions": ["Seek medical advice immediately"]
        }