# Receipt Analytics Dashboard

An end-to-end full-stack application for uploading, processing, and analyzing receipts. Built with Django REST Framework on the backend and React + Chart.js on the frontend, this project automatically extracts realistic vendor, amount, category, and date data from uploaded files and visualizes spending insights through interactive charts and tables.

## Features

- 📤 **Drag-and-drop & file selector** for receipts (JPG, PNG, PDF, TXT; up to 10 MB)  
- 🧮 **Mock OCR engine** produces realistic data: vendor name, category, amount, date  
- 🗄️ **SQLite database** stores receipts, vendors, and line-item details  
- 📋 **Receipt list** with refresh, delete, and search/filter capabilities  
- 📊 **Analytics dashboard**:
  - Total spend, average spend, total receipts, unique vendors  
  - Spending by category (doughnut chart)  
  - Top vendors (bar chart)  
  - Monthly spending trends (line chart)  
- 📥 **CSV export** via API endpoint  
- 🔄 **Real-time updates**: analytics and tables refresh automatically on upload  

## Tech Stack

- Backend: Django 4.x, Django REST Framework  
- Frontend: React, react-chartjs-2, Chart.js  
- Database: SQLite (development)  
- Styling: Inline CSS, responsive design  
- Deployment: Ready for hosting on any WSGI/Node server

## Installation

1. Clone the repo:  
   ```bash
   git clone https://github.com/your-username/receipt-analytics-dashboard.git
   cd receipt-analytics-dashboard/backend
   ```
2. Create a virtual environment & install dependencies:  
   ```bash
   python -m venv venv
   venv\Scripts\activate        # Windows
   source venv/bin/activate     # macOS/Linux
   pip install -r requirements.txt
   ```
3. Apply migrations and create a superuser:  
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py createsuperuser
   ```
4. Start the backend server:  
   ```bash
   python manage.py runserver
   ```
5. In a new terminal, install and start the frontend:  
   ```bash
   cd ../frontend
   npm install
   npm start
   ```
6. Visit:
   - Backend API & admin: http://127.0.0.1:8000/admin/  
   - React app: http://localhost:3000/

## Usage

- **Upload Receipts** via the “Upload Receipts” tab  
- **View & Delete** individual receipts in “Receipt List”  
- **Analyze Spending** in the “Analytics Dashboard” with interactive charts  
- **Export CSV**: `GET /api/receipts/export_csv/`

## API Endpoints

- `GET  /api/receipts/` & `POST /api/receipts/` – list and create receipts  
- `GET  /api/receipts/{id}/` & `DELETE /api/receipts/{id}/` – retrieve and delete  
- `POST /api/upload/` – upload a receipt file  
- `GET  /api/receipts/export_csv/` – download all receipts as CSV  
- `GET  /api/receipts/analytics/` – JSON analytics summary  

## Contributing

1. Fork this repository  
2. Create a feature branch (`git checkout -b feature/my-feature`)  
3. Commit your changes (`git commit -m "Add awesome feature"`)  
4. Push to the branch (`git push origin feature/my-feature`)  
5. Open a pull request on GitHub for review  

## License

This project is open-source under the MIT License. Feel free to use, modify, and distribute!