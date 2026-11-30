---
title: "Projects"
permalink: /projects/
nav: main
---

{% include langbar.html %}

Selected projects around multimodal AI, autonomous driving, active acoustic sensing, driver monitoring, and world-model-based reasoning.

<div class="card-grid project-grid">

  <div class="card card--highlight-actlisten" id="actlisten">
    <a class="actlisten-cover" href="https://empactlab.github.io/ActListen/" target="_blank" rel="noopener noreferrer" aria-label="ActListen project page">
      <img src="{{ '/assets/images/card_actlisten.webp' | relative_url }}" width="1754" height="897" loading="lazy" alt="ActListen indoor LiDAR point cloud showing a sofa, shelves, table, and cabinet" />
      <span class="actlisten-cover-label" aria-hidden="true">ActListen<small>Acoustic World Models</small></span>
    </a>
    <div class="card-body">
      <div class="card-title">ActListen <span class="paper-badge paper-badge--actlisten">New · Co-first author</span></div>
      <p class="card-text">Acoustic World Models for 3D LiDAR Sound-Source Segmentation. Next-Best-Ear selects informative listening poses to refine source masks on the original LiDAR scan, with evaluation on the AudLiSeg benchmark.</p>
      <p class="project-links">
        <a class="btn btn--primary" href="https://empactlab.github.io/ActListen/" target="_blank" rel="noopener noreferrer">Project page</a>
        <a class="btn" href="https://empactlab.github.io/ActListen/#video" target="_blank" rel="noopener noreferrer">Demo</a>
      </p>
    </div>
  </div>

  <div class="card card--highlight-blue" id="vlm-dm">
    <a href="{{ '/projects/vlm-dm/' | relative_url }}"><img src="{{ '/assets/images/card_vlmdm.jpg' | relative_url }}" alt="VLM-DM project card" /></a>
    <div class="card-body">
      <div class="card-title">VLM-DM <span class="paper-badge paper-badge--blue">IEEE IV 2025</span></div>
      <p class="card-text">Unified visual-language model for multitask driver monitoring, covering distraction, emotion, and drowsiness recognition with parameter-efficient LoRA adaptation.</p>
      <p class="project-links">
        <a class="btn btn--primary" href="{{ '/projects/vlm-dm/' | relative_url }}">Project page</a>
        <a class="btn" href="{{ '/assets/papers/VLM-DM_IV2025.pdf' | relative_url }}">Paper PDF</a>
      </p>
    </div>
  </div>

  <div class="card" id="vla-world-models">
    <a href="#vla-world-models"><img src="{{ '/assets/images/card_vla.jpg' | relative_url }}" alt="VLA and world models project card" /></a>
    <div class="card-body">
      <div class="card-title">VLA & World Models</div>
      <p class="card-text">Video-language(-action) interfaces and world-model rollouts for safety-critical perception, planning, and decision support in dynamic driving scenes.</p>
      <p class="project-links"><a class="btn btn--primary" href="#vla-world-models-details">Overview</a></p>
    </div>
  </div>

  <div class="card card--highlight" id="driver-wm">
    <a href="{{ '/driver-wm/' | relative_url }}"><img src="{{ '/assets/images/card_driverwm.jpg' | relative_url }}" alt="Driver-WM project card" /></a>
    <div class="card-body">
      <div class="card-title">Driver-WM <span class="paper-badge">ECCV 2026</span></div>
      <p class="card-text">Traffic-conditioned latent world model for driver-centric in-cabin dynamics rollout, enabling controlled interventions and counterfactual driver-state prediction.</p>
      <p class="project-links">
        <a class="btn btn--primary" href="{{ '/driver-wm/' | relative_url }}">Project page</a>
        <a class="btn" href="https://arxiv.org/abs/2605.05092">arXiv</a>
      </p>
    </div>
  </div>

  <div class="card card--highlight-pv" id="pv-wm">
    <a href="{{ '/pv-wm/' | relative_url }}"><img src="{{ '/assets/images/card_pvwm.png' | relative_url }}" alt="PV-WM project card" /></a>
    <div class="card-body">
      <div class="card-title">PV-WM <span class="paper-badge paper-badge--pv">arXiv 2026</span></div>
      <p class="card-text">A heterogeneous micro-macro world model that jointly rolls out articulated pedestrians, rigid vehicles, and synchronized interaction geometry.</p>
      <p class="project-links">
        <a class="btn btn--primary" href="{{ '/pv-wm/' | relative_url }}">Project page</a>
        <a class="btn" href="https://arxiv.org/abs/2609.07328">arXiv</a>
      </p>
    </div>
  </div>

  <div class="card" id="au-ttc">
    <a href="#au-ttc"><img src="{{ '/assets/images/card_auttc.jpg' | relative_url }}" alt="AU-TTC project card" /></a>
    <div class="card-body">
      <div class="card-title">AU-TTC</div>
      <p class="card-text">Frame-based TTC regression and impact-object prediction through prompting-based video-frame reasoning for safety-oriented driving assistance.</p>
      <p class="project-links"><a class="btn btn--primary" href="#au-ttc-details">Overview</a></p>
    </div>
  </div>
</div>

## Project Notes

<a id="vla-world-models-details"></a>
### VLA & World Models
This thread explores video-language(-action) models and latent world models as interfaces for safety-aware planning, scene understanding, and future-state reasoning.

<a id="au-ttc-details"></a>
### AU-TTC
AU-TTC focuses on prompting-based time-to-collision regression and impact-object prediction from video frames, with an emphasis on interpretable risk cues.
