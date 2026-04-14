const https = require('https');

https.get('https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/edit', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        const matches = data.match(/\[\"[^\"]+\",\"([^\"]+)\",(\d+)[^]]+\]/g);
        if (matches) {
            console.log('Found sheets:');
            matches.forEach(m => {
                const arr = JSON.parse(m);
                if (arr && arr.length > 2) {
                    console.log(`- Sheet Name: ${arr[1]}, GID: ${arr[2]}`);
                }
            });
        } else {
            console.log('No matches found for GIDs in the HTML.');
        }
    });
}).on('error', err => console.error(err));
