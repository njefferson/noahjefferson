Q-HUB-617: The start cases of the dispatcher's suite that run from a hub copy with no plans/native/roles folder, the run cases' world among them, now print one stderr line that the roles were not written at the user level, and no case asserts an empty stderr there, so none went red.

Fix in: `guard-cases/dispatch.mjs`. Give the run cases' hub copy a plans/native/roles folder, or have the cases that read stderr state that the one line is expected, so the line is not mistaken for a fault.
