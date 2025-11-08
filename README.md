# 🌿 GreenThumb Plant Store

A beautiful plant selling website built with HTML, CSS, JavaScript, and Flask.

## Features

- **Plant Store**: Browse and purchase plants with filtering by category, price, and name
- **Shopping Cart**: Add plants to cart, manage quantities, and complete checkout
- **Species Guide**: Detailed plant care information and growing tips
- **About Page**: Company information and team details
- **Admin Panel**: Manage plant inventory and pricing (accessible at `/admin`)

## Setup Instructions

### Prerequisites
- Python 3.7 or higher
- pip (Python package installer)

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd /home/zypher/PROJECT/MGH
   ```

2. **Create and activate a virtual environment:**
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate virtual environment
   # For fish shell:
   source venv/bin/activate.fish
   # For bash/zsh:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install Flask
   ```

### Running the Application

#### Option 1: Using Python directly
```bash
# Activate virtual environment first
source venv/bin/activate.fish  # or source venv/bin/activate
python main.py
```

#### Option 2: Using the run script
```bash
./run.sh
```

The application will start and be available at:
- **Main website**: http://localhost:5000
- **Admin panel**: http://localhost:5000/admin

## Project Structure

```
MGH/
├── main.py                 # Flask application server
├── requirements.txt        # Python dependencies
├── run.sh                 # Convenience script to start the app
├── data/                  # JSON data storage
│   ├── plants.json        # Plant inventory data
│   └── orders.json        # Order history
├── templates/             # HTML templates
│   ├── index.html         # Home page
│   ├── species.html       # Plant care guide
│   ├── about.html         # About page
│   ├── buying.html        # Shopping cart
│   └── admin.html         # Admin panel
└── static/               # Static assets
    ├── css/
    │   └── styles.css     # Main stylesheet
    └── js/
        └── script.js      # JavaScript functionality
```

## API Endpoints

The Flask application provides REST API endpoints:

### Plants
- `GET /api/plants` - Get all plants
- `GET /api/plants/<id>` - Get specific plant
- `POST /api/plants` - Add new plant (admin)
- `PUT /api/plants/<id>` - Update plant (admin)
- `DELETE /api/plants/<id>` - Delete plant (admin)

### Orders
- `GET /api/orders` - Get all orders (admin)
- `POST /api/orders` - Create new order

## Features Details

### 1. Plant Store (Home Page)
- Display plant grid with images, names, prices
- Filter by category (Indoor, Outdoor, Succulents, Flowering, Trees)
- Filter by price range
- Search by plant name
- Add plants to shopping cart

### 2. Shopping Cart
- View cart items with quantity controls
- Calculate subtotal, tax, shipping, and total
- Complete checkout with customer information
- Order confirmation with order number

### 3. Species Information
- Detailed plant care guides
- Scientific names and growing tips
- Care requirements (watering, light, temperature, humidity)
- Fertilizing and pruning instructions
- Pro tips for each plant

### 4. About Page
- Company story and mission
- Team member profiles
- Company values and statistics
- Contact information

### 5. Admin Panel
- Add new plants with complete information
- Edit existing plant details and pricing
- Delete plants from inventory
- View recent orders
- Manage plant categories and care instructions

## Design Features

- **Modern Glass Effect**: Subtle backdrop-filter effects
- **Minimal Gradients**: Clean, professional appearance
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Hover effects and transitions
- **Clean Typography**: Inter font for readability
- **Intuitive Navigation**: Easy-to-use interface

## Data Persistence

- Plant data is stored in `data/plants.json`
- Orders are saved in `data/orders.json`
- Shopping cart uses browser localStorage
- Admin changes persist server-side

## Browser Compatibility

- Modern browsers with JavaScript enabled
- CSS Grid and Flexbox support required
- backdrop-filter support for glass effects

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the port in `main.py` line 266: `app.run(debug=True, host='0.0.0.0', port=5001)`

2. **Virtual environment activation**: 
   - For fish shell: `source venv/bin/activate.fish`
   - For bash/zsh: `source venv/bin/activate`

3. **Flask not found**: Make sure you're in the activated virtual environment and run `pip install Flask`

### Development Mode

The application runs in debug mode by default, which means:
- Automatic reloading when code changes
- Detailed error messages
- For production, set `debug=False` in `main.py`

## Contributing

To add new features:
1. Edit the HTML templates in `templates/`
2. Update styles in `static/css/styles.css`
3. Add JavaScript functionality in `static/js/script.js`
4. Add Flask routes in `main.py` as needed

## License

This project is open source and available under the MIT License.