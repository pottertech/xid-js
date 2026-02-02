/**
 * Xid-js - Globally unique, sortable ID generator
 *
 * Generates 12-byte (96-bit) unique IDs compatible with the Go xid spec.
 * String representation is 20 characters of base32 hex encoding.
 *
 * ID Structure:
 * - 4 bytes: timestamp (seconds since Unix epoch)
 * - 3 bytes: machine ID
 * - 2 bytes: process ID
 * - 3 bytes: counter
 *
 * @example
 * const { next, XidGenerator, fromString } = require('@pottertech/xid-js');
 *
 * // Quick generation
 * const id = next(); // '9m4e2mr0ui3e8a215n4g'
 *
 * // With metadata extraction
 * const generator = new XidGenerator();
 * const xid = generator.generate();
 * console.log(xid.time());     // Unix timestamp
 * console.log(xid.machine());  // Machine ID
 * console.log(xid.pid());      // Process ID
 * console.log(xid.counter());  // Sequence counter
 *
 * // Parse existing ID
 * const parsed = fromString('9m4e2mr0ui3e8a215n4g');
 * console.log(parsed.date());  // Date object
 */

/**
 * Unique ID value with metadata extraction
 */
export class Xid {
  /** Raw 12-byte buffer */
  readonly value: Buffer;

  constructor(value: Buffer);

  /** Get timestamp (seconds since Unix epoch) */
  time(): number;

  /** Get timestamp as Date object */
  date(): Date;

  /** Get machine ID (3 bytes as number) */
  machine(): number;

  /** Get machine ID as hex string */
  machineHex(): string;

  /** Get process ID (2 bytes) */
  pid(): number;

  /** Get counter (3 bytes) */
  counter(): number;

  /** Encode to base32 hex string */
  toString(): string;

  /** Compare equality with another Xid */
  equals(other: Xid): boolean;

  /** Compare ordering with another Xid (-1, 0, 1) */
  compare(other: Xid): number;
}

/**
 * Options for XidGenerator
 */
export interface XidGeneratorOptions {
  /** Custom machine ID (0-16777215, 3 bytes) */
  machineId?: number;

  /** Custom process ID (0-65535, 2 bytes) */
  pid?: number;

  /** Custom counter seed (0-16777215, 3 bytes) */
  seed?: number;
}

/**
 * Configurable unique ID generator
 */
export class XidGenerator {
  readonly machineId: number;
  readonly pid: number;
  counter: number;
  lastTime: number;

  constructor(options?: XidGeneratorOptions);

  /** Generate a new unique ID */
  generate(): Xid;

  /** Parse an ID from its string representation */
  static fromString(str: string): Xid;
}

/**
 * Generate a new unique ID (backward compatible, uses singleton)
 * @returns 20-character base32 hex string
 */
export function next(): string;

/**
 * Parse an ID from its string representation
 * @param str - 20 character xid string
 * @throws {Error} if string is invalid
 */
export function fromString(str: string): Xid;
