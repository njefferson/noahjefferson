Q-HUB-669: A restart of the container can bring plan mode back to the main thread and to every agent sent after it while a page stands approved. On 7 and 11 November 2026 agents sent under such a mode stopped at the harness's notice or ended with no hand-back. Item P-345 was retired on 13 November 2026 with its trial not made, because a restart is an event that no step can make.

Fix in: `plans/native/running.md`. At the next restart that restores plan mode under a run, the session reads what it did to the run's agents and writes on the running page the one act that clears it.
