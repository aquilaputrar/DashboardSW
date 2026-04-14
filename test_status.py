import urllib.request

url = "https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=0"
try:
    with urllib.request.urlopen(url) as response:
        content = response.read().decode('utf-8')
        lines = content.split('\n')
        print("First 5 lines of Status Sheet:")
        for i in range(min(5, len(lines))):
            print(f"Row {i}: {lines[i]}")
except Exception as e:
    print("Error:", e)
