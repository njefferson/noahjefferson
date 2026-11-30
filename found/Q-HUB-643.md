Q-HUB-643: The ledger marks agentEnd, servingModel and the commit-msg hook as dropped, but live agent-read.mjs line 104 holds agentEnd (used by push-guard.mjs line 287), hook-dispatch.mjs line 1078 holds servingModel (used by holdRunTier at line 1107) and branch-guard.mjs line 293 holds the commit-msg hook; R-5-4, R-5-8, R-5-11 and R-5-18 say so.

Fix in: `plans/retired/5-status-fence-seed-landing.md`. Judge these four from the live code, and not from the ledger's verdict.
