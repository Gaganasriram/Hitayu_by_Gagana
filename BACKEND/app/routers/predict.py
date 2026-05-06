#loads the trained model , model.pkl fileand handles the POST/predict end point.t takes the list of symptoms sent from symptom-wizard.html, converts them into a format the model understands, runs the prediction, and returns the disease name and confidence score.
from fastapi import APIRouter
import joblib
import pandas as pd
import os

router = APIRouter()

# load model files when FastAPI starts
# these paths point to your saved model files
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

model            = joblib.load(os.path.join(BASE_DIR, '../models/model.pkl'))
label_encoder    = joblib.load(os.path.join(BASE_DIR, '../models/label_encoder.pkl'))
symptom_columns  = joblib.load(os.path.join(BASE_DIR, '../models/symptom_columns.pkl'))

print("[OK] Model loaded successfully!")
print(f"   Total symptoms : {len(symptom_columns)}")
print(f"   Total diseases : {len(label_encoder.classes_)}")

@router.post("/predict")
def predict(symptoms: list):
    # step 1 — create empty row with all symptoms as 0
    input_data = {col: 0 for col in symptom_columns}

    # step 2 — set the symptoms user has to 1
    for symptom in symptoms:
        symptom_clean = symptom.lower().strip()
        if symptom_clean in input_data:
            input_data[symptom_clean] = 1
        else:
            print(f"[WARNING] Symptom not found in training data: {symptom_clean}")

    # step 3 — convert to dataframe (model needs this format)
    input_df = pd.DataFrame([input_data])

    # step 4 — predict disease
    prediction_encoded = model.predict(input_df)[0]

    # step 5 — convert number back to disease name
    disease = label_encoder.inverse_transform([prediction_encoded])[0]

    # step 6 — get confidence score
    confidence = round(float(model.predict_proba(input_df).max()), 4)

    return {
        "disease"   : disease,
        "confidence": confidence
    }