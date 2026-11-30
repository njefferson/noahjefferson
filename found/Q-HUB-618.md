Q-HUB-618: The run script reads a step's word from the first line of its answer alone, and the harness can put a line of its own before an agent's answer when the answer matches a pattern it flags. On 29 November 2026 a step of the apps' side ended DONE on the line after that notice, and the run stopped on it as NO WORD.

Fix in: `plans/native/run-page.js`. Read the word from the first line of the answer that is not a notice the harness put before it, and keep the stop for an answer that carries no word at all.
