// 1. DOM Elements
const inputArea = document.getElementById('cipherInput');
const resultsWrapper = document.getElementById('resultsWrapper');

// 2. The Main Listener
inputArea.addEventListener('input', () => {
    const rawData = inputArea.value.trim();
    
    // Clear display if input is empty
    if (!rawData) {
        resultsWrapper.innerHTML = '<div class="placeholder-text">Waiting for input data...</div>';
        return;
    }

    processData(rawData);
});

// 3. The Dispatcher (The "Brain")
function processData(input) {
    resultsWrapper.innerHTML = ''; 
    let foundSomething = false;

    // Standard Detections
    const detections = [
        { type: 'HEXADECIMAL', detected: isHex(input), decoder: decodeHex },
        { type: 'BASE64', detected: isBase64(input), decoder: decodeBase64 },
        { type: 'BINARY', detected: isBinary(input), decoder: decodeBinary },
        { type: 'CAESAR_BRUTE', detected: isAlphaOnly(input), decoder: breakCaesar }
    ];

    detections.forEach(item => {
        if (item.detected) {
            foundSomething = true;
            let decodedResult = item.decoder(input);
            renderResult(item.type, decodedResult);

            // --- NESTED DECODING LOGIC ---
            // If the Hex result looks like Base64, decode it again automatically!
            if (item.type === 'HEXADECIMAL' && isBase64(decodedResult)) {
                renderResult("NESTED: HEX > BASE64", decodeBase64(decodedResult));
            }
            // -----------------------------
        }
    });

    if (!foundSomething) {
        renderResult("SCANNING", "No clear matches. Entropy analysis suggests raw data.");
    }
}

// 4. Identification Functions (Using RegEx)
function isHex(str) {
    // Matches strings containing only 0-9 and a-f
    return /^[0-9a-fA-F\s]+$/.test(str) && str.length > 2;
}

function isBase64(str) {
    // Matches Base64 characters and padding
    return /^[A-Za-z0-9+/]*={0,2}$/.test(str) && str.length % 4 === 0;
}

function isBinary(str) {
    // Matches strings of 0s and 1s
    return /^[01\s]+$/.test(str) && str.length >= 8;
}
// Add this to your Identification Suite (Section 3)
const detections = [
    { type: 'HEXADECIMAL', detected: isHex(input), decoder: decodeHex },
    { type: 'BASE64', detected: isBase64(input), decoder: decodeBase64 },
    { type: 'BINARY', detected: isBinary(input), decoder: decodeBinary },
    { type: 'CAESAR_BRUTE', detected: isAlphaOnly(input), decoder: breakCaesar } // New!
];

// 4. New Identification Function
// Updated Identifier: More lenient to ensure Caesar always runs on text
function isAlphaOnly(str) {
    const clean = str.replace(/\s/g, '');
    if (clean.length < 3) return false; // Don't bother with tiny strings
    
    // If it's not clearly Hex or Binary, assume it's worth a Caesar check
    return !isBinary(str) && !/^[0-9]+$/.test(clean); 
}

// Updated Decoder Logic: Handle character wrapping better
function breakCaesar(str) {
    let allShifts = "";
    const commonWords = ["the", "and", "flag", "vit", "hello", "ctf", "{", "}"];
    
    for (let shift = 1; shift <= 25; shift++) {
        let rotated = "";
        for (let i = 0; i < str.length; i++) {
            let char = str[i];
            if (/[a-zA-Z]/.test(char)) {
                const code = str.charCodeAt(i);
                const isUpper = (code >= 65 && code <= 90);
                const base = isUpper ? 65 : 97;
                // Standard Caesar Shift Formula: (x - base + n) mod 26 + base
                rotated += String.fromCharCode(((code - base + shift) % 26) + base);
            } else {
                rotated += char;
            }
        }
        
        // Smart Check: Does this rotation contain a common word?
        const isLikely = commonWords.some(word => rotated.toLowerCase().includes(word));
        
        if (isLikely) {
            allShifts += `<div class="hit">SHIFT ${shift}: ${rotated} <span style="color:white;">[MATCH FOUND]</span></div>`;
        } else {
            allShifts += `<div>SHIFT ${shift}: ${rotated}</div>`;
        }
    }
    return allShifts;
}
// 5. Decoding Modules
function decodeHex(str) {
    try {
        let cleanStr = str.replace(/\s/g, '');
        let res = '';
        for (let i = 0; i < cleanStr.length; i += 2) {
            res += String.fromCharCode(parseInt(cleanStr.substr(i, 2), 16));
        }
        return res;
    } catch(e) { return "Error decoding Hex"; }
}

function decodeBase64(str) {
    try {
        return atob(str); // Built-in JS function for Base64
    } catch(e) { return "Invalid Base64 sequence"; }
}

function decodeBinary(str) {
    let cleanStr = str.replace(/\s/g, '');
    let res = '';
    for (let i = 0; i < cleanStr.length; i += 8) {
        res += String.fromCharCode(parseInt(cleanStr.substr(i, 8), 2));
    }
    return res;
}

// 6. UI Rendering Function
function renderResult(type, content) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.innerHTML = `
        <span class="method-tag">[${type}]</span>
        <p class="decoded-text">${content}</p>
    `;
    resultsWrapper.appendChild(card);
}
function renderResult(type, content) {
    const card = document.createElement('div');
    card.className = 'result-card';
    
    // Create a unique ID for the text to copy
    const textId = `text-${Math.random().toString(36).substr(2, 9)}`;
    
    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="method-tag">[${type}]</span>
            <button class="copy-btn" onclick="copyToClipboard('${textId}')">COPY</button>
        </div>
        <pre class="decoded-text" id="${textId}">${content}</pre>
    `;
    resultsWrapper.appendChild(card);
}

// Helper function for the button
function copyToClipboard(id) {
    const text = document.getElementById(id).innerText;
    navigator.clipboard.writeText(text).then(() => {
        alert("Copied to clipboard!");
    });
}