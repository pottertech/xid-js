'use strict';

// Xid spec uses hex base32, not Crockford
// Alphabet: 0123456789abcdefghijklmnopqrstuv
const ENCODING = '0123456789abcdefghijklmnopqrstuv';
const DECODED_LEN = 12;
const ENCODED_LEN = 20;

// Build decode table
const dec = new Array(256).fill(0xff);
for (let i = 0; i < 32; i++) {
  dec[ENCODING.charCodeAt(i)] = i;
}

function wrap(input) {
  if (Buffer.isBuffer(input)) {
    return input;
  }
  return Buffer.from(input);
}

/**
 * Encode 12-byte buffer to 20-char base32 hex string (xid spec)
 *
 * @param {Buffer} id - 12 byte buffer
 * @returns {string}
 */
function encode(id) {
  const src = wrap(id);
  if (src.length !== DECODED_LEN) {
    throw new Error(`Invalid id length: ${src.length}, expected ${DECODED_LEN}`);
  }

  const dst = new Array(ENCODED_LEN);

  dst[0] = ENCODING[src[0] >> 3];
  dst[1] = ENCODING[((src[1] >> 6) & 0x1f) | ((src[0] << 2) & 0x1f)];
  dst[2] = ENCODING[(src[1] >> 1) & 0x1f];
  dst[3] = ENCODING[((src[2] >> 4) & 0x1f) | ((src[1] << 4) & 0x1f)];
  dst[4] = ENCODING[src[3] >> 7 | ((src[2] << 1) & 0x1f)];
  dst[5] = ENCODING[(src[3] >> 2) & 0x1f];
  dst[6] = ENCODING[((src[4] >> 5) & 0x1f) | ((src[3] << 3) & 0x1f)];
  dst[7] = ENCODING[src[4] & 0x1f];
  dst[8] = ENCODING[src[5] >> 3];
  dst[9] = ENCODING[((src[6] >> 6) & 0x1f) | ((src[5] << 2) & 0x1f)];
  dst[10] = ENCODING[(src[6] >> 1) & 0x1f];
  dst[11] = ENCODING[((src[7] >> 4) & 0x1f) | ((src[6] << 4) & 0x1f)];
  dst[12] = ENCODING[src[8] >> 7 | ((src[7] << 1) & 0x1f)];
  dst[13] = ENCODING[(src[8] >> 2) & 0x1f];
  dst[14] = ENCODING[((src[9] >> 5) & 0x1f) | ((src[8] << 3) & 0x1f)];
  dst[15] = ENCODING[src[9] & 0x1f];
  dst[16] = ENCODING[src[10] >> 3];
  dst[17] = ENCODING[((src[11] >> 6) & 0x1f) | ((src[10] << 2) & 0x1f)];
  dst[18] = ENCODING[(src[11] >> 1) & 0x1f];
  dst[19] = ENCODING[(src[11] << 4) & 0x1f];

  return dst.join('');
}

/**
 * Decode 20-char base32 hex string to 12-byte buffer (xid spec)
 *
 * @param {string} str - 20 char string
 * @returns {Buffer}
 * @throws {Error} if string is invalid
 */
function decode(str) {
  if (typeof str !== 'string' || str.length !== ENCODED_LEN) {
    throw new Error(`Invalid id string: expected ${ENCODED_LEN} chars, got ${str?.length || 0}`);
  }

  const src = str;
  const id = new Array(DECODED_LEN);

  for (let i = 0; i < ENCODED_LEN; i++) {
    if (dec[src.charCodeAt(i)] === 0xff) {
      throw new Error(`Invalid character in id: ${src[i]}`);
    }
  }

  id[0] = (dec[src.charCodeAt(0)] << 3) | (dec[src.charCodeAt(1)] >> 2);
  id[1] = (dec[src.charCodeAt(1)] << 6) | (dec[src.charCodeAt(2)] << 1) | (dec[src.charCodeAt(3)] >> 4);
  id[2] = (dec[src.charCodeAt(3)] << 4) | (dec[src.charCodeAt(4)] >> 1);
  id[3] = (dec[src.charCodeAt(4)] << 7) | (dec[src.charCodeAt(5)] << 2) | (dec[src.charCodeAt(6)] >> 3);
  id[4] = (dec[src.charCodeAt(6)] << 5) | dec[src.charCodeAt(7)];
  id[5] = (dec[src.charCodeAt(8)] << 3) | (dec[src.charCodeAt(9)] >> 2);
  id[6] = (dec[src.charCodeAt(9)] << 6) | (dec[src.charCodeAt(10)] << 1) | (dec[src.charCodeAt(11)] >> 4);
  id[7] = (dec[src.charCodeAt(11)] << 4) | (dec[src.charCodeAt(12)] >> 1);
  id[8] = (dec[src.charCodeAt(12)] << 7) | (dec[src.charCodeAt(13)] << 2) | (dec[src.charCodeAt(14)] >> 3);
  id[9] = (dec[src.charCodeAt(14)] << 5) | dec[src.charCodeAt(15)];
  id[10] = (dec[src.charCodeAt(16)] << 3) | (dec[src.charCodeAt(17)] >> 2);
  id[11] = (dec[src.charCodeAt(17)] << 6) | (dec[src.charCodeAt(18)] << 1) | (dec[src.charCodeAt(19)] >> 4);

  // Keep lowest 8 bits
  for (let i = 0; i < DECODED_LEN; i++) {
    id[i] = id[i] & 0xff;
  }

  return Buffer.from(id);
}

module.exports = {
  encode,
  decode,
  ENCODED_LEN,
  DECODED_LEN,
};
