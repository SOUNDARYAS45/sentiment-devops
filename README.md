# Sentiment Analysis Web Application

A comprehensive sentiment analysis web application built with Flask, SQLAlchemy, and Bootstrap 5. This application analyzes the emotional tone of text using sentiment analysis algorithms and provides real-time visualization of results.

## Features

- **Real-time Sentiment Analysis**: Analyze text sentiment using VADER-like algorithm
- **Persistent Data Storage**: SQLite database with SQLAlchemy ORM
- **Interactive Web Interface**: Bootstrap 5 responsive design
- **Data Visualization**: Chart.js pie charts for sentiment distribution
- **Production Ready**: Includes gunicorn configuration for deployment

## Project Structure

```
sentiment-analysis-app/
├── app.py                 # Main Flask application
├── models.py             # Database models
├── sentiment_analyzer.py # Sentiment analysis logic
├── requirements.txt      # Python dependencies
├── run.py               # Production runner
├── static/
│   ├── css/
│   │   └── style.css    # Custom styles
│   └── js/
│       └── app.js       # Frontend JavaScript
└── templates/
    └── form.html        # Main HTML template
```

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the application:
```bash
python run.py
```

3. Open your browser and navigate to `http://localhost:5002`

## API Endpoints

- `GET /` - Main application page
- `POST /analyze` - Analyze text sentiment
- `GET /results` - Get all analysis results
- `GET /stats` - Get sentiment distribution statistics
- `POST /clear` - Clear all stored data

## Deployment

For production deployment with gunicorn:

```bash
gunicorn -w 4 -b 0.0.0.0:5002 app:app
```

## Technologies Used

- **Backend**: Flask, SQLAlchemy, SQLite
- **Frontend**: Bootstrap 5, Chart.js, Vanilla JavaScript
- **Sentiment Analysis**: Custom VADER-like implementation
- **Database**: SQLite with automatic table creation