Q-HUB-676: The first refusal of an agent's change of directory writes a mark file beside the latch, and the second refusal reads it. The step that built the hold on an agent's writes finds the agent's own record by its id, and the mark was not moved to a reading of that record.

Fix in: `hook-dispatch.mjs`, `guard-cases/dispatch.mjs`. The first refusal is read from the agent's own record, and no mark file is written.
