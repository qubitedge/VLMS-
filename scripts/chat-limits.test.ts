import assert from "node:assert/strict";

import { chatLimitMessage, createLimiter, recentMessages } from "../src/lib/chat-limits.ts";

const hit = createLimiter({ max: 2, windowMs: 1000 });
assert.deepEqual([hit("a", 0), hit("a", 1), hit("a", 500)], [0, 0, 1]);
assert.equal(hit("b", 500), 0, "another key has its own count");
assert.equal(hit("a", 1000), 0, "a new window starts fresh");

for (let i = 0; i < 20; i++) assert.equal(chatLimitMessage("1.1.1.1", 0), null);
assert.match(chatLimitMessage("1.1.1.1", 0) ?? "", /60 seconds/);
assert.equal(chatLimitMessage("2.2.2.2", 0), null);

// One address, 20 a minute: the daily limit stops it at 400
let allowed = 0;
for (let m = 1; m <= 60; m++)
  for (let i = 0; i < 20; i++) if (!chatLimitMessage("3.3.3.3", m * 60_000)) allowed++;
assert.equal(allowed, 400);

// Many addresses: the shared limit stops them at 3000 (421 already used above)
allowed = 0;
for (let i = 0; i < 5000; i++) if (!chatLimitMessage(`ip-${i}`, 3_600_001)) allowed++;
assert.equal(allowed, 3000 - 421);

const m = (n: number) => ({ content: "x".repeat(n) });
assert.equal(recentMessages([m(5), m(5), m(5)], 10).length, 2);
assert.equal(recentMessages([m(5), m(50)], 10).length, 1);
assert.equal(recentMessages([m(1), m(1)], 10).length, 2);
console.log("chat-limits: ok");
