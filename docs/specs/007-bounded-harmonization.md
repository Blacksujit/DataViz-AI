# 007 Colour matching with a guaranteed product-colour limit

**Status:** plan only. Nothing here is built or measured, and novelty is not established.

## Problem

A cut-out product keeps its exact colours and can look pasted onto the scene. Harmonization models fix the
look by recolouring the product, with no limit on how far a brand colour moves.

**Goal:** move the product's colours toward the scene's lighting while no pixel moves more than ε.

## Formulation

Work in CIELAB, where Euclidean distance is ΔE76. Let product colours be `N(m, S)`, the scene target
`N(m', S')`, and `T(x) = m' + A(x - m)` the closed-form Monge-Kantorovich linear map between them
(Pitié and Kokaram, 2007). Let `d(x) = T(x) - x`.

| Variant | Map | Guarantee |
|---|---|---|
| A: stop on the geodesic | `x + s d(x)`, `s = min(1, ε / max‖d(x)‖)` | every pixel moves ≤ ε; W2 distance to the target falls by exactly the factor (1 - s) |
| B: clip per pixel | `x + d(x) min(1, ε / ‖d(x)‖)` | every pixel moves ≤ ε; closest point to `T(x)` inside that limit |

`‖d(x)‖` is convex in x, so its maximum over the product is at a vertex of the colour convex hull.
A keeps the map affine but one outlying colour limits all the others. B moves more pixels further but can
flatten gradients. Both are a few lines and need no training.

**Caveat:** converting back to sRGB can clip out-of-gamut colours, so the limit must be re-checked on the
output pixels and ε reduced if it is exceeded.

## Prior art

- MKL-Harmonizer (arXiv 2511.12785): a network predicts the same kind of linear map; no colour limit found.
- Parametric harmonization (Wang et al., CVPR 2023): learned curves and shading; no colour limit found.
- Smooth, strongly convex transport maps (arXiv 1905.10812): constrains the map's shape, relevant to B.

The maths is elementary. A short search did not find this exact use, which does not show it is new.

## Benchmark before any product code

- **Data:** real composites with ground truth (iHarmony4; check its licence first) and 20 real product photos.
- **Compare:** no change, full linear map, A and B at ε = 2, 4, 8, and one learned harmonizer.
- **Measure:** foreground MSE and PSNR, largest and 99th-percentile colour shift, blind preference by 3 people.
- **Keep it if:** preferred over "no change" in more than 60% of pairs with every pixel inside ε.
- **Drop it if:** the ε that looks better is large enough that brand colours visibly change.

## Out of scope

Shadows and reflections. A colour map cannot create them, and they may matter more than colour.
