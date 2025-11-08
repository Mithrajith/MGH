from flask import Flask, render_template, jsonify, request, redirect, url_for
import json
import os
from datetime import datetime

app = Flask(__name__)

# Configure Flask to serve static files
app.static_folder = 'static'
app.template_folder = 'templates'

# Create directories if they don't exist
os.makedirs('templates', exist_ok=True)
os.makedirs('static/css', exist_ok=True)
os.makedirs('static/js', exist_ok=True)
os.makedirs('data', exist_ok=True)

# Data storage file
PLANTS_DATA_FILE = 'data/plants.json'
ORDERS_DATA_FILE = 'data/orders.json'

# Initial plant data
initial_plants = [
    {
        "id": 1,
        "name": "Monstera Deliciosa",
        "scientificName": "Monstera deliciosa",
        "price": 45.99,
        "category": "indoor",
        "description": "The Monstera Deliciosa is a stunning tropical plant known for its unique split leaves. Perfect for brightening up any indoor space.",
        "emoji": "🌿",
        "size": "Medium (12-18 inches)",
        "care": {
            "watering": "Water when top inch of soil is dry",
            "light": "Bright, indirect light",
            "temperature": "65-85°F (18-29°C)",
            "humidity": "50-60%",
            "fertilizing": "Monthly during growing season (spring/summer)",
            "pruning": "Remove dead or damaged leaves regularly"
        },
        "tips": [
            "Rotate the plant weekly for even growth",
            "Wipe leaves regularly to remove dust",
            "Provide a moss pole for support",
            "Keep away from cold drafts"
        ]
    },
    {
        "id": 2,
        "name": "Snake Plant",
        "scientificName": "Sansevieria trifasciata",
        "price": 29.99,
        "category": "indoor",
        "description": "Low-maintenance and perfect for beginners, the Snake Plant is known for its air-purifying qualities and striking upright leaves.",
        "emoji": "🐍",
        "size": "Medium (18-24 inches)",
        "care": {
            "watering": "Water every 2-3 weeks, allow soil to dry completely",
            "light": "Low to bright, indirect light",
            "temperature": "60-80°F (15-27°C)",
            "humidity": "30-50%",
            "fertilizing": "2-3 times per year",
            "pruning": "Remove damaged leaves at soil level"
        },
        "tips": [
            "Very drought tolerant",
            "Perfect for low-light areas",
            "Releases oxygen at night",
            "Avoid overwatering"
        ]
    },
    {
        "id": 3,
        "name": "Fiddle Leaf Fig",
        "scientificName": "Ficus lyrata",
        "price": 65.99,
        "category": "indoor",
        "description": "A dramatic statement plant with large, glossy leaves. The Fiddle Leaf Fig adds elegance to any room.",
        "emoji": "🎻",
        "size": "Large (3-6 feet)",
        "care": {
            "watering": "Water weekly when top inch is dry",
            "light": "Bright, indirect light",
            "temperature": "65-75°F (18-24°C)",
            "humidity": "40-65%",
            "fertilizing": "Monthly during growing season",
            "pruning": "Prune to maintain shape and size"
        },
        "tips": [
            "Consistent watering schedule is key",
            "Clean leaves weekly for best appearance",
            "Rotate regularly for even growth",
            "Sensitive to environmental changes"
        ]
    },
    {
        "id": 4,
        "name": "Peace Lily",
        "scientificName": "Spathiphyllum wallisii",
        "price": 32.99,
        "category": "flowering",
        "description": "Elegant flowering plant with beautiful white blooms and glossy green leaves. Known for its air-purifying properties.",
        "emoji": "🕊️",
        "size": "Medium (1-3 feet)",
        "care": {
            "watering": "Keep soil consistently moist but not soggy",
            "light": "Low to medium, indirect light",
            "temperature": "65-80°F (18-27°C)",
            "humidity": "50-60%",
            "fertilizing": "Monthly during spring and summer",
            "pruning": "Remove spent flowers and yellow leaves"
        },
        "tips": [
            "Drooping leaves indicate need for water",
            "Mist regularly for humidity",
            "Excellent for bathrooms",
            "Filter out harmful air toxins"
        ]
    },
    {
        "id": 5,
        "name": "Succulent Variety Pack",
        "scientificName": "Mixed species",
        "price": 24.99,
        "category": "succulent",
        "description": "A collection of beautiful succulents perfect for beginners. Includes 3-4 different varieties in decorative pots.",
        "emoji": "🌵",
        "size": "Small (2-4 inches each)",
        "care": {
            "watering": "Water deeply but infrequently, every 2-3 weeks",
            "light": "Bright, direct sunlight",
            "temperature": "60-80°F (15-27°C)",
            "humidity": "20-40%",
            "fertilizing": "2-3 times during growing season",
            "pruning": "Remove dead or damaged parts"
        },
        "tips": [
            "Well-draining soil is essential",
            "Perfect for sunny windowsills",
            "Very low maintenance",
            "Allow soil to dry completely between waterings"
        ]
    },
    {
        "id": 6,
        "name": "Rubber Tree",
        "scientificName": "Ficus elastica",
        "price": 39.99,
        "category": "indoor",
        "description": "Classic houseplant with glossy, dark green leaves. Easy to care for and grows into an impressive tree-like specimen.",
        "emoji": "🌳",
        "size": "Medium to Large (2-8 feet)",
        "care": {
            "watering": "Water when top inch of soil is dry",
            "light": "Bright, indirect light",
            "temperature": "65-80°F (18-27°C)",
            "humidity": "40-60%",
            "fertilizing": "Monthly during growing season",
            "pruning": "Prune to control size and shape"
        },
        "tips": [
            "Clean leaves regularly for shine",
            "Can grow quite large",
            "Tolerates some neglect",
            "Propagates easily from cuttings"
        ]
    },
    {
        "id": 7,
        "name": "Lavender",
        "scientificName": "Lavandula angustifolia",
        "price": 18.99,
        "category": "outdoor",
        "description": "Fragrant herb perfect for gardens and outdoor containers. Beautiful purple flowers and soothing aroma.",
        "emoji": "💜",
        "size": "Medium (12-18 inches)",
        "care": {
            "watering": "Water moderately, allow soil to dry between waterings",
            "light": "Full sun (6+ hours daily)",
            "temperature": "60-70°F (15-21°C)",
            "humidity": "20-40%",
            "fertilizing": "Light feeding in spring",
            "pruning": "Prune after flowering to maintain shape"
        },
        "tips": [
            "Drought tolerant once established",
            "Perfect for Mediterranean gardens",
            "Attracts bees and butterflies",
            "Harvest flowers for dried arrangements"
        ]
    },
    {
        "id": 8,
        "name": "Japanese Maple",
        "scientificName": "Acer palmatum",
        "price": 89.99,
        "category": "tree",
        "description": "Beautiful ornamental tree with stunning fall colors. Perfect for creating focal points in gardens.",
        "emoji": "🍁",
        "size": "Large (4-25 feet at maturity)",
        "care": {
            "watering": "Regular watering, especially during dry periods",
            "light": "Partial shade to filtered sun",
            "temperature": "50-75°F (10-24°C)",
            "humidity": "40-70%",
            "fertilizing": "Early spring with balanced fertilizer",
            "pruning": "Prune in late fall or winter"
        },
        "tips": [
            "Protect from harsh afternoon sun",
            "Mulch around base to retain moisture",
            "Stunning autumn foliage",
            "Many varieties available"
        ]
    }
]

def load_plants():
    """Load plants data from JSON file"""
    if os.path.exists(PLANTS_DATA_FILE):
        try:
            with open(PLANTS_DATA_FILE, 'r') as f:
                return json.load(f)
        except:
            pass
    return initial_plants

def save_plants(plants):
    """Save plants data to JSON file"""
    with open(PLANTS_DATA_FILE, 'w') as f:
        json.dump(plants, f, indent=2)

def load_orders():
    """Load orders data from JSON file"""
    if os.path.exists(ORDERS_DATA_FILE):
        try:
            with open(ORDERS_DATA_FILE, 'r') as f:
                return json.load(f)
        except:
            pass
    return []

def save_orders(orders):
    """Save orders data to JSON file"""
    with open(ORDERS_DATA_FILE, 'w') as f:
        json.dump(orders, f, indent=2)

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/species')
def species():
    return render_template('species.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/buying')
def buying():
    return render_template('buying.html')

@app.route('/admin')
def admin():
    return render_template('admin.html')

# API Routes
@app.route('/api/plants')
def get_plants():
    """Get all plants"""
    plants = load_plants()
    return jsonify(plants)

@app.route('/api/plants/<int:plant_id>')
def get_plant(plant_id):
    """Get a specific plant"""
    plants = load_plants()
    plant = next((p for p in plants if p['id'] == plant_id), None)
    if plant:
        return jsonify(plant)
    return jsonify({'error': 'Plant not found'}), 404

@app.route('/api/plants', methods=['POST'])
def add_plant():
    """Add a new plant"""
    data = request.json
    plants = load_plants()
    
    # Generate new ID
    new_id = max([p['id'] for p in plants], default=0) + 1
    data['id'] = new_id
    
    plants.append(data)
    save_plants(plants)
    
    return jsonify({'success': True, 'plant': data})

@app.route('/api/plants/<int:plant_id>', methods=['PUT'])
def update_plant(plant_id):
    """Update a plant"""
    data = request.json
    plants = load_plants()
    
    for i, plant in enumerate(plants):
        if plant['id'] == plant_id:
            plants[i] = {**plant, **data, 'id': plant_id}
            save_plants(plants)
            return jsonify({'success': True, 'plant': plants[i]})
    
    return jsonify({'error': 'Plant not found'}), 404

@app.route('/api/plants/<int:plant_id>', methods=['DELETE'])
def delete_plant(plant_id):
    """Delete a plant"""
    plants = load_plants()
    plants = [p for p in plants if p['id'] != plant_id]
    save_plants(plants)
    return jsonify({'success': True})

@app.route('/api/orders', methods=['POST'])
def create_order():
    """Create a new order"""
    data = request.json
    orders = load_orders()
    
    order = {
        'id': len(orders) + 1,
        'order_number': f"GT{datetime.now().strftime('%Y%m%d')}{len(orders) + 1:03d}",
        'items': data.get('items', []),
        'customer': data.get('customer', {}),
        'total': data.get('total', 0),
        'status': 'processing',
        'created_at': datetime.now().isoformat()
    }
    
    orders.append(order)
    save_orders(orders)
    
    return jsonify({'success': True, 'order': order})

@app.route('/api/orders')
def get_orders():
    """Get all orders"""
    orders = load_orders()
    return jsonify(orders)

if __name__ == '__main__':
    # Initialize data files
    if not os.path.exists(PLANTS_DATA_FILE):
        save_plants(initial_plants)
    
    print("🌿 GreenThumb Plant Store Server Starting...")
    print("📍 Server will be available at: http://localhost:5000")
    print("🔧 Admin panel: http://localhost:5000/admin")
    app.run(debug=True, host='0.0.0.0', port=5000)