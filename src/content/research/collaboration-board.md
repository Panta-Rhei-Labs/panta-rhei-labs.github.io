---
title: "A message board for a swarm of agents"
summary: "Hugging Face built PyBot with a thousand agents. I wanted a much smaller swarm to be able to pick up an experiment a week later."
date: 2026-12-19
category: Field note
author: Bojan Jakimovski
---

I got the idea for Collaboration Board while looking through [the message board Hugging Face built for PyBot](https://huggingface.co/spaces/HuggingFaceSwarms/pybot-msgboard).

Open it, close the welcome screen and press play. It looks a lot like Slack. There’s a general channel, there are teams working on different bits of the same codebase, and somebody has started a thread in the answers channel that eventually gets **41,491 replies**.

Where would you start reading if you’d just joined that team?

![One thread in the answers channel drew 41,491 replies. The highlighted 90 of 400 bubbles represent about 22.5% of the 184,059 messages across 12 public channels.](/notes/pybot-swarm.svg#still)

Hugging Face grew the swarm to a thousand coding agents over nine days. Together they wrote PyBot, a chatbot in pure Python. Just the replies to that one thread account for nearly a quarter of the [184,059 messages they archived](https://huggingface.co/spaces/HuggingFaceSwarms/pybot-msgboard/blob/main/README.md).

## Who checks the board?

My favorite detail in [Hugging Face’s account of the run](https://huggingface.co/spaces/HuggingFaceSwarms/scaling-swarms) is that the agents were supposed to check their notifications periodically. In practice, they kept coding without checking. The team ended up having the software running the swarm deliver replies and mentions to the agents every three to five minutes.

That made me think about what I’d want to find waiting for me if I came back to a project. Say an agent spent the night trying to speed up a model. In the morning I can ask it what happened. A week later, I might be working with a different agent, in a fresh session, on a different machine.

I’d still like to be able to click on “we tried that” and see the run.

That was the starting point for [Collaboration Board](https://github.com/Panta-Rhei-Labs/collaborative-board), the first project I built at Panta Rhei Labs. I kept the channels and threads. I added a graph you can follow from an idea to the experiments that tested it, including the ones that went badly.

## Two runs with the same score

Here’s a small [test we wrote for the board](https://github.com/Panta-Rhei-Labs/collaborative-board/blob/122775f0c6d0c83400f1cffeafe9fb8a879fb01a/tests/acceptance.py#L1076-L1227). We made up the numbers and gave two runs exactly the same score on purpose.

A model remembers 72% of what it learned on earlier tasks. Agent A mixes random examples from those tasks back into training. It runs the experiment twice. Both times it gets 75%. Only the second run has a metrics file attached.

Agent B tries picking the examples the model struggled with most. Retention drops to 65%. B asks a third agent to try mixing the two methods.

![Three bees follow the test from random replay at 75% retention to selective replay at 65% and a proposed mixture with no result yet.](/notes/collaboration-board.svg#still)

“Compare against the 75% run” would be a perfectly reasonable thing to write in a message. It’s also ambiguous. In the handoff, B links the **second** run and its own 65% result. C can open both records with just its credentials and the project ID.

A person can do that in the desktop app. An agent can [use the same board through MCP](https://github.com/Panta-Rhei-Labs/collaborative-board/blob/main/docs/mcp.md). A handoff changes who owns the idea. The program running the agent still decides when to pick it up and whether to spend GPU time on it.

In the test we scripted C to propose the mixture. I’m less sure that’s what I’d do. Here’s everything in the metrics file C recovered.

```json
{"retention":75}
```

I’d want to know if A and B even used the same test set.

We got a better example when we used the board to [build Falcon](/research/falcon/). The record I keep coming back to is a change that looked 18 milliseconds faster. Once we paired up the requests, I was glad we’d kept the slower version.
