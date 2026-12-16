# Evidence and product boundaries

Owl Hours is a prototype for adults on daytime schedules. A morning observation has a date, an approximate overnight sleep band, current subjective sleepiness and a single reported reason. These answer different questions. The optional fourth item records perceived difficulty concentrating. Too early and missing are excluded from that denominator. Two optional evening prompts capture a wake constraint and intended time or explicit lack of plan. A button records a first sleep attempt. It does not sense sleep onset. Date keys are local. Travel and shift schedules are outside the design.

The example report is synthetic. On real reports, gaps remain visible. Sleepiness categories 2 and 3 are pooled for descriptive counts. The display threshold of three nights per sleep band is a design choice, not a clinical cutoff. Answers lack external validation. Do not infer a treatment effect from within-person differences.

## Evidence used to reduce burden

- [Pu et al. 2025](https://doi.org/10.1016/j.sleep.2025.106556) found 604 planned bedtimes among 2,538 completed student reports. A plan-dependent calculation cannot cover the 1,934 without a plan. These reports are not an estimate of app attrition.
- [Deering et al. 2020, Table 4](https://doi.org/10.1038/s41597-020-00753-2) report 18,915 brief vigilance activities by 4,031 users. At most floor((18915 - 4031)/13) = 1,144 people could have supplied 14 activities each. This bound says nothing about consecutive days. No raw SleepHealth records were obtained.
- [Kok et al. 2026](https://doi.org/10.1093/sleep/zsag195) support distinguishing reasons for staying up. [Scott et al. 2025](https://doi.org/10.1093/sleep/zsaf099) describe population timing differences. [Banks et al. 2010](https://doi.org/10.1093/sleep/33.8.1013) studied experimentally limited sleep. Do not transfer the protocol into an individual recovery countdown.

## Pilot questions

Compare the short and detailed forms in a consented usability pilot. Measure median time, per-day completion, 14-day retention, missing answers, agreement with detailed diaries and differences between users who opt into evening prompts and those who do not. Check translations with users. Test motion sensitivity, small devices and screen readers. Do not induce sleep loss. Obtain clinical and ethics review before a study. Check prospective timing, objective measures, generalization and possible harms before considering predictions.

## Visual and engineering references

Custom SVG rigs and GLB geometry, without downloaded characters. Authoring references include [Blender Principled BSDF](https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html), [Khronos glTF Blender IO](https://github.com/KhronosGroup/glTF-Blender-IO) and [glTF Validator](https://github.com/KhronosGroup/glTF-Validator). No remote script or external model is required.
