# Meridian

Meridian is a software engineering agent I built from first principles. You give it a task like "this test fails, fix it". It explores the repository, edits code, runs the tests, and stops when it believes it is done. A separate grader then decides whether it actually was, using tests the agent never saw.

I built it around the two things most agent demos skip: a **real sandbox** and an **evaluation harness that does not trust the agent**.

No agent framework is used. The loop, the model gateway, the sandbox, the tools and the eval harness are about 1,600 statements of typed Python, covered by 93 tests at 95% line coverage, and clean under `mypy --strict`.

## How it is put together

- **Agent loop.** A budgeted tool-calling loop. One step is one model call plus the tool calls it asks for. Every run ends in an explicit state: completed, budget exceeded, or failed. The loop caps steps (30) and cost ($1.00) by default, detects stalls (repeated identical calls, empty responses), and compacts old tool output when the context grows.
- **Model gateway.** A provider-neutral message format with two adapters behind it: Gemini, and any OpenAI-compatible endpoint. The router fails over across API keys and models, retries with jittered backoff, and tracks the cost of every call.
- **Tools.** Six tools, all typed with pydantic: `list_dir`, `read_file`, `search`, `edit_file`, `write_file` and `bash`.
- **Sandbox.** Every command the agent runs goes through bubblewrap with all Linux namespaces unshared: no network, no host home directory, a read-only system, a throwaway `/tmp`, and only the task workspace writable. The host environment is not inherited, secrets are scrubbed from output, and each command has a timeout and an output cap.
- **Eval harness.** Benchmark tasks, a deterministic grader, trajectory recording, replay, and a report with confidence intervals.
- **CLI.** `meridian run` for a single task, and `meridian eval run`, `eval show` and `eval replay` for the benchmark.

## An evaluation the agent cannot game

An agent that is told "make the tests pass" has an easy way out: edit the tests. The grader is built so that this does not work.

- It checks, in order: did the agent change anything, did it tamper with tests, do the public tests pass, do the hidden tests pass.
- Test files and test configuration (`conftest.py`, `pytest.ini`, `pyproject.toml` and similar) are compared byte for byte against the original task. Any change fails the run.
- Hidden tests are copied into the workspace only after the agent has stopped, and removed afterwards. The agent never sees them.
- The grader is plain code. No model decides whether a run passed.

## Recorded runs and model-free replay

Every run is saved as one JSON trajectory: each model turn, each tool call, each result. Replay feeds those recorded turns back through the real loop with zero API calls and checks that every tool call still succeeds or fails the way it did before.

That gives me regression tests for the agent itself. I can change the loop, the tools or the sandbox and re-run old trajectories for free, without paying for model calls or fighting model randomness.

## Decisions I can defend

The repository has a written decision record for each of these:

- **A custom loop over a framework.** I wanted every termination state, budget and retry to be explicit and testable, and to understand each line that runs between the model and the shell.
- **Bubblewrap over containers.** Namespace isolation starts in milliseconds and needs no daemon, which matters when every tool call spawns a sandbox. The cost is that there are no CPU or memory limits yet.
- **Replay compares outcomes, not text.** Comparing exact output would make replays break on harmless changes, so replay checks tool success per step. The cost is that output-only regressions go unnoticed.

## Where it stands

- The benchmark is six Python bug-fix tasks, each with a repository, hidden tests and a reference solution. It is a smoke test for the harness, not a ranking benchmark.
- The reference solutions pass the grader on every task, which shows the tasks are solvable and the grader is sound.
- With `gpt-oss-120b` (three trials per task, run through an OpenAI-compatible gateway) the agent resolved **16 of 18 runs (88.9%, 95% CI 67% to 97%)** and solved every task on its first trial. Both failures were on one task: one run hit the step budget, one passed the public tests but failed the hidden ones.
- About one tool call in five was invalid, almost always a `bash` call with missing arguments, which the agent then retried correctly.
- A second model, `deepseek-v4-flash`, was rate limited by the free gateway in 10 of its 18 runs. That exposed a gap: a provider outage is currently scored as an agent failure. Separating the two is next.
- It supports Python and pytest tasks.

## Next

- Larger, SWE-bench style tasks.
- A container sandbox with CPU and memory limits.
- A second model provider.
- Checkpoint and resume for long runs.
- A prompt-injection test suite.
