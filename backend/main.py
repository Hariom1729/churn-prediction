from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import os

app = FastAPI(title="Churn Prediction API")

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model on startup
MODEL_PATH = 'models/churn_models.joblib'
DATA_PATH = 'models/dummy_customers.csv'

models_data = None
customers_df = None

@app.on_event("startup")
def load_models():
    global models_data, customers_df
    if os.path.exists(MODEL_PATH):
        models_data = joblib.load(MODEL_PATH)
    if os.path.exists(DATA_PATH):
        customers_df = pd.read_csv(DATA_PATH)

class WhatIfRequest(BaseModel):
    MonthlyPrice: float
    TenureMonths: int
    SupportTickets: int
    UsageGB: float
    CompetitorOffer: int

class LLMChatRequest(BaseModel):
    message: str
    customer_id: str = None

@app.get("/api/dashboard-stats")
def get_dashboard_stats():
    if models_data is None or customers_df is None:
        raise HTTPException(status_code=503, detail="Models not loaded")
    
    total_customers = int(len(customers_df))
    churn_rate = float(customers_df['Churn'].mean())
    
    # Mock forecasting trends
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    historical_churn = [0.15, 0.16, 0.14, 0.17, 0.18, churn_rate]
    forecast_churn = [None, None, None, None, None, churn_rate, 0.19, 0.20, 0.22]
    
    forecast_data = []
    for i, m in enumerate(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']):
        forecast_data.append({
            'month': m,
            'historical': historical_churn[i] if i < 6 else None,
            'forecast': forecast_churn[i]
        })

    return {
        "overall_churn_rate": float(churn_rate),
        "total_customers": int(total_customers),
        "active_models": [
            {"name": "Random Forest", "status": "Active", "accuracy": float(models_data['rf_accuracy'])},
            {"name": "Gradient Boosting", "status": "Inactive", "accuracy": float(models_data['xgb_accuracy'])}
        ],
        "shap_importance": [
            {"feature": k, "importance": float(v[1] if isinstance(v, (list, np.ndarray)) else v)} for k, v in models_data['feature_importance'].items()
        ],
        "forecast": forecast_data
    }

@app.get("/api/high-risk-customers")
def get_high_risk_customers():
    if models_data is None or customers_df is None:
        raise HTTPException(status_code=503, detail="Models not loaded")
    
    # Predict risk for all customers
    rf_model = models_data['rf_model']
    features = models_data['features']
    
    X = customers_df[features]
    risk_probs = rf_model.predict_proba(X)[:, 1]
    
    customers_df['RiskScore'] = risk_probs
    high_risk = customers_df[customers_df['RiskScore'] > 0.6].copy()
    high_risk = high_risk.sort_values(by='RiskScore', ascending=False).head(10)
    
    # Generate some mock AI recommendations based on features
    recommendations = []
    for _, row in high_risk.iterrows():
        rec = "General Follow-up"
        if row['CompetitorOffer'] == 1:
            rec = "Match Competitor Offer"
        elif row['SupportTickets'] > 2:
            rec = "Escalate to Premium Support"
        elif row['MonthlyPrice'] > 80:
            rec = "Offer 10% Discount"
        recommendations.append(rec)
        
    high_risk['Recommendation'] = recommendations
    
    results = []
    for _, row in high_risk.iterrows():
        results.append({
            'CustomerID': str(row['CustomerID']),
            'RiskScore': float(row['RiskScore']),
            'TenureMonths': int(row['TenureMonths']),
            'Recommendation': str(row['Recommendation'])
        })
    
    return results

@app.post("/api/what-if")
def simulate_what_if(req: WhatIfRequest):
    if models_data is None:
        raise HTTPException(status_code=503, detail="Models not loaded")
        
    rf_model = models_data['rf_model']
    features = models_data['features']
    
    # Create a dataframe for the single request
    df = pd.DataFrame([req.dict()])
    
    # Ensure correct column order
    X = df[features]
    
    risk_prob = rf_model.predict_proba(X)[0, 1]
    return {"simulated_risk_score": float(risk_prob)}

@app.post("/api/llm-chat")
def llm_chat(req: LLMChatRequest):
    # Placeholder for LLM integration
    response_msg = f"Simulated LLM response for: '{req.message}'"
    if req.customer_id:
        response_msg += f". Context: Analyzing data for {req.customer_id}. High risk detected due to support tickets."
        
    return {"reply": response_msg}
