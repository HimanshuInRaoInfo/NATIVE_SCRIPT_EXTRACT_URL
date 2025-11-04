const activeWin = require('active-win');
const { execFile } = require('child_process');
const path = require('path');

/**
 * Get the current active browser tab URL by:
 * - detecting the active window (via `active-win`)
 * - verifying the process is a browser
 * - running the provided native exe with the PID
 *
 * @param {string} [exePath] - path to the native exe that accepts PID and prints URL. Defaults to ./GetBrowserUrlDemo.exe
 * @param {number} [timeoutMs] - timeout for the native exe in milliseconds (default 7000)
 * @returns {Promise<string|null>} - URL string or null if none / error
 */
module.exports = async function getBrowserUrlForActiveWindow(exePath, win, timeoutMs = 15000) {
    try {
        const ownerName = (win.owner.name || '').toLowerCase();
        const pid = win.owner.processId || win.owner.pid || null;

        if (!pid) return null;

        // common browser executable names
        const browsers = [
            'chrome.exe', 'msedge.exe', 'edge.exe', 'brave.exe', 'firefox.exe', 'opera.exe', 'vivaldi.exe', 'chromium.exe'
        ];

        const isBrowser = browsers.some(b => ownerName.includes(b.replace('.exe', '')) || ownerName === b);
        if (!isBrowser) return null;

        // default exe path next to this file
        const defaultExe = path.join(__dirname, '..', 'GetBrowserUrlDemo.exe');
        const exe = exePath || defaultExe;

        return await runExeGetStdout(exe, String(pid), timeoutMs);
    } catch (err) {
        // swallow errors and return null so caller can continue gracefully
        console.warn('getBrowserUrlForActiveWindow error', err && err.message ? err.message : err);
        return null;
    }
};

function runExeGetStdout(exePath, argPid, timeoutMs) {
    return new Promise((resolve) => {
        const opts = {
            windowsHide: true,
            timeout: timeoutMs
        };

        execFile(exePath, [argPid], opts, (error, stdout, stderr) => {
            if (error) {
                // timeout or other error
                // console.warn('native exe error', error);
                return resolve(null);
            }

            console.log("What is in ", stdout);

            if (!stdout) return resolve(null);
            return resolve(String(stdout).trim());
        });
    });
}
