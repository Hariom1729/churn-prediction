# AI Customer Churn Prediction System

An advanced AI-powered platform for predicting and managing customer churn. This full-stack application uses Machine Learning (Random Forest & Gradient Boosting) to identify high-risk customers, explain the key drivers behind their churn probability using SHAP, and provide a sleek, real-time dashboard for account managers.

![Dashboard Preview](https://via.placeholder.com/1000x500.png?text=Churn.AI+Dashboard+Preview)

## 🌟 Key Features

- **Dual-Model Architecture**: Utilizes both Random Forest and Scikit-Learn Gradient Boosting to achieve high accuracy predictions.
- **Explainable AI (SHAP)**: Understand exactly *why* a customer is at risk by analyzing global and local feature importance (e.g., Monthly Price, Support Tickets).
- **Real-Time Analytics Dashboard**: A stunning dark-mode glassmorphism UI built with React, Vite, and Tailwind CSS v4.
- **Actionable Insights**: Automatically groups users into "High Value / High Churn" segments and generates prescriptive AI retention recommendations.
- **What-If Simulator**: Test how changing pricing or usage variables will impact a customer's churn probability in real-time.
- **Trend Forecasting**: Visualizes historical churn rates and predicts future trends.

## 🛠️ Technology Stack

### Backend (The Brain)
- **Language**: Python 3.10+
- **API Framework**: FastAPI & Uvicorn
- **Machine Learning**: Scikit-Learn, SHAP, Pandas, Numpy, Joblib
- **Architecture**: RESTful endpoints with built-in CORS handling for frontend integration.

### Frontend (The UI)
- **Framework**: React (Bootstrapped with Vite)
- **Styling**: Tailwind CSS v4 (Dark mode, glassmorphism UI)
- **Charting**: Recharts (Donut, Area, and Bar charts)
- **Icons**: Lucide React

## 🚀 Getting Started

To run this project locally, you will need to start both the Python backend and the React frontend.

### 1. Start the Backend

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn scikit-learn shap pandas numpy joblib

# (Optional) Generate the dummy dataset and train the models
python3 train_model.py

# Start the FastAPI server
uvicorn main:app --reload
```
The backend API will run on `http://localhost:8000`.

### 2. Start the Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The frontend application will be available at `http://localhost:5173`. Open this URL in your browser to view the AI dashboard.

## 📡 API Endpoints

- `GET /api/dashboard-stats`: Returns overall churn rate, forecasting trends, model metrics, and global SHAP values.
- `GET /api/high-risk-customers`: Returns a list of high-risk customers, risk scores, and AI retention recommendations.
- `POST /api/what-if`: Accepts modified customer variables and returns a simulated new risk score.
- `POST /api/llm-chat`: Endpoint to interact with your customer data using an integrated LLM (Placeholder).

## 🔮 Future Enhancements
- Integration of an actual LLM (OpenAI/Llama) for the Business Assistant feature.
- Automated Email Alert System via SendGrid for key account managers.
- Auto-retraining pipelines via GitHub Actions or Celery to keep models fresh.

## License
MIT License
