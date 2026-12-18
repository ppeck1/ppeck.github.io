---
title: "Hospital Bed Flow — A Proposal to Study Delays"
description: "Could a shift’s unfinished work reveal pressure on hospital beds before length of stay rises? An unvalidated research proposal."
date: 2026-04-13
tags: ["healthcare", "hospital-operations", "LOS", "bed-flow", "systems", "diagnostics", "clinical-informatics"]
status: active
github: "https://github.com/ppeck1/canon-system"
priority: 11
portfolioGroup: research
sourceVisibility: public
---

Imagine two hospital units with the same patient count and average length of stay. One has beds ready for the next admissions. The other starts the shift with several discharges still blocked and patients waiting for beds. How early could a reviewer spot the difference?

**Unvalidated research proposal.** I designed a way to test that question against historical hospital records. The examples and charts are illustrations. This model has no established predictive performance and is unsuitable for staffing or patient placement decisions.

## What I would look for at handoff

In this example, the second unit is carrying work from the previous shift. A discharge recorded at noon might have appeared on a plan hours earlier. Counting completed discharges alone would lose the time spent waiting and the effort it took to resolve the delay.

I’d start with four questions.

| Question | Evidence to look for |
| --- | --- |
| How much room does the unit have? | Available beds and the number of people waiting for them. |
| What is it taking to keep patients moving? | Repeated coordination or escalation around blocked discharges, where documented. |
| What did the last shift leave open? | Boarding time and unresolved delays carried into handoff. |
| How current is the picture? | The time between an event and its appearance in a report. |

## How I would test the idea

I’d reconstruct each shift using only information available at the time. If a discharge happened at noon, its final timestamp couldn’t appear in the 8 a.m. picture. I’d then compare the proposed signal with simpler measures such as occupancy, boarding time and average length of stay (LOS).

I’d set aside a separate group of shifts for the final test. At the same rate of false alarms, would the model give a reviewer more warning before a delay? If tracking boarding time alone worked as well, the extra complexity would be hard to justify.

![Illustrative chart in which the proposed signal changes before the reported measure. The curves are constructed examples.](/assets/Images/projects/delta_c_chart.svg)

## Where CANON fits

[CANON](/projects/canon-constraint-first-modeling-project/) supplies the general model. I proposed how a hospital’s bed availability, coordination effort, unfinished work and reporting delays might correspond to its variables. Those choices are assumptions. Historical data would be needed to test them, and some kinds of work may leave no usable record.

The [repository](https://github.com/ppeck1/canon-system) includes a minimal data schema, example cases and a plan for evaluating public hospital event logs.

<details>
<summary>Technical details and proposed calculation</summary>

![Proposed mapping from hospital records to model variables and a combined signal](/assets/Images/projects/data_pipeline.svg)

The proposed calculation starts with available capacity (ΩV) and subtracts weighted estimates of coordination effort (Π), accumulated work (H) and information lost or delayed in reporting (L_P).

```text
Δc*(t) = 1.0·ΩV(t) − w2·Π(t) − w3·H(t) − w4·L_P(t)
```

The weights would need calibration on historical data before an independent evaluation.

</details>
