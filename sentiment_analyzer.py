import re
import string
from collections import Counter

# Simple VADER-like sentiment analyzer implementation
# This is a simplified version since we can't install external packages

class SimpleSentimentAnalyzer:
    """Simple sentiment analyzer based on word scoring"""
    
    def __init__(self):
        # Positive words with scores
        self.positive_words = {
            'amazing': 3.0, 'awesome': 3.0, 'beautiful': 2.5, 'best': 3.0,
            'brilliant': 3.0, 'excellent': 3.0, 'fantastic': 3.0, 'good': 2.0,
            'great': 2.5, 'happy': 2.5, 'incredible': 3.0, 'love': 3.0,
            'nice': 2.0, 'outstanding': 3.0, 'perfect': 3.0, 'positive': 2.0,
            'wonderful': 3.0, 'yes': 1.5, 'like': 1.5, 'enjoy': 2.0,
            'pleased': 2.0, 'satisfied': 2.0, 'delighted': 2.5, 'thrilled': 3.0
        }
        
        # Negative words with scores
        self.negative_words = {
            'awful': -3.0, 'bad': -2.0, 'terrible': -3.0, 'horrible': -3.0,
            'hate': -3.0, 'worst': -3.0, 'disgusting': -3.0, 'poor': -2.0,
            'sad': -2.5, 'angry': -2.5, 'disappointed': -2.5, 'frustrated': -2.0,
            'annoying': -2.0, 'boring': -1.5, 'stupid': -2.5, 'ugly': -2.0,
            'no': -1.0, 'not': -1.0, 'never': -1.5, 'nothing': -1.5,
            'nobody': -1.5, 'nowhere': -1.5, 'disaster': -3.0, 'fail': -2.0
        }
        
        # Intensifiers
        self.intensifiers = {
            'very': 1.3, 'extremely': 1.5, 'incredibly': 1.4, 'absolutely': 1.4,
            'totally': 1.3, 'completely': 1.3, 'really': 1.2, 'quite': 1.1,
            'so': 1.2, 'too': 1.2, 'much': 1.1, 'highly': 1.3
        }
    
    def preprocess_text(self, text):
        """Clean and preprocess text"""
        # Convert to lowercase
        text = text.lower()
        # Remove punctuation except for emoticons
        text = re.sub(r'[^\w\s:;=\-\(\)\[\]{}]', ' ', text)
        # Split into words
        words = text.split()
        return words
    
    def analyze(self, text):
        """Analyze sentiment of given text"""
        words = self.preprocess_text(text)
        
        if not words:
            return {'sentiment': 'neutral', 'score': 0.0}
        
        sentiment_score = 0.0
        word_count = 0
        
        for i, word in enumerate(words):
            # Check for intensifiers
            intensifier = 1.0
            if i > 0 and words[i-1] in self.intensifiers:
                intensifier = self.intensifiers[words[i-1]]
            
            # Check for negation
            negation = 1.0
            if i > 0 and words[i-1] in ['not', 'no', "don't", "won't", "can't"]:
                negation = -1.0
            
            # Get word sentiment
            if word in self.positive_words:
                sentiment_score += self.positive_words[word] * intensifier * negation
                word_count += 1
            elif word in self.negative_words:
                sentiment_score += self.negative_words[word] * intensifier * negation
                word_count += 1
        
        # Normalize score
        if word_count > 0:
            sentiment_score = sentiment_score / word_count
        
        # Determine sentiment category
        if sentiment_score > 0.1:
            sentiment = 'positive'
        elif sentiment_score < -0.1:
            sentiment = 'negative'
        else:
            sentiment = 'neutral'
        
        # Clamp score between -1 and 1
        sentiment_score = max(-1.0, min(1.0, sentiment_score))
        
        return {
            'sentiment': sentiment,
            'score': round(sentiment_score, 3)
        }

# Global analyzer instance
analyzer = SimpleSentimentAnalyzer()

def analyze_sentiment(text):
    """Main function to analyze sentiment"""
    return analyzer.analyze(text)