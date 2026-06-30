import requests, json

r = requests.get("http://127.0.0.1:5000/health")
print("Health:", json.dumps(r.json(), indent=2))
