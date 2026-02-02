'use strict';

const { XidGenerator, Xid, next, fromString } = require('../lib/xid');

describe('xid generator tests', () => {
  test('next() returns 20-character string', () => {
    const id = next();
    expect(id.length).toBe(20);
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^[0-9a-v]{20}$/); // hex base32 alphabet
  });

  test('ids can be sorted in generating order', () => {
    const id1 = next();
    const id2 = next();
    const id3 = next();
    expect(id1.localeCompare(id2)).toBeLessThan(0);
    expect(id1.localeCompare(id3)).toBeLessThan(0);
    expect(id3.localeCompare(id2)).toBeGreaterThan(0);
    expect([id3, id2, id1].sort()).toEqual([id1, id2, id3]);
  });

  test('XidGenerator.create() returns Xid instance', () => {
    const generator = new XidGenerator();
    const xid = generator.generate();
    expect(xid).toBeInstanceOf(Xid);
    expect(xid.value).toBeInstanceOf(Buffer);
    expect(xid.value.length).toBe(12);
  });

  test('Xid metadata extraction', () => {
    const generator = new XidGenerator({
      machineId: 0x60f486,
      pid: 0xe428,
      seed: 0x412dc9,
    });
    const xid = generator.generate();

    expect(xid.machine()).toBe(0x60f486);
    expect(xid.pid()).toBe(0xe428);
    // Counter gets incremented after use
    expect(xid.counter()).toBe(0x412dc9);
  });

  test('Xid time extraction', () => {
    const before = Math.floor(Date.now() / 1000);
    const generator = new XidGenerator();
    const xid = generator.generate();
    const after = Math.floor(Date.now() / 1000);

    expect(xid.time()).toBeGreaterThanOrEqual(before);
    expect(xid.time()).toBeLessThanOrEqual(after);
  });

  test('Xid.date() returns Date object', () => {
    const generator = new XidGenerator();
    const xid = generator.generate();
    const date = xid.date();

    expect(date).toBeInstanceOf(Date);
    expect(date.getTime()).toBe(xid.time() * 1000);
  });

  test('Xid machineHex() returns 6-char hex string', () => {
    const generator = new XidGenerator({ machineId: 0xabcdef });
    const xid = generator.generate();

    expect(xid.machineHex()).toBe('abcdef');
    expect(xid.machineHex()).toHaveLength(6);
  });

  test('Xid.toString() returns 20-char string', () => {
    const generator = new XidGenerator();
    const xid = generator.generate();
    const str = xid.toString();

    expect(str).toHaveLength(20);
    expect(str).toMatch(/^[0-9a-v]{20}$/);
  });

  test('Xid.equals() works correctly', () => {
    const generator = new XidGenerator();
    const xid1 = generator.generate();
    const xid2 = XidGenerator.fromString(xid1.toString());

    expect(xid1.equals(xid2)).toBe(true);

    const xid3 = generator.generate();
    expect(xid1.equals(xid3)).toBe(false);
  });

  test('Xid.compare() works correctly', () => {
    const generator = new XidGenerator();
    const xid1 = generator.generate();
    const xid2 = generator.generate();

    expect(xid1.compare(xid2)).toBeLessThan(0);
    expect(xid2.compare(xid1)).toBeGreaterThan(0);
    expect(xid1.compare(xid1)).toBe(0);
  });

  test('fromString() parses valid xid', () => {
    const generator = new XidGenerator({
      machineId: 0x60f486,
      pid: 0xe428,
      seed: 0x412dc9,
    });
    const original = generator.generate();
    const str = original.toString();
    const parsed = fromString(str);

    expect(parsed.equals(original)).toBe(true);
    expect(parsed.machine()).toBe(original.machine());
    expect(parsed.pid()).toBe(original.pid());
    expect(parsed.counter()).toBe(original.counter());
    expect(parsed.time()).toBe(original.time());
  });

  test('fromString() throws on invalid input', () => {
    expect(() => fromString('')).toThrow('Invalid id string');
    expect(() => fromString('too-short')).toThrow('Invalid id string');
    expect(() => fromString('b86oelhmcgq29jqjd91gb86oelhmcgq29jqjd91g')).toThrow('Invalid id string'); // 40 chars
    expect(() => fromString('XXXXXXXXXXXXXXXXXXXX')).toThrow('Invalid character');
  });

  test('XidGenerator.fromString() static method works', () => {
    const str = next();
    const xid = XidGenerator.fromString(str);
    expect(xid).toBeInstanceOf(Xid);
    expect(xid.toString()).toBe(str);
  });

  test('Xid throws on invalid buffer', () => {
    expect(() => new Xid(Buffer.alloc(11))).toThrow('12-byte');
    expect(() => new Xid(Buffer.alloc(13))).toThrow('12-byte');
    expect(() => new Xid('not-a-buffer')).toThrow('12-byte');
  });

  test('generator with custom pid', () => {
    const generator = new XidGenerator({ pid: 12345 });
    const xid = generator.generate();
    expect(xid.pid()).toBe(12345);
  });

  test('generator counter increments', () => {
    const generator = new XidGenerator({ seed: 100 });
    const xid1 = generator.generate();
    const xid2 = generator.generate();

    expect(xid2.counter()).toBe(xid1.counter() + 1);
  });

  test('multiple generators are independent', () => {
    const gen1 = new XidGenerator({ machineId: 1, pid: 1, seed: 1 });
    const gen2 = new XidGenerator({ machineId: 2, pid: 2, seed: 1 });

    const xid1 = gen1.generate();
    const xid2 = gen2.generate();

    expect(xid1.machine()).toBe(1);
    expect(xid2.machine()).toBe(2);
    expect(xid1.pid()).toBe(1);
    expect(xid2.pid()).toBe(2);
  });
});
