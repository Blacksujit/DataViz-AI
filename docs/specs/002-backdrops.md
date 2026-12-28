# 002 Backdrops

**Problem:** flat gradients look like a slide, not an ad.

**Behaviour:** the user adds a backdrop from their own photo or video clip, or generates a still with Z-Image-Turbo
(Apache 2.0) on its public Hugging Face Space. It is drawn behind the ad with a slow zoom and a scrim,
heavier on scenes that carry figures.

**Constraints**
- Only the typed scene description is sent to Hugging Face; the data and the photo stay local
- Anonymous visitors share a small daily ZeroGPU quota, so failures must say so and leave the ad usable
- The backdrop is not saved between visits

**Acceptance:** upload works offline; export includes the backdrop; figures stay readable in every look.
