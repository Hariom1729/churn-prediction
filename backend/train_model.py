import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
import shap
import joblib
import os

def generate_dummy_data(n_samples=1000):
    np.random.seed(42)
    data = pd.DataFrame({
        'CustomerID': [f'CUS{i:04d}' for i in range(1, n_samples + 1)],
        'MonthlyPrice': np.random.uniform(20, 120, n_samples),
        'TenureMonths': np.random.randint(1, 72, n_samples),
        'SupportTickets': np.random.poisson(1, n_samples),
        'UsageGB': np.random.uniform(10, 500, n_samples),
        'CompetitorOffer': np.random.choice([0, 1], n_samples, p=[0.7, 0.3])
    })
    
    # Generate some complex logic for churn to make the model useful
    churn_prob = (
        (data['MonthlyPrice'] > 80) * 0.3 + 
        (data['TenureMonths'] < 12) * 0.3 +
        (data['SupportTickets'] > 3) * 0.4 +
        (data['CompetitorOffer'] == 1) * 0.2 -
        (data['UsageGB'] > 300) * 0.2
    )
    churn_prob = np.clip(churn_prob, 0, 1)
    data['Churn'] = np.random.binomial(1, churn_prob)
    
    return data

def train_and_save_model():
    print("Generating dummy data...")
    df = generate_dummy_data()
    
    X = df.drop(columns=['CustomerID', 'Churn'])
    y = df['Churn']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Random Forest...")
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_model.fit(X_train, y_train)
    rf_accuracy = rf_model.score(X_test, y_test)
    print(f"Random Forest Accuracy: {rf_accuracy:.4f}")
    
    print("Training Gradient Boosting...")
    xgb_model = GradientBoostingClassifier(random_state=42)
    xgb_model.fit(X_train, y_train)
    xgb_accuracy = xgb_model.score(X_test, y_test)
    print(f"Gradient Boosting Accuracy: {xgb_accuracy:.4f}")
    
    # We will use RF as primary for SHAP based on instructions
    print("Calculating SHAP values...")
    explainer = shap.TreeExplainer(rf_model)
    shap_values = explainer.shap_values(X)
    
    # Calculate global feature importance
    # Handle shap values format (binary classification often returns list of 2 arrays)
    if isinstance(shap_values, list):
        global_shap = np.abs(shap_values[1]).mean(0)
    else:
        global_shap = np.abs(shap_values).mean(0)
        
    feature_importance = dict(zip(X.columns, global_shap))
    
    # Save the models and metadata
    os.makedirs('models', exist_ok=True)
    joblib.dump({
        'rf_model': rf_model,
        'xgb_model': xgb_model,
        'feature_importance': feature_importance,
        'features': X.columns.tolist(),
        'rf_accuracy': rf_accuracy,
        'xgb_accuracy': xgb_accuracy
    }, 'models/churn_models.joblib')
    
    # Save dummy data for API to use
    df.to_csv('models/dummy_customers.csv', index=False)
    print("Models and data saved successfully.")

def auto_retraining_placeholder():
    """Placeholder for the auto-retraining pipeline"""
    print("Running auto-retraining pipeline...")
    # In a real system, this would fetch new data from a DB and re-run train_and_save_model
    train_and_save_model()

if __name__ == "__main__":
    train_and_save_model()
