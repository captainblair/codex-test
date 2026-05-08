# Flask REST API

A small REST API built with Flask.

## Setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Run

```powershell
flask --app app run --debug
```

The app will run at `http://127.0.0.1:5000`.

Open `http://127.0.0.1:5000/` in your browser to use the front end.

## Endpoints

```text
GET    /health
GET    /api/items
GET    /api/items/<id>
POST   /api/items
PUT    /api/items/<id>
DELETE /api/items/<id>
```

Example create request:

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://127.0.0.1:5000/api/items `
  -ContentType "application/json" `
  -Body '{"name":"Pencil","price":0.99}'
```
