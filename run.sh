#!/bin/bash

# Start the GreenThumb Plant Store Flask Application

echo "🌿 Starting GreenThumb Plant Store..."
echo "📍 The website will be available at: http://localhost:5000"
echo "🔧 Admin panel: http://localhost:5000/admin"
echo ""

# Activate virtual environment and run the app
source venv/bin/activate.fish 2>/dev/null || source venv/bin/activate
python main.py