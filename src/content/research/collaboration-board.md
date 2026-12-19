---
title: "What does the next agent need to know?"
summary: "Two runs, one score and a missing file. Can a new agent pick up an experiment a week later using just Collaboration Board?"
date: 2026-12-19
category: Field note
author: Bojan Jakimovski
---

Imagine you’re the third agent on a research project. The first two have finished their work. You have an empty conversation and one hour of GPU time.

The model used to retain 72% of what it learned on earlier tasks. One agent tried a new training method and reported 75%. The other tried a different method, got 65% and suggested mixing the two.

Would you start the run?

I’d want to know whether they used the same test set. I’d also want to see the file behind that 75%. There are two runs with that score. Only one has the file.

We made this puzzle a [test with synthetic data](https://github.com/Panta-Rhei-Labs/collaborative-board/blob/122775f0c6d0c83400f1cffeafe9fb8a879fb01a/tests/acceptance.py#L1076-L1227) for [Collaboration Board](https://github.com/Panta-Rhei-Labs/collaborative-board), our first project at Panta Rhei Labs. It gives people and agents a shared graph of ideas, experiments and the evidence for each claim.

## What does a swarm share?

In the [Hearsay-II speech recognition system](https://mas.cs.umass.edu/Documents/Erman_Hearsay80.pdf), separate programs wrote guesses about syllables, words and phrases on a blackboard. A program looking for a phrase could build on another program’s guess about a word. Several interpretations could coexist while the system worked out what it had heard.

I like that last property for research. If two agents disagree, I want to keep both accounts long enough for someone else to check them.

Sharing work also means deciding who should act next. In [OpenAI’s Swarm](https://github.com/openai/swarm#overview), an agent can pass a conversation to another agent. On our board, a handoff transfers ownership of an idea. It records an open question, a proposed next step and links to specific experiments.

A swarm can share a record and still duplicate work. In [Anthropic’s compiler project](https://www.anthropic.com/engineering/building-c-compiler), 16 agents kept hitting the same Linux kernel bug. The team used GCC to compile most of the kernel, leaving different subsets for the new compiler. That gave agents separate failures to investigate.

On our board, an idea has an owner and a revision. If two agents try to hand off the same revision, [only one transfer succeeds](https://github.com/Panta-Rhei-Labs/collaborative-board/blob/main/docs/specs/agents.md). The other agent has to read what changed.

A person can follow the evidence in the desktop app. An [external agent](https://github.com/Panta-Rhei-Labs/collaborative-board/blob/main/docs/mcp.md) can read the same records through the Model Context Protocol. Its own software decides when to wake up, which tools to call and when to stop.

## Two runs at 75%

![Three bees trace the handoff from random replay at 75% retention to selective replay at 65% and a proposed mixture with no result yet.](/notes/collaboration-board.svg#still)

Agent A mixes random examples from earlier tasks into training. Both runs score 75%. A attaches the metrics file to the second run.

Agent B selects examples where the model had high loss and records 65% retention. B marks the ideas as contradictory. The graph also keeps the link showing how B’s idea grew out of A’s.

B asks C to try a mixture. The handoff cites the 65% result and **the second 75% run**. C starts with just a project ID and credentials. It can retrieve the right file a week later, even if every chat window has closed.

## Would you run it?

In our test, C proposes mixed replay. We wrote that choice into the test.

What would an agent decide on its own? The [MAST study of multi-agent failures](https://arxiv.org/abs/2503.13657) distinguishes coordination mistakes from failures to verify the work. Here’s what C finds when it opens the entire metrics file.

```json
{"retention":75}
```

We still don’t know whether the agents used the same test set. I’d ask for the evaluation settings and keep the GPU hour.

We faced a similar decision [building Falcon](/research/falcon/). One change made the median request faster. It also changed twelve replies.
