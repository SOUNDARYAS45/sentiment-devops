from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class SentimentResult(db.Model):
    """Model for storing sentiment analysis results"""
    
    __tablename__ = 'sentiment_results'
    
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    sentiment = db.Column(db.String(20), nullable=False)
    score = db.Column(db.Float, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f'<SentimentResult {self.id}: {self.sentiment} ({self.score})>'
    
    def to_dict(self):
        """Convert model instance to dictionary"""
        return {
            'id': self.id,
            'text': self.text,
            'sentiment': self.sentiment,
            'score': self.score,
            'timestamp': self.timestamp.isoformat()
        }