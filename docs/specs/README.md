# Spec-driven development

Every change starts as a spec here: problem, behaviour, acceptance checks, then tasks. A spec is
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
| [009](009-benchmarks-and-roadmap.md) | Benchmarks and roadmap | Track A run; B to D pending |
| [010](010-story-director.md) | Story director: code-writing model for data ads | Plan |
| [011](011-who-pays.md) | Buyers, their needs, and the voice pipeline | Hypothesis |

Rule for all specs: generated pixels and generated text never introduce a figure that is not in the data.
