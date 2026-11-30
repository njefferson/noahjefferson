Q-HUB-631: hook-dispatch.mjs wires PreModelSwitch, PostModelSwitch and ConfigChange (line 79) and runs no repository hook for them (line 89), but has no branch that prints at a switch or records a change.

Fix in: `hook-dispatch.mjs`. Judge whether the switch lines and the record of a configuration change come back, and wire them if they do.
