# Spec-driven development

Every change starts as a spec here: problem, behaviour, acceptance checks, then tasks. Start from the [template](000-template.md). A spec is
"shipped" only when its acceptance checks have been run.

| Spec | Status |
|---|---|
| [001 Data ad studio](001-data-ad-studio.md) | Shipped |
| [002 Backdrops](002-backdrops.md) | Shipped |
| [003 Ad-script model](003-script-model.md) | Retrained on a clean split and saved; not wired in |
| [004 Video shots](004-video-shots.md) | Uploading a clip as a backdrop ships; generating one in the app does not |
| [005 Photoreal quality](005-model-quality.md) | Plan; first tests run |
| [006 Model system](006-model-system.md) | Design; data gate and eval script in place |
| [007 Bounded colour matching](007-bounded-harmonization.md) | Plan; nothing built or measured |
| [008 Data-locked generation](008-data-locked-generation.md) | Plan; probe next |
| [009 Benchmarks and roadmap](009-benchmarks-and-roadmap.md) | Track A run; B to D pending |
| [010 Story director](010-story-director.md) | Plan; a first training run scored 78.5% |
| [011 Who pays](011-who-pays.md) | Hypothesis |
| [012 Positioning](012-positioning.md) | Plan |
| [013 Model plan](013-model-plan.md) | Track A has a first result |
| [014 Benchmark](014-benchmark.md) | Test set and checks run; no model scored |
| [015 Goal and learning loop](015-goal-and-plan.md) | Active |
| [016 Motion design](016-motion-design.md) | In progress |
| [017 Next.js and phones](017-next-and-mobile.md) | Web app shipped; phone app not started |
| [018 Voice and Daylight](018-voice-and-daylight.md) | Built; listening test not run |
| [019 Trends, saved videos, offline](019-trends-and-saved.md) | Built; real phones untested |
| [020 Smaller models on the phone](020-on-device.md) | Plan; phone voice download built |
| [021 Pricing and the free export cap](021-pricing-and-free-cap.md) | Built; prices untested with buyers |
| [023 Story variety and real-world files](023-story-variety.md) | Built and live; a Hindi voice (issue 19) and the second-person look review are open |
| [024 Look quality and frontier models](024-look-quality.md) | Level Q built and passing; level 2 not run |
| [025 From MVP to a product businesses run on](025-enterprise-roadmap.md) | Plan; issues 51 to 83 under milestones M1 to M5 |
| [026 The problem we solve, and how it scales](026-problem-and-scale.md) | Plan; capacity numbers and buyer conversations to come |
| [028 The ML factory](028-ml-factory.md) | Plan; phase 1 being built (027 is reserved for sign-in, #61) |
| [029 Go to market](029-go-to-market.md) | Plan: who we reach first, where, and how we know it worked |
| [030 Seven days to launch](030-seven-day-launch.md) | Plan: what ships each day from 1 to 7 January 2027 |
| [031 Opt-in data sharing](031-opt-in-data-sharing.md) | Approved; not built: sharing a story or file for training, off by default |
| [032 A vision-model judge for the look](032-look-judge.md) | Plan: replaces the person who looks at each preview; figures stay with code |
| [033 Lean repository automation](033-repo-automation.md) | Plan: claim timeout, workflow linting, area labels; settings listed for the owner |
| [Engineering notes](../research/engineering-notes.md) | Running log: what large teams learned, and the change we make |

Rule for all specs: generated pixels and generated text never introduce a figure that is not in the data.
