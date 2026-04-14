import urllib.request
import re

url = "https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/edit?usp=sharing"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as response:
        html = response.read().decode('utf-8')
        
    print("Finding qclolos...")
    idx = html.find("qclolos")
    if idx != -1:
        print("Found around qclolos:")
        print(html[idx-100:idx+200])
        
    print("Finding status...")
    idx = html.find("Status")
    if idx != -1:
        print("Found around Status:")
        print(html[idx-100:idx+200])
except Exception as e:
    print(e)
