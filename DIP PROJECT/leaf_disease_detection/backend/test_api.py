import requests, json
from pathlib import Path

test_dir = Path('data/train_val_test/test')
for cd in sorted(test_dir.iterdir()):
    if cd.is_dir():
        imgs = list(cd.glob('*.jpg')) + list(cd.glob('*.JPG'))
        if imgs:
            test_image = imgs[0]
            true_class = cd.name
            break

print(f"Testing: {test_image.name}")
print(f"True class: {true_class}")

url = "http://127.0.0.1:5000/upload"
with open(test_image, 'rb') as f:
    resp = requests.post(url, files={'file': (test_image.name, f, 'image/jpeg')})

print(f"Status: {resp.status_code}")
data = resp.json()
# Print FULL response to see all keys
print(f"FULL RESPONSE KEYS: {list(data.keys())}")
print(f"disease: {data.get('disease', 'NOT IN RESPONSE')}")
print(f"confidence: {data.get('confidence', 0)*100:.1f}%")
print(f"confidence_category: {data.get('confidence_category')}")
print(f"confidence_alert: {data.get('confidence_alert')}")
print(f"success: {data.get('success')}")
if 'error' in data:
    print(f"ERROR: {data['error']}")
