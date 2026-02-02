'use strict';

const base32 = require('../lib/base32');

describe('base32 encoding utilities tests', () => {
  test('encode returns string (xid spec - no padding)', () => {
    const id = Buffer.from([0x4d, 0x88, 0xe1, 0x5b, 0x60, 0xf4, 0x86, 0xe4, 0x28, 0x41, 0x2d, 0xc9]);
    const result = base32.encode(id);
    expect(typeof result).toBe('string');
    expect(result).toBe('9m4e2mr0ui3e8a215n4g');
  });

  test('encode requires exactly 12 bytes', () => {
    expect(() => base32.encode(Buffer.alloc(11))).toThrow('Invalid id length');
    expect(() => base32.encode(Buffer.alloc(13))).toThrow('Invalid id length');
  });

  test('decode returns 12-byte Buffer', () => {
    const str = '9m4e2mr0ui3e8a215n4g';
    const result = base32.decode(str);
    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBe(12);
    expect(Array.from(result)).toEqual([0x4d, 0x88, 0xe1, 0x5b, 0x60, 0xf4, 0x86, 0xe4, 0x28, 0x41, 0x2d, 0xc9]);
  });

  test('decode requires exactly 20 chars', () => {
    expect(() => base32.decode('')).toThrow('Invalid id string');
    expect(() => base32.decode('short')).toThrow('Invalid id string');
    expect(() => base32.decode('b86oelhmcgq29jqjd91gb86oelhmcgq29jqjd91g')).toThrow('Invalid id string'); // 40 chars
  });

  test('decode throws on invalid characters', () => {
    // Crockford alphabet includes characters NOT in hex base32
    expect(() => base32.decode('xxxxxxxxxxxxxxxxxxxx')).toThrow('Invalid character');
    // 'w' is in xid alphabet (0-9a-v), 'x' is not
    expect(() => base32.decode('9m4e2mr0ui3e8a215n4x')).toThrow('Invalid character');
  });

  test('encode/decode roundtrip', () => {
    const original = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
    const encoded = base32.encode(original);
    const decoded = base32.decode(encoded);
    expect(decoded.equals(original)).toBe(true);
  });

  test('encode/decode roundtrip with max values', () => {
    const original = Buffer.from([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]);
    const encoded = base32.encode(original);
    const decoded = base32.decode(encoded);
    expect(decoded.equals(original)).toBe(true);
  });

  test('encode uses correct hex base32 alphabet', () => {
    const id = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
    const encoded = base32.encode(id);
    // All zeros should encode to all zeros in base32
    expect(encoded).toMatch(/^[0v]+$/);
  });

  test('constants are defined', () => {
    expect(base32.ENCODED_LEN).toBe(20);
    expect(base32.DECODED_LEN).toBe(12);
  });

  test('decode zero id', () => {
    const decoded = base32.decode('00000000000000000000');
    expect(decoded.length).toBe(12);
    expect(Array.from(decoded)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  test('xid spec test vector', () => {
    // Test vector from PHP version
    const id = Buffer.from([0x4d, 0x88, 0xe1, 0x5b, 0x60, 0xf4, 0x86, 0xe4, 0x28, 0x41, 0x2d, 0xc9]);
    const expected = '9m4e2mr0ui3e8a215n4g';

    expect(base32.encode(id)).toBe(expected);
    expect(Array.from(base32.decode(expected))).toEqual([0x4d, 0x88, 0xe1, 0x5b, 0x60, 0xf4, 0x86, 0xe4, 0x28, 0x41, 0x2d, 0xc9]);
  });
});
