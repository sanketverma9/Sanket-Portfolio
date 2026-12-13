"""Independent reference: durable execution across a non-atomic API boundary.

SQLite stands in for two separate systems. No credentials or external calls.
The remote contract is explicit: a stable key is atomically bound to a payload.
Without that contract, an uncertain request must not be automatically replayed.
"""
import hashlib
import json
import sqlite3
from contextlib import contextmanager


class Conflict(ValueError):
    pass


class LostResponse(RuntimeError):
    pass


def fingerprint(payload):
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(raw.encode()).hexdigest()


@contextmanager
def transaction(path):
    db = sqlite3.connect(path, timeout=10)
    try:
        db.execute("BEGIN IMMEDIATE")
        yield db
        db.commit()
    except BaseException:
        db.rollback()
        raise
    finally:
        db.close()


class Remote:
    """A synthetic remote with atomic key deduplication; never a real SAP adapter."""
    supports_idempotency = True

    def __init__(self, path):
        self.path = path
        with transaction(path) as db:
            db.execute("CREATE TABLE IF NOT EXISTS effects (key TEXT PRIMARY KEY, fingerprint TEXT NOT NULL)")

    def apply(self, key, digest, lose_response=False):
        with transaction(self.path) as db:
            existing = db.execute("SELECT fingerprint FROM effects WHERE key=?", (key,)).fetchone()
            if existing and existing[0] != digest:
                raise Conflict("Remote key bound to a different payload")
            if not existing:
                db.execute("INSERT INTO effects VALUES (?,?)", (key, digest))
        if lose_response:
            raise LostResponse("Remote committed; acknowledgement lost")
        return digest

    def lookup(self, key):
        with transaction(self.path) as db:
            row = db.execute("SELECT fingerprint FROM effects WHERE key=?", (key,)).fetchone()
        return row[0] if row else None

    def count(self):
        with transaction(self.path) as db:
            return db.execute("SELECT count(*) FROM effects").fetchone()[0]


class Executor:
    def __init__(self, path, remote):
        self.path, self.remote = path, remote
        with transaction(path) as db:
            db.execute("CREATE TABLE IF NOT EXISTS jobs (key TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('ready','unknown','complete')))")

    def submit(self, key, payload):
        if not isinstance(key, str) or not key.strip():
            raise ValueError("A stable nonempty operation key is required")
        digest = fingerprint(payload)
        with transaction(self.path) as db:
            row = db.execute("SELECT fingerprint FROM jobs WHERE key=?", (key,)).fetchone()
            if row and row[0] != digest:
                raise Conflict("Local key bound to a different payload")
            if not row:
                db.execute("INSERT INTO jobs VALUES (?,?,'ready')", (key, digest))

    def _row(self, db, key):
        row = db.execute("SELECT fingerprint,state FROM jobs WHERE key=?", (key,)).fetchone()
        if not row:
            raise KeyError(key)
        return row

    def state(self, key):
        with transaction(self.path) as db:
            return self._row(db, key)[1]

    def _complete(self, key, receipt):
        with transaction(self.path) as db:
            digest, state = self._row(db, key)
            if digest != receipt or state not in ("unknown", "complete"):
                raise Conflict("Receipt cannot prove this operation")
            db.execute("UPDATE jobs SET state='complete' WHERE key=?", (key,))

    def execute(self, key, *, replay=False, lose_response=False, crash_before_record=False):
        # Persist uncertainty BEFORE attempting any side effect.
        with transaction(self.path) as db:
            digest, state = self._row(db, key)
            if state == "complete":
                return "complete"
            if state == "unknown" and not (replay and self.remote.supports_idempotency):
                return "unknown"
            db.execute("UPDATE jobs SET state='unknown' WHERE key=?", (key,))
        receipt = self.remote.apply(key, digest, lose_response=lose_response)
        if crash_before_record:
            raise LostResponse("Local completion record not written")
        self._complete(key, receipt)
        return "complete"

    def reconcile(self, key):
        with transaction(self.path) as db:
            digest, state = self._row(db, key)
        if state != "unknown":
            return state
        receipt = self.remote.lookup(key)
        if receipt is None:
            # Absence alone is not evidence that an in-flight request will not commit.
            return self.state(key)
        if receipt != digest:
            raise Conflict("Remote evidence belongs to a different payload")
        self._complete(key, receipt)
        return "complete"
