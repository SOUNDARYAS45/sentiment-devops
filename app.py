from flask import Flask, render_template, request, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///sentiment_analysis.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Initialize database
db = SQLAlchemy(app)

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

# Simple sentiment analyzer (since we can't install external packages)
def analyze_sentiment(text):
    """Simple sentiment analysis function"""
    # Positive words
    positive_words = [
        'amazing', 'awesome', 'beautiful', 'best', 'brilliant', 'excellent', 
        'fantastic', 'good', 'great', 'happy', 'incredible', 'love', 'nice', 
        'outstanding', 'perfect', 'positive', 'wonderful', 'yes', 'like', 
        'enjoy', 'pleased', 'satisfied', 'delighted', 'thrilled'
    ]
    
    # Negative words
    negative_words = [
        'awful', 'bad', 'terrible', 'horrible', 'hate', 'worst', 'disgusting', 
        'poor', 'sad', 'angry', 'disappointed', 'frustrated', 'annoying', 
        'boring', 'stupid', 'ugly', 'no', 'not', 'never', 'disaster', 'fail'
    ]
    
    # Convert to lowercase and split into words
    words = text.lower().split()
    
    positive_count = sum(1 for word in words if word in positive_words)
    negative_count = sum(1 for word in words if word in negative_words)
    
    # Calculate compound score
    total_words = len(words)
    if total_words == 0:
        compound_score = 0.0
    else:
        compound_score = (positive_count - negative_count) / total_words
    
    # Determine sentiment
    if compound_score > 0.1:
        sentiment = 'Positive'
    elif compound_score < -0.1:
        sentiment = 'Negative'
    else:
        sentiment = 'Neutral'
    
    return {
        'sentiment': sentiment,
        'compound': round(compound_score, 3)
    }

@app.route('/', methods=['GET', 'POST'])
def index():
    """Main route that handles form display and submission"""
    if request.method == 'POST':
        text = request.form.get('text', '').strip()
        
        if text:
            # Analyze sentiment
            sentiment_data = analyze_sentiment(text)
            
            # Store in database
            result = SentimentResult(
                text=text,
                sentiment=sentiment_data['sentiment'],
                score=sentiment_data['compound']
            )
            db.session.add(result)
            db.session.commit()
        
        return redirect(url_for('index'))
    
    # Get all results for display
    results = SentimentResult.query.order_by(SentimentResult.timestamp.desc()).all()
    
    return render_template('index.html', results=results)

if __name__ == '__main__':
    # Create database tables if they don't exist
    with app.app_context():
        db.create_all()
    
    app.run(host='0.0.0.0', port=5002, debug=True)