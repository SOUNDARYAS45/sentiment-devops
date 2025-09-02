// Sentiment Analysis App JavaScript

class SentimentApp {
    constructor() {
        this.chart = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadResults();
        this.updateChart();
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('sentimentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.analyzeSentiment();
        });

        // Enter key submission
        document.getElementById('textInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                this.analyzeSentiment();
            }
        });
    }

    async analyzeSentiment() {
        const textInput = document.getElementById('textInput');
        const text = textInput.value.trim();
        
        if (!text) {
            this.showToast('Please enter some text to analyze', 'error');
            return;
        }

        this.setLoading(true);

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: text })
            });

            const data = await response.json();

            if (response.ok) {
                this.addResultToTable(data);
                this.updateChart();
                this.showToast('Analysis completed successfully!', 'success');
                textInput.value = '';
            } else {
                this.showToast(data.error || 'Analysis failed', 'error');
            }
        } catch (error) {
            this.showToast('Network error: ' + error.message, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    async loadResults() {
        try {
            const response = await fetch('/results');
            const results = await response.json();

            if (response.ok) {
                this.displayResults(results);
                this.updateResultCount(results.length);
            }
        } catch (error) {
            console.error('Failed to load results:', error);
        }
    }

    displayResults(results) {
        const tableBody = document.getElementById('resultsTableBody');
        const noResults = document.getElementById('noResults');

        if (results.length === 0) {
            tableBody.innerHTML = '';
            noResults.style.display = 'block';
            return;
        }

        noResults.style.display = 'none';
        tableBody.innerHTML = results.map((result, index) => 
            this.createResultRow(result, results.length - index)
        ).join('');
    }

    addResultToTable(result) {
        const tableBody = document.getElementById('resultsTableBody');
        const noResults = document.getElementById('noResults');
        
        noResults.style.display = 'none';
        
        const currentCount = tableBody.children.length;
        const newRow = this.createResultRow(result, currentCount + 1);
        
        tableBody.insertAdjacentHTML('afterbegin', newRow);
        
        // Add animation class
        const firstRow = tableBody.firstElementChild;
        if (firstRow) {
            firstRow.classList.add('new-result');
        }
        
        this.updateResultCount(currentCount + 1);
    }

    createResultRow(result, index) {
        const sentiment = result.sentiment;
        const score = result.score;
        const timestamp = new Date(result.timestamp).toLocaleString();
        
        const sentimentBadge = this.getSentimentBadge(sentiment);
        const scoreBar = this.getScoreBar(sentiment, score);
        
        return `
            <tr>
                <th scope="row">${index}</th>
                <td>
                    <span class="text-truncate d-inline-block" style="max-width: 300px;" title="${result.text}">
                        ${result.text}
                    </span>
                </td>
                <td>${sentimentBadge}</td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <span class="fw-semibold">${score}</span>
                        ${scoreBar}
                    </div>
                </td>
                <td><small class="text-muted">${timestamp}</small></td>
            </tr>
        `;
    }

    getSentimentBadge(sentiment) {
        const badges = {
            'positive': '<span class="sentiment-badge sentiment-positive">😊 Positive</span>',
            'negative': '<span class="sentiment-badge sentiment-negative">☹️ Negative</span>',
            'neutral': '<span class="sentiment-badge sentiment-neutral">😐 Neutral</span>'
        };
        return badges[sentiment] || badges['neutral'];
    }

    getScoreBar(sentiment, score) {
        const absScore = Math.abs(score);
        const width = (absScore * 100).toFixed(0);
        const colorClass = `score-${sentiment}`;
        
        return `
            <div class="score-bar" style="width: 60px;">
                <div class="score-fill ${colorClass}" style="width: ${width}%;"></div>
            </div>
        `;
    }

    async updateChart() {
        try {
            const response = await fetch('/stats');
            const stats = await response.json();

            if (response.ok) {
                this.renderChart(stats);
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    }

    renderChart(stats) {
        const ctx = document.getElementById('sentimentChart').getContext('2d');
        const noDataMessage = document.getElementById('noDataMessage');
        
        if (stats.total === 0) {
            noDataMessage.classList.remove('d-none');
            if (this.chart) {
                this.chart.destroy();
                this.chart = null;
            }
            return;
        }

        noDataMessage.classList.add('d-none');

        const data = {
            labels: ['😊 Positive', '☹️ Negative', '😐 Neutral'],
            datasets: [{
                data: [stats.positive, stats.negative, stats.neutral],
                backgroundColor: [
                    'rgba(25, 135, 84, 0.8)',
                    'rgba(220, 53, 69, 0.8)',
                    'rgba(108, 117, 125, 0.8)'
                ],
                borderColor: [
                    'rgba(25, 135, 84, 1)',
                    'rgba(220, 53, 69, 1)',
                    'rgba(108, 117, 125, 1)'
                ],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14,
                            weight: '500'
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.raw / total) * 100).toFixed(1);
                            return `${context.label}: ${context.raw} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        };

        if (this.chart) {
            this.chart.destroy();
        }

        this.chart = new Chart(ctx, {
            type: 'pie',
            data: data,
            options: options
        });
    }

    async clearResults() {
        if (!confirm('Are you sure you want to clear all analysis data? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch('/clear', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            const data = await response.json();

            if (response.ok) {
                this.loadResults();
                this.updateChart();
                this.showToast('All data cleared successfully!', 'success');
            } else {
                this.showToast(data.error || 'Failed to clear data', 'error');
            }
        } catch (error) {
            this.showToast('Network error: ' + error.message, 'error');
        }
    }

    setLoading(isLoading) {
        const btn = document.getElementById('analyzeBtn');
        const spinner = document.getElementById('loadingSpinner');
        const textInput = document.getElementById('textInput');

        if (isLoading) {
            btn.disabled = true;
            textInput.disabled = true;
            spinner.classList.remove('d-none');
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Analyzing...';
        } else {
            btn.disabled = false;
            textInput.disabled = false;
            spinner.classList.add('d-none');
            btn.innerHTML = '<i class="fas fa-search me-2"></i>Analyze Sentiment';
        }
    }

    updateResultCount(count) {
        document.getElementById('resultCount').textContent = `${count} result${count !== 1 ? 's' : ''}`;
    }

    showToast(message, type) {
        const toastId = type === 'success' ? 'successToast' : 'errorToast';
        const toast = document.getElementById(toastId);
        
        if (type === 'error') {
            document.getElementById('errorMessage').textContent = message;
        }
        
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    }
}

// Global function for clear button
function clearResults() {
    app.clearResults();
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SentimentApp();
});

// Auto-refresh results every 30 seconds
setInterval(() => {
    if (window.app) {
        window.app.loadResults();
        window.app.updateChart();
    }
}, 30000);