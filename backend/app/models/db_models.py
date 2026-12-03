

from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, JSON, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class DatasetRecord(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    region = Column(String(50), default="PJM")
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    total_records = Column(Integer, default=0)
    start_date = Column(String(50))
    end_date = Column(String(50))
    is_active = Column(Boolean, default=True)
    is_demo = Column(Boolean, default=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    forecasts = relationship("ForecastRecord", back_populates="dataset", cascade="all, delete-orphan")

class TrainedModelRecord(Base):
    __tablename__ = "trained_models"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    model_type = Column(String(50), nullable=False) # 'naive', 'arima', 'sarima', 'xgboost', 'lstm'
    dataset_name = Column(String(100), default="PJM Hourly Load")
    hyperparameters = Column(JSON, default={})
    
    # Chronological Evaluation Metrics (Evaluated on identical test split)
    test_mae = Column(Float, nullable=True)
    test_rmse = Column(Float, nullable=True)
    test_mape = Column(Float, nullable=True)
    val_mae = Column(Float, nullable=True)
    val_rmse = Column(Float, nullable=True)
    val_mape = Column(Float, nullable=True)
    
    training_time_sec = Column(Float, default=0.0)
    epochs_trained = Column(Integer, default=0)
    loss_history = Column(JSON, default=[]) # list of {epoch, train_loss, val_loss}
    
    weights_path = Column(String(500), nullable=True)
    scaler_path = Column(String(500), nullable=True)
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ForecastRecord(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=True)
    model_type = Column(String(50), nullable=False) # 'lstm', 'xgboost', etc.
    horizon_hours = Column(Integer, default=24)
    start_time = Column(String(50), nullable=False)
    end_time = Column(String(50), nullable=False)
    
    # Summary results
    predicted_peak_mw = Column(Float, nullable=False)
    predicted_peak_time = Column(String(50), nullable=False)
    avg_demand_mw = Column(Float, nullable=False)
    
    # Detailed series payload: list of {timestamp, actual_mw, predicted_mw, lower_ci, upper_ci}
    points = Column(JSON, default=[])
    created_at = Column(DateTime, default=datetime.utcnow)

    dataset = relationship("DatasetRecord", back_populates="forecasts")
    alerts = relationship("PeakAlertRecord", back_populates="forecast", cascade="all, delete-orphan")

class PeakAlertRecord(Base):
    __tablename__ = "peak_alerts"

    id = Column(Integer, primary_key=True, index=True)
    forecast_id = Column(Integer, ForeignKey("forecasts.id"), nullable=True)
    region = Column(String(50), default="PJME")
    alert_level = Column(String(20), default="Elevated") # 'Normal', 'Elevated', 'Critical'
    peak_mw = Column(Float, nullable=False)
    baseline_mw = Column(Float, nullable=False)
    surge_pct = Column(Float, nullable=False)
    peak_timestamp = Column(String(50), nullable=False)
    recommendations = Column(JSON, default=[]) # list of strings
    acknowledged = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    forecast = relationship("ForecastRecord", back_populates="alerts")
