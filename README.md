# xid-js

Globally unique, sortable ID generator for Node.js — **[xid](https://github.com/rs/xid) spec compliant**.

Generates 12-byte (96-bit) unique IDs that are:
- **Globally unique** — No coordination required
- **Sortable by time** — K-ordered, naturally time-sortable
- **Compact** — 20 chars base32 hex, smaller than UUID (36 chars)
- **Extractable metadata** — Timestamp, machine ID, process ID, counter

## ⚠️ Breaking Changes in v2.0

- **Base32 alphabet changed** from Crockford to hex (`0-9a-v`) for xid spec compatibility
- **API changed** — Now exports classes with full metadata extraction
- IDs from v1.x use different character set and are **not compatible** with v2.x

## Install

```bash
npm install @pottertech/xid-js
```

## Quick Start

```javascript
const { next } = require('@pottertech/xid-js');

// Simplest usage — generate a unique ID
const id = next();  // '9m4e2mr0ui3e8a215n4g'
```

## Full API

### Simple Generation

```javascript
const { next } = require('@pottertech/xid-js');

const id = next();  // Returns 20-char base32 hex string
```

### With Metadata Extraction

```javascript
const { XidGenerator } = require('@pottertech/xid-js');

const generator = new XidGenerator();
const xid = generator.generate();

console.log(xid.toString());   // '9m4e2mr0ui3e8a215n4g'
console.log(xid.time());       // Unix timestamp (seconds)
console.log(xid.date());       // Date object
console.log(xid.machine());    // Machine ID (3 bytes)
console.log(xid.pid());        // Process ID (2 bytes)
console.log(xid.counter());    // Sequence counter (3 bytes)
```

### Parse Existing IDs

```javascript
const { fromString } = require('@pottertech/xid-js');

const parsed = fromString('9m4e2mr0ui3e8a215n4g');
console.log(parsed.time());    // 1300816219
console.log(parsed.machine()); // 6342854
```

### Custom Generator (Testing/Distributed Systems)

```javascript
const { XidGenerator } = require('@pottertech/xid-js');

// Custom machine/pid/seed for testing or distributed setups
const generator = new XidGenerator({
  machineId: 0x60f486,  // 3 bytes
  pid: 0xe428,          // 2 bytes
  seed: 0x412dc9,       // 3 bytes (counter start)
});

const xid = generator.generate();
```

## ID Format

Binary (12 bytes):
```
[0:4] timestamp (seconds since Unix epoch)
[4:7] machine ID (3 bytes)
[7:9] process ID (2 bytes)
[9:12] counter (3 bytes, random start, increments)
```

String (20 chars): Base32 hex encoding `0123456789abcdefghijklmnopqrstuv`

## TypeScript

Full TypeScript definitions included:

```typescript
import { XidGenerator, Xid, next, fromString } from '@pottertech/xid-js';

const generator = new XidGenerator();
const xid: Xid = generator.generate();
const str: string = xid.toString();
```

## Comparison

| Format | Size (bytes) | String Length | Sortable | Config-free |
|--------|-------------|---------------|----------|-------------|
| UUID | 16 | 36 | ❌ | ✅ |
| Snowflake | 8 | ~20 | ✅ | ❌ (needs server) |
| MongoID | 12 | 24 | ✅ | ✅ |
| **xid** | **12** | **20** | ✅ | ✅ |

## License

MIT License — See [LICENSE](LICENSE)
