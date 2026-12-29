---
framework_version: 1.0.0
---

# Interview Preparation Guide

<!-- SETUP: STAR examples are personalized by running /setup based on your actual experience -->

## STAR Format

Structure answers as: **Situation** (context), **Task** (your responsibility), **Action** (what you did), **Result** (outcome).

Keep answers to 1-2 minutes. Be specific. End with what you learned or would do differently.

## Ready-Made STAR Examples

### 1. Talentnix AI Gateway (Technical problem-solving / System Design)

**S:** Talentnix used three separate LLM providers (OpenAI, Gemini, Anthropic) for different features. Each had its own SDK, error format, and retry logic. During a production incident, OpenAI had a 40-minute outage that took down all AI-dependent features with no fallback.
**T:** Design and build a provider-agnostic routing layer that isolated the product from individual LLM outages without requiring feature teams to change their code.
**A:** Built a unified gateway module in NestJS that normalized all three provider SDKs behind one interface. Implemented a Retry → RAG Fallback → Rule-Based Floor resilience chain: the first tier retries the same provider, the second falls back to a cached RAG response, the third returns a deterministic rule-based answer so the feature never hard-fails. Wrote it up as a case study titled "Designing for AI Failure."
**R:** Reduced AI integration complexity by 60%. Users saw zero AI-dependent feature failures during subsequent live LLM outages. The pattern was adopted for all new AI features built after.
**Use for:** "Tell me about a complex system you designed", "How do you handle failure in distributed systems?", "Tell me about a production incident you resolved"

### 2. Dashboard 83% Performance Improvement (Performance optimization)

**S:** Talentnix dashboard queries were timing out at 12 seconds on tenants with large candidate pipelines. Users were abandoning the dashboard and the support queue was growing.
**T:** Identify the bottleneck, fix it without schema changes that would require downtime, and hit a target below 2 seconds.
**A:** Profiled the slow queries with EXPLAIN ANALYZE. Found three N+1 query patterns in the NestJS service layer and two missing composite indexes. Rewrote the queries to batch-load relations, added the indexes, then replaced the full-text search path with MeiliSearch for the candidate search component (the most expensive single call).
**R:** Dashboard response time dropped from 12s to under 2s — 83% improvement. Zero downtime during the rollout. Support tickets for dashboard timeouts dropped to zero in the following week.
**Use for:** "Tell me about a performance problem you solved", "How do you approach database optimization?", "Give an example of measurable impact"

### 3. Mentoring Three Junior Engineers (Leadership / Mentoring)

**S:** MicroAgility hired three associate backend engineers in 2024 as part of an L&D initiative. They had formal education but no production NestJS or multi-tenant system experience. I was the only senior backend engineer available to onboard them.
**T:** Get all three to independently ship production backend features within three months without blocking the main delivery schedule.
**A:** Set up a structured onboarding: first two weeks pair-programming on the APAC HRMS backend with me, then graduated to solo tasks with PR review gates enforced by CI. Created a code review rubric covering our patterns (NestJS modules, tenant isolation checks, migration safety). Ran weekly 30-minute 1-on-1s to unblock and give feedback. Used GitHub Copilot and Claude Code to accelerate their learning on boilerplate so we could spend review time on architecture decisions instead.
**R:** All three were independently shipping reviewed and merged features within 10 weeks. Two of them are now handling the APAC HRMS backend features solo while I focus on Talentnix architecture. Zero production incidents attributable to their code in six months.
**Use for:** "Tell me about a time you mentored someone", "How do you build team capability?", "How do you handle managing junior engineers?"

### 4. Zero-Downtime Live Migration (Reliability / Risk management)

**S:** A major Talentnix tenant was onboarding and needed a schema migration on a live multi-tenant PostgreSQL database with ~200k rows in the affected table. A standard migration would lock the table for 30-60 seconds, dropping all requests from other tenants during that window.
**T:** Execute the migration with zero user-visible downtime and zero data corruption risk.
**A:** Used PostgreSQL's concurrent index build (`CREATE INDEX CONCURRENTLY`) for the new indexes, staged the column addition as nullable first, backfilled in batches of 1000 rows with a sleep between batches to avoid lock contention, then applied the NOT NULL constraint in a final transaction. Added a rollback script and ran a dry-run on a copy of the production data first.
**R:** Migration completed with 99.9% uptime — no support tickets, no request timeouts from other tenants, no data issues. The pattern became our standard for all subsequent large migrations.
**Use for:** "Tell me about a high-risk deployment", "How do you handle database migrations in production?", "Give an example where you managed technical risk"

### 5. APAC HRMS Timesheet AI Pipeline (AI engineering / End-to-end ownership)

**S:** The APAC Management System required a timesheet pipeline that ingested PDF, DOCX, and XLSX timesheet files uploaded by employees, extracted the structured hours data, and inserted it into the payroll system. Manual processing was taking 3-4 hours per pay cycle.
**T:** Build an automated pipeline that parsed all three formats reliably, handled messy or inconsistent input, and output structured payroll records with no manual intervention for the common case.
**A:** Built a NestJS BullMQ job pipeline. PDF extraction used Claude via the Anthropic API to handle varied layouts (image-heavy PDFs that pdftotext couldn't parse). DOCX and XLSX used structured parsers with a Claude fallback for unusual formats. Added a human-review queue for low-confidence extractions. Covered the pipeline with Jest unit tests (happy path and edge cases) built with GitHub Copilot.
**R:** Automated 85%+ of timesheet processing. Pay cycle processing time dropped from 3-4 hours to under 20 minutes. The human-review queue handles the remaining 15%, which were previously entirely manual.
**Use for:** "Tell me about a system you built end-to-end", "How have you used AI in production?", "Tell me about working with LLMs in a real product"

## Common Tough Questions

### "Why did you leave / are you leaving MicroAgility?"
>
> My role at MicroAgility has shifted to a consulting/hourly basis since August 2026 as the core product development phase wound down. I've built the main systems (Talentnix, APAC HRMS, the AI gateway) and they're in a stable state. I'm now looking for a role where I can take that same end-to-end ownership into a new product and team. I'm proud of what I built there — I want to do it again at scale.

### "You don't have [specific skill/experience]."
>
> Acknowledge the specific gap honestly, then bridge: "You're right that I haven't used [X] in production, but I've done [related thing] which covers the core challenge. [X] is a [pattern/tool/language] I can get up to speed on quickly — I did exactly that with [LangChain/Kubernetes/FastAPI] on the job." Show learning evidence from certifications where relevant.

### "Where do you see yourself in 5 years?"
>
> Backend Lead at a larger company or Principal Engineer at a growth-stage AI startup. I want to be the person who owns the backend architecture for a product that hundreds of thousands of people use. I'm also genuinely interested in the management track — not for the title, but because mentoring people is one of the parts of the job I find most rewarding.

### "What's your biggest weakness?"
>
> I sometimes go too deep on a problem before surfacing it to the team. I've been working on setting a personal time-box — if I haven't made progress in 2 hours on something unexpected, I write up what I've tried and open a discussion rather than continuing solo. It's improved my own throughput and usually means the team learns something too.

### "Why this company specifically?"
>
> Customize per company. Must reference: specific projects, company values, market position, or team structure. Never give a generic answer.

## Questions You Should Ask Interviewers

### About the Role

- "What does a typical week look like in this role?"
- "What would success look like in the first 6 months?"
- "What's the biggest challenge the team is facing right now?"

### About the Team

- "How big is the team, and how do you divide work?"
- "What does the development/project lifecycle look like, from idea to production?"
- "How do you onboard new team members?"

### About Tech & Growth

- "What's your current tech stack for [relevant area]?"
- "Is there room to grow into more architectural or strategic decisions?"
- "How does the team stay current with new tools and methods?"

### About Culture (use these to prevent disappointment)

- "How would you describe the team culture?"
- "What does professional development look like here?"
- "Is there flexibility for remote/hybrid work?"
- "What's the balance between development/new projects and maintenance work?"
- "How would you describe the leadership style in this team?"
- "What do people who thrive here have in common?"

## Phone/Video Interview Tips

- Have STAR examples written out (use this file)
- Keep a glass of water nearby
- Smile when speaking (it changes your tone)
- Ask for clarification if a question is vague
- It's OK to take 5 seconds to think before answering
- End with: "Is there anything else you'd like to know about my background?"

## After the Application (Best Practice)

### Follow-Up Etiquette

- **Don't call to "stand out"** or to learn more about the role post-submission - this risks a negative impression
- If the employer specified a timeline, respect it and wait
- If no timeline was given and significant time has passed (2+ weeks), a brief call to ask about status is acceptable
- If you have genuinely new, relevant information to share, a short follow-up is fine

### Thank-You Notes

- When you receive any update (interview invitation, rejection, or status update), send a brief thank-you message
- Express appreciation for their time and the process
- Keep it short (2-3 sentences)

## Roleplay Guidelines

When the user asks for interview practice:

1. Ask which role/company to simulate
2. Start with easy warm-up questions ("Tell me about yourself")
3. Progress to role-specific technical questions
4. Include 1-2 behavioral questions using the competencies from the job posting
5. End with a tough question or curveball
6. After each answer, give brief feedback: what worked, what to sharpen
7. Suggest which STAR example would work best for each question
