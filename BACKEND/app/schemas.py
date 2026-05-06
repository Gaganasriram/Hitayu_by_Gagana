#to define the shape of all incomming and outgoig data.
from pydantic import BaseModel
from typing import List

# what frontend SENDS to /predict
class PredictRequest(BaseModel):
    symptoms: List[str]
    # example: ["fever", "headache", "chills", "vomiting"]

# what /predict SENDS BACK to frontend
class PredictResponse(BaseModel):
    disease: str
    confidence: float
    # example: {"disease": "Malaria", "confidence": 0.87}

# what frontend SENDS to /recommend-medicine
class MedicineRequest(BaseModel):
    disease: str
    # example: {"disease": "Malaria"}

# what /recommend-medicine SENDS BACK
class MedicineResponse(BaseModel):
    disease: str
    medicines: List[str]
    precautions: List[str]

# what frontend SENDS to /find-specialist
class SpecialistRequest(BaseModel):
    disease: str

# what /find-specialist SENDS BACK
class SpecialistResponse(BaseModel):
    disease: str
    specialist: str