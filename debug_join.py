import urllib.request
import csv
from io import StringIO

status_url = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=0'
cx_url = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=1393113457'

def get_csv(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response:
        content = response.read().decode('utf-8')
    f = StringIO(content)
    return list(csv.DictReader(f))

status_data = get_csv(status_url)
cx_data = get_csv(cx_url)

print(f"Status rows: {len(status_data)}")
print(f"CX rows: {len(cx_data)}")

# Create search dict for status
status_dict = {}
for row in status_data:
    spk = row.get('ticket_number', '').strip()
    if spk:
        status_dict[spk] = row

# Join
adidas_causes = []
for row in cx_data:
    spk = row.get('spk_number', '').strip()
    status_row = status_dict.get(spk)
    
    if status_row:
        brand = status_row.get('brand', '').strip().upper()
        if 'ADIDAS' in brand:
            c1 = row.get('desc_upper', '')
            c2 = row.get('desc_sol', '')
            c3 = row.get('desc_kondisi_bawaan', '')
            if c1 or c2 or c3:
                adidas_causes.append((spk, c1, c2, c3))

print(f"Adidas items with ANY cause: {len(adidas_causes)}")
for item in adidas_causes[:5]:
    print(item)
