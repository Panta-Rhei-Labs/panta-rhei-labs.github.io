---
title: "Falcon and the 18 milliseconds we gave back"
summary: "A longer draft cut median latency in our Rust and CUDA engine for Gemma. Then we checked the tokens in all 32 replies."
date: 2026-12-19
section: research
category: Experiment
author: Bojan Jakimovski
---

One version of [Falcon](https://github.com/Panta-Rhei-Labs/falcon) cut median response time by 18 milliseconds. We left it out. What should the next coding agent know before it tries the same idea?

[Baseten Labs’ DeepSeek Ultrafast](https://github.com/basetenlabs/deepseek-ultrafast) got us thinking about how far coding agents could take a specialized inference engine. We had one 16 GB RTX 5060 Ti. How quickly could [Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it) answer one person asking one question at a time?

We built Falcon in Rust and CUDA. We used Codex as the harness for agents and sub-agents running GPT 6.3 Astra. They split up the runtime work, the llama.cpp and vLLM baselines, and the checks on generated answers. [Collaboration Board](/notes/collaboration-board/) was the one place they shared hypotheses, linked trials to code and recorded why we dropped an idea. Several agents could work at once. Each timed run had the GPU to itself.

## Where can we stop early?

Take a 512-token prompt. To predict the first token of the reply, how many of those 512 positions need to go through all 42 layers of Gemma?

**Just the last one.** The first 24 layers save the keys and values that later layers use to look back at the prompt. The remaining 18 [reuse those caches](https://github.com/Panta-Rhei-Labs/falcon/blob/main/docs/ARCHITECTURE.md#prefill-and-cache-ownership). Once Falcon has filled them, it sends a single row through the rest of the model.

Our first drafts came from sequences we’d already seen in the prompt or in training examples. We then switched to a [small assistant model](https://huggingface.co/google/gemma-4-E4B-it-assistant) that drafts up to ten tokens. Gemma checks them together. If it disagrees at token four, Falcon keeps the first three, emits Gemma’s correction and discards the rest. Could we save time by cutting a draft short when the assistant loses confidence?

## The experiment we kept on the board

In an early test, we tried five confidence rules on 32 training prompts. The fastest by median time allowed up to 15 tokens. It stopped drafting when the product of the proposed tokens’ probabilities fell below 0.40.

Median completion time fell from 939 to 921 ms. The 95th percentile went from 1,193 to 1,203 ms. With only 32 requests, the second slowest one sets that number. We couldn’t read much into a 10 ms difference.

Then we compared the tokens. **Twelve of the 32 replies had changed.** Changing how many tokens Gemma checks together can affect rounding in BF16. We needed to check the final answers to find out whether the differences mattered.

We kept the ten-token limit and linked the control and rejected trial on the board. An agent returning to the idea could see exactly which twelve pairs to score before booking another GPU run.

## What shipped

In a [separate comparison](https://github.com/Panta-Rhei-Labs/falcon/blob/main/docs/comparison.json), each engine ran the same 32 prompts in all six engine orders. Each warm request used 512 input tokens and generated 128. We took the median completion time in each round, then the median of those six numbers.

![Warm time from request dispatch through token 128 on an RTX 5060 Ti. Falcon took 939 ms, llama.cpp 1,070 ms and vLLM 1,486 ms.](/notes/falcon.svg#still)

The birds follow a clock at one-third speed. Each flag marks a completion time. The [three-terminal demo](https://github.com/Panta-Rhei-Labs/falcon#performance) shows the actual streams for a different prompt, letting each answer end naturally.

Falcon took **939 ms**, llama.cpp 1,070 ms and vLLM 1,486 ms. Peak GPU memory was about 5 GiB lower with llama.cpp than with Falcon. We configured vLLM with 0.25 GiB of CPU offload. These [settings and results](https://github.com/Panta-Rhei-Labs/falcon/blob/main/docs/BENCHMARKING.md) cover one request at a time on this card.

The GSM8K scores came from rescoring saved answers from an earlier build. We still owe the current binary a fresh run on all 1,319 questions.
