// Convert bytes to a hex string, e.g. [98, 79] -> "624f"
function toHex(bytes) {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Convert a hex string back to bytes
function fromHex(hex) {
  hex = hex.replace(/\s+/g, '');
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
    throw new Error('Invalid hex. Use only 0-9 and a-f, in pairs.');
  }
  const bytes = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.substr(i, 2), 16));
  }
  return Uint8Array.from(bytes);
}

// The core of the cipher: XOR every byte with the same key
function xorBytes(bytes, key) {
  return bytes.map(b => b ^ key);
}

// Read and validate the key from the page
function getKey() {
  const key = parseInt(document.getElementById('key').value, 10);
  if (isNaN(key) || key < 0 || key > 255) {
    throw new Error('Key must be a number from 0 to 255.');
  }
  return key;
}

document.getElementById('encryptBtn').addEventListener('click', () => {
  const output = document.getElementById('output');
  try {
    const key = getKey();
    const message = document.getElementById('message').value;
    const plainBytes = new TextEncoder().encode(message);
    output.textContent = toHex(xorBytes(plainBytes, key));
  } catch (err) {
    output.textContent = err.message;
  }
});

document.getElementById('decryptBtn').addEventListener('click', () => {
  const output = document.getElementById('output');
  try {
    const key = getKey();
    const cipherBytes = fromHex(document.getElementById('message').value);
    output.textContent = new TextDecoder().decode(xorBytes(cipherBytes, key));
  } catch (err) {
    output.textContent = err.message;
  }
});
// Scores how much a byte array looks like English text
function englishScore(bytes) {
  let score = 0;
  for (const b of bytes) {
    if (b === 32 || (b >= 65 && b <= 90) || (b >= 97 && b <= 122)) score += 2; // letters and space
    else if (b >= 33 && b <= 126) score += 1;                                   // other printable
    else score -= 5;                                                            // unprintable
  }
  return score;
}

document.getElementById('sampleBtn').addEventListener('click', () => {
  const secretKey = 77; // the "attacker" does not know this
  const bytes = new TextEncoder().encode('Meet me at the library at noon');
  document.getElementById('bfInput').value = toHex(xorBytes(bytes, secretKey));
});

document.getElementById('bruteBtn').addEventListener('click', () => {
  const box = document.getElementById('bfResult');
  try {
    const cipher = fromHex(document.getElementById('bfInput').value);
    const results = [];
    for (let k = 0; k < 256; k++) {
      const plain = xorBytes(cipher, k);
      results.push({ key: k, score: englishScore(plain), text: new TextDecoder().decode(plain) });
    }
    results.sort((a, b) => b.score - a.score);

    const table = document.createElement('table');
    table.innerHTML = '<tr><th>Rank</th><th>Key</th><th>Score</th><th>Decrypted text</th></tr>';
    results.slice(0, 5).forEach((r, i) => {
      const tr = document.createElement('tr');
      [i + 1, r.key, r.score, r.text].forEach(v => {
        const td = document.createElement('td');
        td.textContent = v;
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    box.replaceChildren(table);
  } catch (err) {
    box.textContent = err.message;
  }
});
function toBinary(n) {
  return n.toString(2).padStart(8, '0');
}

document.getElementById('kpSampleBtn').addEventListener('click', () => {
  const bytes = new TextEncoder().encode('Meet me at the library at noon');
  document.getElementById('kpCipher').value = toHex(xorBytes(bytes, 77));
  document.getElementById('kpPlain').value = 'Meet';
});

document.getElementById('kpBtn').addEventListener('click', () => {
  const box = document.getElementById('kpResult');
  try {
    const cipher = fromHex(document.getElementById('kpCipher').value);
    const known = new TextEncoder().encode(document.getElementById('kpPlain').value);

    if (known.length === 0) throw new Error('Enter the known plaintext.');
    if (known.length > cipher.length) throw new Error('Known plaintext is longer than the ciphertext.');

    // key = plaintext XOR ciphertext
    const key = known[0] ^ cipher[0];

    // check the key works for every known character
    for (let i = 0; i < known.length; i++) {
      if ((known[i] ^ key) !== cipher[i]) {
        throw new Error('These do not match any single-byte key. Check your guess.');
      }
    }

    const full = new TextDecoder().decode(xorBytes(cipher, key));
    box.textContent =
      "Plaintext  '" + String.fromCharCode(known[0]) + "' = " + toBinary(known[0]) + "\n" +
      "Ciphertext byte = " + toBinary(cipher[0]) + "\n" +
      "Key = P XOR C   = " + toBinary(key) + "  (" + key + ")\n\n" +
      "Full decrypted message: " + full;
  } catch (err) {
    box.textContent = err.message;
  }
});
function toBinary(n) {
  return n.toString(2).padStart(8, '0');
}

document.getElementById('kpSampleBtn').addEventListener('click', () => {
  const bytes = new TextEncoder().encode('Meet me at the library at noon');
  document.getElementById('kpCipher').value = toHex(xorBytes(bytes, 77));
  document.getElementById('kpPlain').value = 'Meet';
});

document.getElementById('kpBtn').addEventListener('click', () => {
  const box = document.getElementById('kpResult');
  try {
    const cipher = fromHex(document.getElementById('kpCipher').value);
    const known = new TextEncoder().encode(document.getElementById('kpPlain').value);

    if (known.length === 0) throw new Error('Enter the known plaintext.');
    if (known.length > cipher.length) throw new Error('Known plaintext is longer than the ciphertext.');

    // key = plaintext XOR ciphertext
    const key = known[0] ^ cipher[0];

    // check the key works for every known character
    for (let i = 0; i < known.length; i++) {
      if ((known[i] ^ key) !== cipher[i]) {
        throw new Error('These do not match any single-byte key. Check your guess.');
      }
    }

    const full = new TextDecoder().decode(xorBytes(cipher, key));
    box.textContent =
      "Plaintext  '" + String.fromCharCode(known[0]) + "' = " + toBinary(known[0]) + "\n" +
      "Ciphertext byte = " + toBinary(cipher[0]) + "\n" +
      "Key = P XOR C   = " + toBinary(key) + "  (" + key + ")\n\n" +
      "Full decrypted message: " + full;
  } catch (err) {
    box.textContent = err.message;
  }
});