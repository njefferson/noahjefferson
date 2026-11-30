Q-HUB-637: The live text of doctrine/hub.md, doctrine/never.md, doctrine/plans.md and agent-rules.md line 7 still names plan-guard.mjs, approved-plan-guard.mjs and the plan check as refusing things, while plan-guard.mjs is a 34-line shell and approved-plan-guard.mjs, report.mjs and plan-fence.mjs are not in the tree, so a session reading those pages is told of refusals that no code makes.

Fix in: `doctrine/hub.md`, `doctrine/never.md`, `doctrine/plans.md`, `agent-rules.md`. Judge each plan-guard refusal named in the live pages: restore the code, or reword the page to say what holds.
