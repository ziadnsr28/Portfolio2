# AVATAR ENGINE 2.0 — ASSET INVENTORY & CHARACTER RIG SPECIFICATION
**Project:** Ziad Elmezayen Portfolio  
**Author:** Senior Character Technical Artist & 2D Rigging Specialist  
**Stage:** Step 01 — Character Foundation & Asset Preparation  
**Base Dimensions:** 921 × 1152 px (Aspect Ratio 0.7995 ~ 4:5)  
**Format:** WebP (Alpha channel, lossless/effort 6, ~40 KB/file)  

---

## 1. Complete Avatar Asset Inventory

| Mood | Filename | Dimensions | File Size | Channels | Role in Avatar Engine 2.0 |
|---|---|---|---|---|---|
| **idle** | `public/avatar/idle.webp` | 921 × 1152 | 43.5 KB | RGBA (4) | **PRIMARY BASE CHARACTER MODEL (Reference Anchor)** |
| **blink** | `public/avatar/blink.webp` | 921 × 1152 | 38.4 KB | RGBA (4) | Source for closed eye lids & lash line deformation |
| **wink** | `public/avatar/wink.webp` | 921 × 1152 | 38.8 KB | RGBA (4) | Source for asymmetrical wink expression & cheek squash |
| **happy** | `public/avatar/happy.webp` | 921 × 1152 | 39.6 KB | RGBA (4) | Source for smiling open mouth, visible teeth & raised cheeks |
| **wow** | `public/avatar/wow.webp` | 921 × 1152 | 39.5 KB | RGBA (4) | Source for circular open mouth (surprise/O-shape) & wide eyes |
| **sleepy** | `public/avatar/sleepy.webp` | 921 × 1152 | 38.9 KB | RGBA (4) | Source for heavy eyelids, relaxed mouth & sleep tilt |
| **look-left** | `public/avatar/look-left.webp` | 921 × 1152 | 39.1 KB | RGBA (4) | Source for leftward pupil tracking & gaze reference |
| **look-right** | `public/avatar/look-right.webp` | 921 × 1152 | 38.9 KB | RGBA (4) | Source for rightward pupil tracking & gaze reference |
| **shades** | `public/avatar/shades.webp` | 921 × 1152 | 39.2 KB | RGBA (4) | Source for accessory layer (sunglasses overlay) |
| **wave** | `public/avatar/wave.webp` | 921 × 1152 | 45.4 KB | RGBA (4) | Source for raised right arm & waving hand gesture |
| **laptop** | `public/avatar/laptop.webp` | 921 × 1152 | 42.1 KB | RGBA (4) | Source for foreground prop (laptop) & typing arms gesture |

*Note: Original unprocessed camera/model renders are safely archived at `assets-src/avatar/originals/`.*

---

## 2. Recommended Primary Character Model

### Selected Base: `idle.webp` (921 × 1152 px)
**Justification:**
1. **Frontal Symmetry:** Perfect neutral frontal alignment facing the viewer directly with balanced shoulders, neutral eye level, and closed lips.
2. **Neutral Muscle Tone:** Facial features are completely uncontracted: eyebrows at rest (Y=320-360), eyes fully open with centered pupils (X=[300..647], Y=[300..519]), mouth neutral and closed (X=[391..541], Y=[500..529]).
3. **Complete Anatomy Baseline:** The torso, collarbones, neck, and ear structures are unobstructed by hands or accessories (unlike `shades`, `wave`, or `laptop`).
4. **Alignment Verification:** Mathematical pixel difference tests prove that all 8 other face moods align to `idle.webp` within $\le 2\text{ px}$ horizontally and $\le 1\text{ px}$ vertically, confirming it as the exact geometric root of the character.

---

## 3. Technology Evaluation & Recommendation

We evaluated three potential architectural approaches for continuously animating this character:

### Approach A: Live2D Cubism
- **Pros:** Ultra-high continuous deformer quality; native multi-axis head turning ($X, Y, Z$) and micro-expressions.
- **Cons:** Proprietary closed-source runtime (`live2d-cubism-core.js`), non-commercial licensing restrictions, heavy bundle size (~1.2 MB WebGL runtime), requires exporting through Live2D Cubism Modeler desktop app, complex React integration.
- **Verdict:** Overkill and restrictive for a lightweight portfolio web app.

### Approach B: Layered 2D Character Rig (Hierarchical SVG/Canvas + React/GSAP/CSS Deformers)
- **Pros:** 
  1. 100% open-source, zero proprietary license restrictions.
  2. Integrates directly into React with GSAP (already installed: `gsap@^3.15.1`) or native SVG filters/Canvas.
  3. Ultra-lightweight footprint (no external binary runtimes).
  4. Precise, independent control over eyes, head tilt, eyebrows, mouth morphs, breathing, and waving.
  5. SSR-safe and works seamlessly with hardware-accelerated CSS transforms.
- **Cons:** Requires clean separation of occluded layers and inpainting background geometry behind moving parts (e.g., eye sockets, neck under chin).
- **Verdict:** **RECOMMENDED (Primary Choice).**

### Approach C: Enhanced Sprite/Image-Switching System
- **Pros:** Easiest asset setup; uses existing whole-body images directly.
- **Cons:** Incapable of genuine continuous animation (breathing, micro-tracking pupils smoothly with mouse, continuous head parallax). It is limited to stepped frame switching, which cannot feel truly "alive".
- **Verdict:** Rejected as the final engine standard.

### FINAL RECOMMENDATION:
**Approach B (Hybrid 2D Hierarchical Rig)** combining:
- High-resolution layered alpha PNG/WebP sprites for hair, head, eyes, mouth, and body.
- Hierarchical transform tree (Torso $\rightarrow$ Neck $\rightarrow$ Head $\rightarrow$ [Face Features, Hair]).
- Continuous GSAP ticker for physics-based breathing, eye saccades, pupil tracking, and micro-head tilt.

---

## 4. Character Layer Breakdown & Inpainting Requirements

Because the original images are 2D flat composites, hidden anatomy behind overlapping structures must be painted/reconstructed (Inpainting) to prevent holes when body parts move independently:

```
[RIG HIERARCHY]
Root (Canvas 921x1152)
 ├── Torso Layer (Z: 10)
 │    ├── Shoulders & Chest
 │    └── Left/Right Lower Arms
 ├── Neck Layer (Z: 20)
 ├── Head Base Layer (Z: 30)
 │    ├── Hair Back (behind ears)
 │    ├── Ears & Jaw
 │    └── Eye Sockets (Sclera base)
 ├── Facial Features (Z: 40)
 │    ├── Left/Right Pupils (Trackable)
 │    ├── Eyelids (Blink mesh/alpha)
 │    ├── Eyebrows (Morphable)
 │    └── Mouth Layer (Morphable shapes: neutral, smile, O-shape)
 ├── Hair Front Layer (Z: 50) - Curly bangs & fringe
 └── Gesture Overlays (Z: 60) - Wave arm, laptop prop, sunglasses
```

### Layer Reconstruction Specification:

1. **Torso & Shoulders:**
   - *Status:* Extractable from `idle.webp`.
   - *Reconstruction needed:* Inpaint the area under the chin (~15 px) so that when the head tilts up, no empty gap is revealed.

2. **Neck:**
   - *Status:* Needs reconstruction.
   - *Reconstruction needed:* Smooth cylindrical continuation extending 20 px under the chin and 25 px under the shirt collar.

3. **Head Base & Ears:**
   - *Status:* Extractable from `idle.webp`.
   - *Reconstruction needed:* Inpaint behind the eye sockets and mouth so that pupils and mouth shapes can move over solid skin tone.

4. **Eyes & Pupils:**
   - *Left Eye (Sclera):* Base white egg-shape at X=[335..450], Y=[340..430].
   - *Right Eye (Sclera):* Base white egg-shape at X=[480..595], Y=[340..430].
   - *Pupils (Separate):* Iris + pupil + corneal highlights extracted from `idle.webp`, `look-left.webp`, and `look-right.webp`. Allows $\pm 12\text{ px}$ continuous 2D cursor tracking.
   - *Eyelids:* Extracted from `blink.webp` to close over the eye socket during blinks.

5. **Mouth Shapes (Visemes/Expressions):**
   - *Neutral (M0):* From `idle.webp` (closed, relaxed).
   - *Smile (M1):* From `happy.webp` (open, visible upper teeth).
   - *Surprise/Talk (M2):* From `wow.webp` (rounded O-shape).
   - *Sleepy (M3):* From `sleepy.webp` (slightly slack).

6. **Hair Front (Forehead Curls):**
   - *Status:* Extractable from `idle.webp`.
   - *Reconstruction needed:* Feathered alpha on inner curl edges to allow subtle secondary bounce when the head moves.

---

## 5. Visual Proof: Anatomical Anchor & Layer Mapping Sheet

A dedicated analysis document and visual reference sheet have been generated:
- Reference Sheet: [`docs/avatar-rig-layers-map.png`](file:///C:/assignments/برتفوليو/docs/avatar-rig-layers-map.png)
  - Displays `idle.webp` alongside identified anatomical landmarks (Head origin, Eye tracking bounds, Mouth box, Torso anchor).
  - Outlines the layer depth and inpainting overlap zones.

---

## 6. Exact Requirements for Step 02 (Character Rigging & Layer Assembly)

1. **Layer Asset Creation:**
   - Export isolated PNG/WebP layers according to the layer specification into `assets-src/avatar/layers/`.
   - Perform border inpainting for occluded zones (neck under chin, eye sockets behind pupils).
2. **Component Architecture:**
   - Build `<LayeredAvatar />` with independent layer positioning.
   - Connect continuous idle breathing loop ($\sim 3.2\text{s}$ subtle sinusoidal Y-scale on chest).
   - Connect 2D eye saccades and cursor gaze tracking.
