from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import joblib
import pandas as pd
import os

router = APIRouter()

# load model files
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
model           = joblib.load(os.path.join(BASE_DIR, '../models/model.pkl'))
label_encoder   = joblib.load(os.path.join(BASE_DIR, '../models/label_encoder.pkl'))
symptom_columns = joblib.load(os.path.join(BASE_DIR, '../models/symptom_columns.pkl'))

# define request body shape
class PredictRequest(BaseModel):
    symptoms: List[str]

@router.post("/predict")
def predict(request: PredictRequest):

    # create empty input row
    input_data = {col: 0 for col in symptom_columns}

    # set selected symptoms to 1
    for symptom in request.symptoms:
        symptom_clean = symptom.lower().strip()
        if symptom_clean in input_data:
            input_data[symptom_clean] = 1

    # predict
    input_df           = pd.DataFrame([input_data])
    prediction_encoded = model.predict(input_df)[0]
    disease            = label_encoder.inverse_transform([prediction_encoded])[0]
    confidence         = round(float(model.predict_proba(input_df).max()), 4)

    return {
        "disease"   : disease,
        "confidence": confidence
    }