const express = require('express');
const cors = require('cors');
const tcpping = require('tcp-ping');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Path to devices.json (External - next to the executable)
// We use process.cwd() so it looks in the folder where the app is running
const devicesPath = path.join(process.cwd(), 'devices.json');

// Helper to read devices
function getDevices() {
    try {
        if (fs.existsSync(devicesPath)) {
            const data = fs.readFileSync(devicesPath, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.error("Error reading devices.json:", e);
    }
    return []; // Return empty if failed
}

app.use(cors());
app.use(express.json());

// Serve static files from 'dist' folder (Changes based on if we bundle it or not)
// For now, let's assume 'dist' follows the exe or is inside. 
// pkg handles __dirname correctly for internal files.
// But to make it fully portable "single file" is hard with static assets without snapshotting.
// We will look for 'dist' next to the executable for simplicity and "hot swap" of UI.
app.use(express.static(path.join(process.cwd(), 'dist')));

// Endpoint to get devices status
app.get('/api/status', async (req, res) => {
    const devices = getDevices();

    const statusPromises = devices.map(async (device) => {
        const checkOob = new Promise((resolve) => {
            if (!device.ip_oob) resolve(false);
            else tcpping.probe(device.ip_oob, device.port, (err, available) => resolve(available));
        });

        const checkTrunk = new Promise((resolve) => {
            if (!device.ip_trunk) resolve(false);
            else tcpping.probe(device.ip_trunk, device.port, (err, available) => resolve(available));
        });

        const [oob, trunk] = await Promise.all([checkOob, checkTrunk]);

        return {
            ...device,
            online_oob: oob,
            online_trunk: trunk,
            online: oob || trunk, // Overall status
            lastChecked: new Date().toISOString()
        };
    });

    try {
        const results = await Promise.all(statusPromises);
        res.json(results);
    } catch (error) {
        console.error('Error checking status:', error);
        res.status(500).json({ error: 'Failed to check device status' });
    }
});

// SPA Fallback
app.get('*', (req, res) => {
    const indexPath = path.join(process.cwd(), 'dist', 'index.html');
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.send('Dashboard is running, but "dist" folder is missing.');
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log(`Reading config from: ${devicesPath}`);
});
