Q-HUB-646: The commit hook still calls plan-scope-check.mjs, a shell that always passes (Q-HUB-587 is open; R-5-32).

Fix in: `plan-scope-check.mjs`. Judge the scope check with Q-HUB-587, and restore it or take the call out of the commit hook.
