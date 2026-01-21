# Green Network Infrastructure Dashboard

A real-time status dashboard for monitoring the "HoneyBadger" network infrastructure. It checks connectivity for both Out-of-Band (Management) and In-Band (Trunk) interfaces for each switch.

## Features
- **Dual Verification**: Pings both Management and Trunk IPs to ensure full reachability.
- **Visual Status**:
  - 🟢 **ONLINE**: Both paths reachable.
  - 🟠 **PARTIAL**: One path down (e.g., Trunk misconfig or link failure).
  - 🔴 **OFFLINE**: Device unreachable.
- **Auto-Refresh**: Live updates.

## Installation (Windows Server)

### Prerequisites
- **Node.js** (LTS Version) must be installed on the server. [Download Here](https://nodejs.org/)

### Steps
1.  Copy this entire folder (`honeybadger_dashboard`) to the server (e.g., `C:\honeybadger_dashboard`).
2.  Open **PowerShell** or **Command Prompt** as Administrator.
3.  Navigate to the folder:
    ```powershell
    cd C:\honeybadger_dashboard
    ```
4.  Install dependencies:
    ```powershell
    npm install
    ```
5.  Install the Windows Service (Runs automatically on boot):
    ```powershell
    npm run service:install
    ```

### Accessing the Dashboard
Open a browser and navigate to:
`http://localhost:3001`
(Or use the server's IP address from another machine)

## Configuration
Edit `devices.js` to add, remove, or modify monitored switches.
- **ip_oob**: Management IP
- **ip_trunk**: Trunk/In-Band IP (Optional; dashboard ignores if missing)
- **name**: Display name

## Uninstallation
To remove the Windows Service:
```powershell
npm run service:uninstall
```
