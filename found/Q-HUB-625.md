Q-HUB-625: A send that wrote entries read files through Bash (ls, wc, cat of .githooks/pre-commit, git status) outside the agent rules' line that files are read with Read or Grep; nothing was written through them.

Not placed: `agent-rules.md`. Note the use of Bash for reads by a worker, and say whether the rule needs a catch.
