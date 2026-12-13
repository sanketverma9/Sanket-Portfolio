import concurrent.futures
import tempfile
import unittest
from pathlib import Path
from workflow import Conflict, Executor, LostResponse, Remote


class NonIdempotent(Remote):
    supports_idempotency = False

    def __init__(self, path):
        super().__init__(path)
        self.calls = 0

    def apply(self, *args, **kwargs):
        self.calls += 1
        return super().apply(*args, **kwargs)


class WorkflowTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.local = Path(self.tmp.name) / "local.db"
        self.remote_path = Path(self.tmp.name) / "remote.db"
        self.remote = Remote(self.remote_path)
        self.engine = Executor(self.local, self.remote)
        self.engine.submit("operation-1", {"target": "fictional", "version": 2})

    def restart(self):
        return Executor(self.local, Remote(self.remote_path))

    def test_normal_completion_and_repeat(self):
        self.assertEqual(self.engine.execute("operation-1"), "complete")
        self.assertEqual(self.restart().execute("operation-1"), "complete")
        self.assertEqual(self.remote.count(), 1)

    def test_lost_response_recovers_without_replay(self):
        with self.assertRaises(LostResponse):
            self.engine.execute("operation-1", lose_response=True)
        engine = self.restart()
        self.assertEqual(engine.state("operation-1"), "unknown")
        self.assertEqual(engine.reconcile("operation-1"), "complete")
        self.assertEqual(self.remote.count(), 1)

    def test_crash_before_local_completion(self):
        with self.assertRaises(LostResponse):
            self.engine.execute("operation-1", crash_before_record=True)
        self.assertEqual(self.restart().reconcile("operation-1"), "complete")
        self.assertEqual(self.remote.count(), 1)

    def test_idempotent_replay_after_timeout(self):
        with self.assertRaises(LostResponse):
            self.engine.execute("operation-1", lose_response=True)
        self.assertEqual(self.restart().execute("operation-1", replay=True), "complete")
        self.assertEqual(self.remote.count(), 1)

    def test_conflicting_payload_rejected(self):
        with self.assertRaises(Conflict):
            self.engine.submit("operation-1", {"target": "different"})
        self.assertEqual(self.remote.count(), 0)

    def test_equivalent_payload_reuses_key(self):
        self.engine.submit("operation-1", {"version": 2, "target": "fictional"})
        self.assertEqual(self.engine.execute("operation-1"), "complete")
        self.assertEqual(self.remote.count(), 1)

    def test_uncertain_non_idempotent_operation_never_replayed(self):
        remote = NonIdempotent(self.remote_path)
        engine = Executor(self.local, remote)
        with self.assertRaises(LostResponse):
            engine.execute("operation-1", lose_response=True)
        self.assertEqual(engine.execute("operation-1", replay=True), "unknown")
        self.assertEqual(remote.calls, 1)
        self.assertEqual(engine.reconcile("operation-1"), "complete")

    def test_missing_remote_evidence_remains_unknown(self):
        class Offline(Remote):
            def apply(self, *args, **kwargs):
                raise LostResponse("Connection failed before acknowledgement")
        engine = Executor(self.local, Offline(self.remote_path))
        with self.assertRaises(LostResponse):
            engine.execute("operation-1")
        self.assertEqual(self.restart().reconcile("operation-1"), "unknown")
        self.assertEqual(self.remote.count(), 0)

    def test_mismatched_remote_receipt_never_marks_complete(self):
        self.remote.apply("operation-1", "different-digest")
        with self.assertRaises(Conflict):
            self.engine.execute("operation-1")
        with self.assertRaises(Conflict):
            self.engine.reconcile("operation-1")
        self.assertEqual(self.engine.state("operation-1"), "unknown")

    def test_concurrent_idempotent_replays_single_effect(self):
        with self.assertRaises(LostResponse):
            self.engine.execute("operation-1", lose_response=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            states = list(pool.map(lambda _: self.restart().execute("operation-1", replay=True), range(20)))
        self.assertEqual(set(states), {"complete"})
        self.assertEqual(self.remote.count(), 1)

    def test_invalid_key_and_unknown_operation(self):
        with self.assertRaises(ValueError):
            self.engine.submit(" ", {})
        with self.assertRaises(KeyError):
            self.engine.execute("missing")


if __name__ == "__main__":
    unittest.main()
