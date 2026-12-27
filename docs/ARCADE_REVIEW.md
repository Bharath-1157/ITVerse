# Arcade requirements review

The review compared v0.10.0 with the Arcade brief and the C lesson benchmark. Three independent reviewers checked scoring and persistence, educational content, and the learner interface. The revised catalog contains 82 missions across 60 programming, 12 networking, and 10 computer science missions. It has 207 main rounds and eight transfer rounds.

| Requirement | Result and evidence |
| --- | --- |
| Traditional, game-based, and combined learning | The catalog and learner preferences provide all three modes. Lessons link directly to their missions, which link back to the lesson and its walkthrough. |
| Four difficulty levels across all 12 languages | The catalog contains every level for every language. Programming missions link to 57 of the 247 programming lessons. [Mission matrix](ARCADE_COVERAGE.md) |
| Code Detective, Predict the Output, Build the Code, Memory Master, Debugging Challenge, Logic Builder, Speed Coding, and Boss Battles | All eight formats have authored missions. Typed responses, line selection, matching, and ordering are assessed. Eleven worked Canvas scenes cover packet and memory-state changes. The JavaScript warning counter and async batch boss execute the assembled program in the browser. |
| Explicit lesson and concept links | Every mission has an objective and an existing lesson ID. BGP route selection, forwarding fallback, and pointer arithmetic rounds now include their own scenario details. |
| Networking and computer science | Missions include ARP, subnetting, VLANs, TCP, OSPF, BGP, overlays, sorting, scheduling, normalization, and memory models. Hands-on protocol configurations and packet captures are available through the linked curriculum. |
| XP, levels, badges, challenges, progress, and rankings | Server scoring caps repeated XP and records attempts and hints. Daily and weekly challenges use UTC. The account keeps earned streak badges, and public ranking requires consent. |
| Adaptive practice and speed | Two misses reveal the authored hint and a lesson link. Clean runs unlock the next difficulty. Four missions have a fresh transfer case. Timed runs close at the final answer, and expired runs continue as untimed practice. The first-match mission compares deterministic callback counts to teach work efficiency. |
| Visuals, keyboard, touch, and recovery | The Canvas data has the same states in text. The ARP scenario traces Ethernet broadcast, target protocol address, and IPv4 destination. Draft answers survive hints and lesson detours within the same tab, including guest resume. Verified in Chromium, Firefox, and WebKit. |
| Account and course progress | Private runs persist in SQLite. Combined course progress counts a mastered first run or fresh transfer case alongside completed lessons. Clean replays of the same disclosed answers can improve the Arcade best score and unlock difficulty, while fresh evidence determines course credit. |
| Execution and testing | Selected JavaScript executes in the existing isolated browser worker. Native code evidence is compiled or interpreted when fixtures run, and learners receive local commands. Gameplay submissions are graded as structured responses. |
| C benchmark and overall curriculum quality | The C lesson retains the interactive data-model table, native probe, and original examples. The audit checks observable structure across all 247 programming lessons. Technical depth and professional readiness require further editorial review. [Programming matrix](CURRICULUM_COMPLETION_MATRIX.md) |

## Remaining coverage

Most missions use a single authored set of questions. Add transfer cases wherever learners should be able to produce fresh course evidence after studying a worked answer. The Arcades for native languages still use local toolchains and reference programs. Longer submitted-program boss projects and broader concept-specific coverage remain open. The curriculum matrices record the remaining programming and networking topics and hands-on work. [Programming matrix](CURRICULUM_COMPLETION_MATRIX.md) · [Networking matrix](NETWORKING_COVERAGE_MATRIX.md)
