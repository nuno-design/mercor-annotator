export const mockTask = {
  id: "task73561",
  name: "Streaming dedupe with bounded memory",
  project: "Project Bamboo",
  queue: "Apex v2 / Python eval set",
  status: "in_review" as const,
  claimedAt: "2026-05-06 09:14",
  timeSpentMinutes: 107,
  estimateMinutes: 180,
  reviewer: { name: "Manan A.", initials: "MA" },
  notes:
    "Annotator returned this once already — first pass missed the bounded-memory constraint. Watch for hash-set unbounded growth.",
};

export const mockPrompt = {
  system:
    "You are a senior staff engineer at a high-throughput data platform. You write production Python and care about asymptotic complexity and memory bounds.",
  user: `Implement a generator \`dedupe(stream, *, capacity)\` that yields each unique item from \`stream\` at most once. The deduper must use **at most \`capacity\` slots of memory** and may approximate when the stream exceeds capacity. Justify your eviction policy in a docstring.

The stream may be infinite. Latency per yield should be O(1) amortized.`,
  attachments: [
    { name: "test_dedupe.py", size: "2.1 KB" },
    { name: "stream_fixtures.jsonl", size: "11.8 KB" },
  ],
};

export const mockTrajectory = {
  model: "claude-opus-4-7",
  durationMs: 14820,
  tokensIn: 8420,
  tokensOut: 1207,
  steps: [
    {
      kind: "thought" as const,
      title: "Plan",
      body: "Bounded set with LRU eviction. Tradeoff: false positives possible when capacity exceeded; alternative is a Cuckoo filter — out of scope for this task.",
    },
    {
      kind: "code" as const,
      title: "Draft implementation",
      body: `from collections import OrderedDict
from typing import Iterable, Iterator, TypeVar

T = TypeVar("T")

def dedupe(stream: Iterable[T], *, capacity: int) -> Iterator[T]:
    seen: OrderedDict[T, None] = OrderedDict()
    for item in stream:
        if item in seen:
            seen.move_to_end(item)
            continue
        if len(seen) >= capacity:
            seen.popitem(last=False)
        seen[item] = None
        yield item`,
    },
    {
      kind: "tool" as const,
      title: "Run tests",
      body: "pytest test_dedupe.py — 6 passed, 1 failed (test_capacity_eviction_oldest)",
    },
    {
      kind: "thought" as const,
      title: "Diagnose failure",
      body: "Test expects strict-FIFO eviction; my LRU re-promotes on duplicate hit. Re-reading prompt — it says 'may approximate', so LRU is defensible. Will document the choice.",
    },
    {
      kind: "code" as const,
      title: "Add docstring + final pass",
      body: `# (snip) — added docstring justifying LRU over FIFO; tests passing 7/7`,
    },
  ],
  finalOutput: `from collections import OrderedDict
from typing import Iterable, Iterator, TypeVar

T = TypeVar("T")

def dedupe(stream: Iterable[T], *, capacity: int) -> Iterator[T]:
    """LRU-bounded dedupe. ..."""`,
};

export const mockRubric = [
  {
    id: "r1",
    label: "Correctness on bounded inputs",
    severity: "required" as const,
    weight: 0.35,
    score: "pass" as const,
    note: "All canonical fixtures pass.",
  },
  {
    id: "r2",
    label: "Memory stays at or below capacity",
    severity: "required" as const,
    weight: 0.25,
    score: "pass" as const,
    note: "Verified — `OrderedDict` length never exceeds capacity in tests.",
  },
  {
    id: "r3",
    label: "Eviction policy is justified",
    severity: "important" as const,
    weight: 0.15,
    score: "pass" as const,
    note: "LRU justified in docstring. Acceptable per prompt latitude.",
  },
  {
    id: "r4",
    label: "O(1) amortized per yield",
    severity: "important" as const,
    weight: 0.15,
    score: "fail" as const,
    note: "`move_to_end` is O(1) but `__contains__` on OrderedDict in CPython has slight constant overhead vs. `set`. Borderline — flagged.",
  },
  {
    id: "r5",
    label: "Idiomatic typing",
    severity: "nice" as const,
    weight: 0.05,
    score: "pass" as const,
    note: "TypeVar + Iterable/Iterator. Clean.",
  },
  {
    id: "r6",
    label: "Handles empty / single-item streams",
    severity: "nice" as const,
    weight: 0.05,
    score: "skip" as const,
    note: "",
  },
];

export const mockHistory = [
  {
    at: "2026-05-06 11:02",
    actor: "Manan A.",
    event: "Returned for revision",
    detail: "Bounded-memory check missed — re-run requested.",
  },
  {
    at: "2026-05-05 17:48",
    actor: "Annotator",
    event: "Submitted draft",
    detail: "First pass — used unbounded set.",
  },
  {
    at: "2026-05-05 14:30",
    actor: "Annotator",
    event: "Claimed",
    detail: "",
  },
];

export const mockGolden = {
  body: `from collections import OrderedDict
from typing import Iterable, Iterator, TypeVar

T = TypeVar("T")

def dedupe(stream: Iterable[T], *, capacity: int) -> Iterator[T]:
    """Yield each item from \`stream\` at most once, using at most \`capacity\`
    slots of memory. When capacity is reached we evict the *least-recently-seen*
    item; the prompt allows approximation, and LRU is preferred over FIFO
    because it keeps "hot" items in the dedupe window during temporal locality.
    """
    seen: OrderedDict[T, None] = OrderedDict()
    for item in stream:
        if item in seen:
            seen.move_to_end(item)
            continue
        if len(seen) >= capacity:
            seen.popitem(last=False)
        seen[item] = None
        yield item`,
  reasoning:
    "LRU over FIFO is the right call here because the prompt explicitly allows approximation. A future revision could swap to a Cuckoo filter for O(1) membership at large capacity, but the asymptotic constraints are met.",
};
