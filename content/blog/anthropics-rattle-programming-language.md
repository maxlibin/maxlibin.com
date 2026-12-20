---
title: "Rattle: Anthropic Built a Language for When AI Writes the Code"
date: 2026-12-19T19:00:00+08:00
modified: 2026-12-19T19:00:00+08:00
excerpt: "Anthropic quietly put a new programming language on GitHub this week. It’s called Rattle, it looks a lot like Rust, and every function can come with a proof that it does what it says, all the way down to the machine code. I spent a while reading through the repo, and I think the reason it exists matters more than the language itself."
description: "Anthropic released Rattle, a Rust-like language that proves code correct down to the x86 bytes. What it is, how it works, and why it exists."
cover: "./anthropics-rattle-programming-language/cover.webp"
topics: ["ai-coding-agents"]
---

This week, Anthropic pushed a new repository to GitHub.

No launch event. No big blog post. Just one commit called “Initial release”.

It’s a programming language called **Rattle**.

And the first line of the README is not exactly a sales pitch:

> Research preview. Not maintained and not accepting contributions.

Two days later it has thousands of stars, a very long Hacker News thread, and someone has already found bugs in it.

I spent a good part of today reading through the repo. I haven’t built it myself (more on why later), but I think this one is worth paying attention to. Not because I expect to write Rattle next month. Because of why it exists.

## So what is Rattle?

In Anthropic’s own words, Rattle is “a Rust-like, dependently-typed language”.

If you’ve written Rust, it will look very familiar. Ownership, borrowing with `&` and `&mut`, structs, enums, pattern matching, traits, closures, `async`. The README is very open about this: Rattle’s syntax, type system, MIR and standard library all follow Rust’s.

The difference is what you can attach to a function.

In Rattle, a function can say what it needs and what it promises, and the compiler won’t build your program until those promises are proven.

Here is the example from the README, an accessor on a `Vec`:

```rust
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

Look at that body for a second.

There is no bounds check. There is an `unsafe` pointer read.

In Rust, that would make me nervous.

In Rattle, it’s fine, because of the `requires` line. Every caller has to *prove* the index is in bounds before the code compiles. The check doesn’t disappear. It moves from runtime to compile time, and it becomes a proof instead of an `if`.

The `#[total]` attribute is a promise too: this function doesn’t panic, and it terminates.

## The part that made me stop scrolling

A lot of languages have contracts. Formal verification tools have existed for decades.

What makes Rattle different is how far down the proof goes.

The goal, from the README, is verification “all the way down to their executable’s bytes running on the target processor.”

Normally when you verify something, you prove things about your source code and then trust the compiler to not mess it up. Rattle tries to remove most of that trust:

- Rattle’s intermediate representation (MIR) has formal semantics.
- Your contracts become proof obligations over that MIR.
- The backends that turn MIR into an x86 Linux executable each have to prove they preserve the program’s meaning.
- The compiler is written in Rattle itself, and bootstraps from a proof assistant.

That proof assistant is new too. It’s called **AnTT**, and it lives in the same repo. The proofs and specifications are written in it.

Which, yes, means Anthropic’s proof assistant is called “ant”. Somebody on Hacker News pointed that out pretty quickly.

There is also a formal model of x86 processors and Linux in the repo. It’s complete enough that Linux boots on it, and they say GCC, Python, Java, nginx and even Doom run on top.

That is a lot of work to show up in one commit.

## What it feels like to write

I liked the guide more than I expected. It starts gently.

You can begin with plain Rust. Rattle has a Rust “dialect”, like Rust editions, and it can prove ordinary code memory safe without you writing a single contract. This example from the guide passes with no annotations:

```rust
fn normalize(word: &str) -> String {
    word.chars()
        .filter(|c| c.is_alphabetic())
        .collect::<String>()
        .to_lowercase()
}
```

Then you add contracts when you care about correctness, not just safety:

```rust
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

The bit inside the braces is AnTT, not Rattle. It never runs. It’s a mathematical statement: the result equals the larger of `x` and `y`.

And this is where I think most developers will feel the friction.

The contracts use symbols like `≡`, `ℕ`, `λ` and `→`. Proofs live in separate `.antt` files. The guide compares AnTT to Agda or Lean.

If you’ve never touched a proof assistant, this is a different world from writing Rust. Anthropic seems to know it, because one of the open questions in the README is literally how to make contracts “legible to human readers that aren’t familiar with AnTT.”

## Why I didn’t build it

I wanted to try it.

Then I read the build instructions.

Bootstrapping the compiler from source takes four to six hours on 12 cores with 32 GiB of memory. It only runs on x86-64 Linux. Everything goes through Bazel. There is no package registry, no installer, no `brew install rattle`.

There is a faster `rattle build --unproved` mode for iterating, but the docs are clear that it gives you no guarantees at all, which is kind of the whole point of the language.

So no, this is not something you casually play with on a Sunday on a MacBook. At least not yet.

## The claims, and what’s still a goal

Some of the headlines I saw this week say “10x faster than Rust”. That’s not what the README says.

The README lists **goals**:

- 10x faster *debug builds* than Rust, and under 100ms from an edit to a binary in incremental mode. That’s compile speed, not runtime speed.
- A verified, self-hosted O3 backend “competitive with LLVM O3”.

Then there are the demos:

- A verified zlib that decompresses whole files about 1.5x as fast as libdeflate, in their preliminary benchmark. Even the inline AVX-512 assembly is proved.
- A verified ray tracer, proved from the physics down to floating point, SIMD and threads.
- A verified compiler for a small expression language, whose correctness theorem is one line.
- Nearly all of Lean’s Mathlib translated into AnTT, over 230,000 theorems.

These are impressive. They’re also all Anthropic’s own numbers, marked preliminary, and nobody outside has reproduced them yet. I’d keep that in mind before quoting them as facts.

To their credit, the repo is unusually honest about its limits. Both Rattle and AnTT have “known holes”. Nothing is security audited. The front end that turns your source code into MIR is trusted, not proven. And the proofs stop at a *model* of x86 and Linux, which is tested against real machines, not proved to match them.

## Someone already found bugs

This is my favourite part of the story.

A day after release, Modestas Valauskas published a post called “Three Bugs In Anthropic’s Verified Rattle Parser”. He found three small, valid programs that the parser wrongly rejects. One of them is just a trait whose bound is named `spec`, which the parser mistakes for the start of a contract.

His conclusion is the line I keep coming back to:

> It can’t prove that the specification says what its authors meant.

That’s the honest limit of all formal verification.

A proof tells you the code matches the spec. It doesn’t tell you the spec is right.

The bug just moves up a level, from the code to the description of the code.

## The real reason Rattle exists

This is the sentence in the README I think matters most:

> We believe formal verification of programs is a critical technology for enabling the correct and secure development of software when LLMs write most code.

*When LLMs write most code.*

Not if.

I write a lot about vibe coding and coding agents on this blog, and I use them every day. And the uncomfortable truth is that reviewing AI-generated code is now the bottleneck. Agents write code faster than I can read it.

Rattle is one answer to that problem.

If a model writes the code, and a model also writes the proof, and a small, boring proof checker confirms the proof is valid, then I don’t need to trust the model. I need to trust the checker, and read the spec.

The README even says the design is meant to scale “with increasing model intelligence, where smarter models can assist with mechanizing the proofs”. The repo ships Agent Skills, plus `CLAUDE.md` and `AGENTS.md` files, so you can hand the whole thing to a coding agent.

Writing proofs has always been the expensive part of formal verification. It’s slow, it’s specialised, and very few people can do it. If AI makes proofs cheap, a lot of things that were “not worth verifying” suddenly might be.

I don’t know how much of Rattle itself was written with Claude. Anthropic hasn’t said. But it would be a little strange if it wasn’t.

## Should you care?

If you write Rust for a living, keep an eye on it. Rattle is Rust with a different answer to “how do I know this `unsafe` block is fine?”

If you’re into formal methods, the closer comparison isn’t Rust at all. People on Hacker News and elsewhere are comparing it to Verus, F\*, CompCert and seL4.

If you’re like me, building apps with coding agents most of the day, you probably won’t touch Rattle anytime soon.

But I think it shows where this is heading.

For the last two years, the question has been *how do we get AI to write more code?*

Rattle is asking a different question.

*How do we trust it?*

Right now the answer still needs 32 GiB of RAM, six hours and a proof assistant named after an insect.

But the question feels like the right one.
