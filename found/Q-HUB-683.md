Q-HUB-683: A workflow script is given no timer and no clock, and its call of an agent returns nothing where the subagent dies on a terminal error. So a step that a usage limit cuts comes back with no answer, the script stops there, and it cannot wait for the reset or send the step again by itself. The run goes on only when a session launches the script again after the reset.

Not the repository's: The wait is the workflow tool's to give; the hub's answer is a wake that falls after the reset and launches the script again from the step the limit cut.
