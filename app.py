from flask import Flask, jsonify, render_template, request


def create_app():
    app = Flask(__name__)

    items = {
        1: {"id": 1, "name": "Notebook", "price": 4.99},
        2: {"id": 2, "name": "Pen", "price": 1.49},
    }
    next_id = 3

    @app.get("/")
    def index():
        return render_template("index.html")

    @app.get("/health")
    def health():
        return jsonify({"status": "ok"})

    @app.get("/api/items")
    def list_items():
        return jsonify({"items": list(items.values())})

    @app.get("/api/items/<int:item_id>")
    def get_item(item_id):
        item = items.get(item_id)
        if item is None:
            return jsonify({"error": "Item not found"}), 404
        return jsonify(item)

    @app.post("/api/items")
    def create_item():
        nonlocal next_id

        data = request.get_json(silent=True) or {}
        error = validate_item_payload(data)
        if error:
            return jsonify({"error": error}), 400

        item = {
            "id": next_id,
            "name": data["name"].strip(),
            "price": float(data["price"]),
        }
        items[next_id] = item
        next_id += 1

        return jsonify(item), 201

    @app.put("/api/items/<int:item_id>")
    def update_item(item_id):
        if item_id not in items:
            return jsonify({"error": "Item not found"}), 404

        data = request.get_json(silent=True) or {}
        error = validate_item_payload(data)
        if error:
            return jsonify({"error": error}), 400

        items[item_id] = {
            "id": item_id,
            "name": data["name"].strip(),
            "price": float(data["price"]),
        }

        return jsonify(items[item_id])

    @app.delete("/api/items/<int:item_id>")
    def delete_item(item_id):
        item = items.pop(item_id, None)
        if item is None:
            return jsonify({"error": "Item not found"}), 404
        return "", 204

    return app


def validate_item_payload(data):
    name = data.get("name")
    price = data.get("price")

    if not isinstance(name, str) or not name.strip():
        return "Field 'name' is required and must be a non-empty string"

    if not isinstance(price, (int, float)) or isinstance(price, bool) or price < 0:
        return "Field 'price' is required and must be a non-negative number"

    return None


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
