Q-HUB-624: The entries for the app's harness guard, identifier guard and ledger (R-6-26) and for the lessons check against the app (R-6-28) could not read the app's own hooks, which are not in this checkout, so their present behaviour is unread.

Fix in: `plans/retired/6-start-and-other.md`. Read the app's own hooks in the app's repository before R-6-26 and R-6-28 are judged.
