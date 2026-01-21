import express from 'express';
import cors from 'cors';
import tcpping from 'tcp-ping';
import { devices } from './devices.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// Endpoint to get devices status
app.get('/api/status', async (req, res) => {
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

// SPA Fallback: Serve index.html for any other requests
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});
