from pathlib import Path
from typing import Literal
import pandas as pd
import joblib
from fastapi import FastAPI
from pydantic import BaseModel, Field, ConfigDict

app = FastAPI(title="Foresee AI4I")
model, diagnosis, threshold, features, modes = joblib.load(Path(__file__).with_name('models.joblib'))
model[-1].n_jobs = 1
for tree in diagnosis[-1].estimators_:
    tree.n_jobs = 1

class Reading(BaseModel):
    model_config = ConfigDict(strict=True, allow_inf_nan=False)
    air: float = Field(ge=10,le=50)
    process: float = Field(ge=0,le=200)
    rpm: float = Field(ge=0,le=4000)
    torque: float = Field(ge=0,le=100)
    wear: float = Field(ge=0,le=100)

class Request(BaseModel):
    reading: Reading
    product: Literal['L','M','H'] = 'M'

@app.get('/health')
def health():
    return dict(ready=True, threshold=threshold)

@app.post('/predict')
def predict(body: Request):
    r = body.reading
    values = [r.air+273.15,r.process+273.15,r.rpm,r.torque,r.wear*2.5,body.product]
    frame = pd.DataFrame([values],columns=features)
    score = float(model.predict_proba(frame)[0,1])
    alert = score >= threshold
    cause = 'Unconfirmed' if alert else 'No alert'
    if alert:
        probabilities = diagnosis.predict_proba(frame)
        candidates = [m for m,p in zip(modes,probabilities) if p[0,1]>=0.5]
        if candidates:
            cause = 'Possible: ' + ', '.join(candidates)
    return dict(risk=round(score*100,2),status='Critical' if alert else 'Healthy',
                cause=cause,seconds=None,source='ai-model',modelVersion='AI4I-RF-v1')
