'use strict';

const os = require('os');
const crypto = require('crypto');
const base32 = require('./base32');

/**
 * XidGenerator - Configurable unique ID generator
 *
 * Generates globally unique, sortable IDs compatible with Go/PHP xid implementations.
 * IDs are 12 bytes binary (96 bits) or 20 chars base32 hex string.
 *
 * Structure:
 * - 4 bytes: timestamp (seconds since Unix epoch)
 * - 3 bytes: machine ID (derived from hostname or random)
 * - 2 bytes: process ID
 * - 3 bytes: counter (random start, increments)
 */
class XidGenerator {
  /**
   * @param {Object} options - Generator options
   * @param {number} [options.machineId] - Custom 3-byte machine ID (0-16777215)
   * @param {number} [options.pid] - Custom process ID (0-65535)
   * @param {number} [options.seed] - Custom counter seed (0-16777215)
   */
  constructor(options = {}) {
    this.machineId = options.machineId !== undefined
      ? options.machineId & 0xffffff
      : this._deriveMachineId();
    this.pid = options.pid !== undefined
      ? options.pid & 0xffff
      : process.pid & 0xffff;
    this.counter = options.seed !== undefined
      ? options.seed & 0xffffff
      : this._randomInt();
    this.lastTime = 0;
  }

  /**
   * Generate a random 24-bit integer
   * @returns {number}
   * @private
   */
  _randomInt() {
    return crypto.randomBytes(3).readUIntBE(0, 3);
  }

  /**
   * Derive machine ID from hostname or random bytes
   * @returns {number}
   * @private
   */
  _deriveMachineId() {
    const hostname = os.hostname();
    if (!hostname) {
      return this._randomInt();
    }
    return crypto.createHash('md5')
      .update(hostname)
      .digest()
      .slice(0, 3)
      .readUIntBE(0, 3);
  }

  /**
   * Generate a new unique ID
   * @returns {Xid}
   */
  generate() {
    const now = Math.floor(Date.now() / 1000);

    // Reset counter if time changed (xid spec behavior)
    if (now !== this.lastTime) {
      this.lastTime = now;
    }

    const c = this.counter & 0xffffff;
    this.counter += 1;

    const buff = Buffer.allocUnsafe(12);
    buff.writeUInt32BE(now, 0);
    buff.writeUIntBE(this.machineId, 4, 3);
    buff.writeUInt16BE(this.pid, 7);
    buff.writeUIntBE(c, 9, 3);

    return new Xid(buff);
  }

  /**
   * Parse an ID from its string representation
   * @param {string} str - 20 character xid string
   * @returns {Xid}
   * @throws {Error} if string is invalid
   */
  static fromString(str) {
    return new Xid(base32.decode(str));
  }
}

/**
 * Xid - Represents a unique ID with metadata extraction
 */
class Xid {
  /**
   * @param {Buffer} value - 12 byte buffer
   */
  constructor(value) {
    if (!Buffer.isBuffer(value) || value.length !== 12) {
      throw new Error('Xid value must be a 12-byte Buffer');
    }
    this.value = value;
  }

  /**
   * Get timestamp (seconds since Unix epoch)
   * @returns {number}
   */
  time() {
    return this.value.readUInt32BE(0);
  }

  /**
   * Get timestamp as Date object
   * @returns {Date}
   */
  date() {
    return new Date(this.time() * 1000);
  }

  /**
   * Get machine ID (3 bytes)
   * @returns {number}
   */
  machine() {
    return this.value.readUIntBE(4, 3);
  }

  /**
   * Get machine ID as hex string
   * @returns {string}
   */
  machineHex() {
    return this.value.slice(4, 7).toString('hex');
  }

  /**
   * Get process ID (2 bytes)
   * @returns {number}
   */
  pid() {
    return this.value.readUInt16BE(7);
  }

  /**
   * Get counter (3 bytes)
   * @returns {number}
   */
  counter() {
    return this.value.readUIntBE(9, 3);
  }

  /**
   * Encode to base32 hex string
   * @returns {string}
   */
  toString() {
    return base32.encode(this.value);
  }

  /**
   * Compare two Xids for equality
   * @param {Xid} other
   * @returns {boolean}
   */
  equals(other) {
    return other instanceof Xid && this.value.equals(other.value);
  }

  /**
   * Compare two Xids for ordering
   * @param {Xid} other
   * @returns {number} -1, 0, or 1
   */
  compare(other) {
    return this.value.compare(other.value);
  }
}

// Default singleton instance for backward compatibility
const defaultGenerator = new XidGenerator();

/**
 * Generate a new unique ID (backward compatible)
 * @returns {string}
 */
function next() {
  return defaultGenerator.generate().toString();
}

module.exports = {
  XidGenerator,
  Xid,
  next,
  fromString: XidGenerator.fromString,
};
