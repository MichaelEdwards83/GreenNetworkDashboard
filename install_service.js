import { Service } from 'node-windows';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a new service object
const svc = new Service({
    name: 'HoneyBadger Dashboard',
    description: 'Green Network Infrastructure Status Dashboard',
    script: path.join(__dirname, 'server.js'),
    env: [{
        name: "NODE_ENV",
        value: "production"
    }]
});

// Listen for the "install" event, which indicates the
// process is available as a service.
svc.on('install', function () {
    console.log('Service Installed');
    console.log('Starting Service...');
    svc.start();
});

svc.on('alreadyinstalled', function () {
    console.log('Service is already installed.');
    console.log('Starting Service...');
    svc.start();
});

svc.on('start', function () {
    console.log('Service Started!');
});

svc.install();
