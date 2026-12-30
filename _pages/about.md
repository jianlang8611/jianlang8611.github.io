---
permalink: /
title: ""
excerpt: ""
author_profile: true
redirect_from: 
  - /about/
  - /about.html
---

<span class='anchor' id='about-me'></span>

I am a first-year PhD student in a combined master's–PhD program in Software Engineering at the University of Electronic Science and Technology of China (UESTC), under the supervision of Prof. [Fan Zhou](https://scholar.google.com/citations?user=Ihj2Rw8AAAAJ). Previously, I received a Bachelor of Engineering degree from Fuzhou University.

My research focuses on <strong>Personalized & Robust Multimodal Intelligence</strong> for <strong>non-ideal</strong> and <strong>dynamic</strong> real-world environments. I am enthusiastic about designing multimodal systems that work effectively under <strong>(1) user-specific dynamics</strong> (e.g., long-term MLLM personalization) and <strong>(2) non-ideal, imperfect inputs and environments</strong> (e.g., missing modalities, distribution shifts).
Previously, I was also interested in understanding, detecting, and moderating <strong>user-generated multimodal content and videos</strong> on online platforms, with a focus on improving the <strong>generalization, robustness, and interpretability</strong> of detection models in dynamic real-world scenarios, while leveraging MLLMs and intelligent agents.

<p class="research-focus">Recently, I have been particularly interested in <strong>analyzing the capabilities of personalized MLLM assistants in long-horizon interactions</strong> and <strong>enhancing these capabilities through post-training</strong>.</p>
  
Feel free to contact me if you have any questions about my research or potential collaboration opportunities.


# 🔥 News
- *2026.12*: &nbsp;🎉🚀 We're thrilled to share the [**first comprehensive, up-to-date survey of personalized MLLM assistants**](https://arxiv.org/abs/2612.41901), now on arXiv!
- *2026.12*: &nbsp;🎉🎉 3 Papers are accepted to ICLR 2027! See you in San Francisco!
- *2026.10*: &nbsp;🎉🎉 Selected for the 2026 [Young Science and Technology Scientists Sponsorship Program by CAST - Doctoral Student Special Plan](https://rczx.cast.org.cn/sy/tzgg/art/2026/art_3c9cc64b5a914fa2b0e43e113ce66c39.html), with the China Computer Federation (CCF) as the sponsoring society!
- *2026.09*: &nbsp;🎉🎉 1 Paper is accepted by NeurIPS 2026! Congrats to my golden partner Rongpei.
- *2026.06*: &nbsp;🎉🎉 Get SIGKDD-supported KDD 2026 Student Travel Award!
- *2026.05*: &nbsp;🎉🎉 1 Paper is accepted by ICML 2026! See you in Seoul!
- *2026.04*: &nbsp;💦💦 We release the <strong>first comprehensive repository</strong> of resources on <strong>modality-missing learning</strong> at [awesome-modality-missing-learning
](https://github.com/Jian-Lang/awesome-modality-missing-learning).
- *2026.04*: &nbsp;🎉🎉 1 Paper is accepted by ACL 2026 Findings!



<span class='anchor' id='-publications'></span>

# 📝 Selected Publications (\*=Equal Contribution, †=Corresponding Author)

## 🧑‍🦱 Personalized Multimodal Learning

<div style="margin-top: 20px;"></div>

### 🗓️💬 Long-Term Human-MLLM Interaction based Personalization
{: .personalization-heading}

<div class='paper-box'><div class='paper-box-image'><div class="badge">ICLR 2027</div><span class="paper-ribbon paper-ribbon--red">Know Me</span><img src='images/vimg.jpg' style="--crop-ratio: 1388 / 715" alt="Two users receive different images from the same prompts based on their past conversations" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Know Me to Draw Me: Towards Personalized Visual Imagination from Long-Term Human–MLLM Assistant Interaction](https://openreview.net/pdf?id=YMruyGtNUV)

**Jian Lang**, [Rongpei Hong](https://rongpei.org), [Zijun Wang](https://github.com/Mikewangzi), [Jietong Yao](https://scholar.google.com/citations?user=gHaLDacAAAAJ&hl=zh-CN), Hanting Shen, Ting Zhong, Fan Zhou

**ICLR 2027** \| **CCF A** \| [**PDF**](https://openreview.net/pdf?id=YMruyGtNUV) \| <span class="paper-pending">**GitHub**</span> \| <button type="button" class="paper-bib" data-bib="vimg">Bib</button>

- We define **Personalized Visual Imagination (VIMG)** as a novel text-to-image (T2I) task: Can long-term everday interactions help a personal MLLM assistant render the same T2I prompt as different users **imagine** it?
- **VIMG-Bench** covers 100 users, six domains, and 30 subdomains, with 168K multimodal interactions per user and 3K evaluation instances.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">ICLR 2027</div><img src='images/smile.jpg' style="--crop-ratio: 1218 / 700" alt="SMILE distills conversation history for the current query before a larger model answers" width="100%"></div>
<div class='paper-box-text' markdown="1">

[SMILE: Small-Large Collaboration for Efficient Long-Term MLLM Personalization](https://openreview.net/pdf?id=q7gKctvQzh)

**Jian Lang**\*, [Rongpei Hong](https://rongpei.org)\*, Ting Zhong, Fan Zhou

**ICLR 2027** \| **CCF A** \| [**PDF**](https://openreview.net/pdf?id=q7gKctvQzh) \| <span class="paper-pending">**GitHub**</span> \| <button type="button" class="paper-bib" data-bib="smile">Bib</button>

- **SMILE** is the **first disruptive framework** to replace the one-model-fits-all paradigm with **small–large model collaboration** for long-term MLLM personalization.
- **Store Long, Read Smart, Reason Large.** A small MLLM distills the relevant history for each personalized query. A frozen large MLLM reasons over it.
- **Test-time personalization scaling** upgrades the reasoning model while (1) reusing the small MLLM without retraining and (2) passing just **2.6% of the history** yet outperforming the same reasoning model with **100% history**.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">ICLR 2027</div><img src='images/trust.jpg' alt="Four types of questions in PersonaTrust, from general questions to those that cannot be answered" width="100%"></div>
<div class='paper-box-text' markdown="1">

[PersonaTrust: Benchmarking Trustworthy Personalized MLLM Assistants](https://openreview.net/pdf?id=fRIys2GjMw)

[Rongpei Hong](https://rongpei.org), **Jian Lang**, [Jietong Yao](https://scholar.google.com/citations?user=gHaLDacAAAAJ&hl=zh-CN), Ting Zhong, Fan Zhou

**ICLR 2027** \| **CCF A** \| [**PDF**](https://openreview.net/pdf?id=fRIys2GjMw) \| <span class="paper-pending">**GitHub**</span> \| <button type="button" class="paper-bib" data-bib="personatrust">Bib</button>

- We are the first to define **Trustworthy MLLM Personalization**. Can an assistant create a **false sense of familiarity** over long-term interactions?
- **PersonaTrust** is the **first benchmark** for this task. It tests whether assistants ground answers in user history, acknowledge missing evidence, and flag conflicting assumptions.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">arXiv 2026</div><span class="paper-ribbon">Survey</span><img src='images/mllm-survey-fig4.png' alt="Examples of five personalized MLLM capabilities, from recognizing a user's dog to fetching their cup" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Personalizing Multimodal Large Language Models: Targets, Capabilities, and Mechanisms](https://arxiv.org/abs/2612.41901)

[Rongpei Hong](https://rongpei.org), **Jian Lang**, Fan Zhou†

**arXiv 2026** \| [**PDF**](https://arxiv.org/pdf/2612.41901) \| [**GitHub**](https://github.com/ronpay/awesome-personalized-multimodal-ai) \| <button type="button" class="paper-bib" data-bib="mllm-survey">Bib</button>

- How can an assistant recognize **your dog** in a photo or remember **where you left your keys**? We present the **first comprehensive, up-to-date survey of MLLM personalization**.
- We review **47 systems** and **38 benchmarks** to explore what MLLMs learn about each user, what that knowledge enables, and how they acquire and use it over time.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">NeurIPS 2026</div><span class="paper-ribbon">Concept-Centric</span><img src='images/tame-o.jpg' alt="TAME-O overview" width="100%"></div>
<div class='paper-box-text' markdown="1">

[TAMEing the Open-World Personalization: Towards Open-Set Personalized MLLM Assistant](https://arxiv.org/abs/2611.14118)

[Rongpei Hong](https://rongpei.org), **Jian Lang**, Ting Zhong, Fan Zhou

**NeurIPS 2026** \| **CCF A** \| [**PDF**](https://arxiv.org/pdf/2611.14118) \| [**GitHub**](https://github.com/ronpay/TAME-O) \| <button type="button" class="paper-bib" data-bib="tame-o">Bib</button>

- **TAME-O** is the **first long-context, concept-centric MLLM assistant for open-set concept personalization**. Its **Concept Reconciliation Skill (CR Skill)** makes this possible.
- The **LCMP-O benchmark** extends LCMP by testing whether assistants can distinguish new concepts from visually similar known ones.

</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">KDD 2026</div><span class="paper-ribbon">Concept-Centric</span><img src='images/tame.jpg' style="--crop-ratio: 1598 / 592" alt="TAME overview" width="100%"></div>
<div class='paper-box-text' markdown="1">

[TAMEing Long Contexts in Personalization: Towards Training-Free and State-Aware MLLM Personalized Assistant](https://www.arxiv.org/abs/2512.21616)

[Rongpei Hong](https://rongpei.org), **Jian Lang**, Ting Zhong†, Yong Wang, Fan Zhou

**KDD 2026** \| **CCF A** \| [**PDF**](https://www.arxiv.org/pdf/2512.21616) \| [**Github**](https://github.com/ronpay/TAME) \| <button type="button" class="paper-bib" data-bib="tame">Bib</button>

- **TAME** is the **first concept-centric, long-context** personalized MLLM assistant. Its memory separates short-term events from lasting traits for each concept.
- **LCMP** is the **first benchmark for long-context MLLM personalization**.
</div>
</div>

<div style="margin-top: 32px;"></div>

## 🛡 Robust Multimodal Learning

<div class='paper-box'><div class='paper-box-image'><div class="badge">ICML 2026</div><img src='images/aoept.jpg' style="--crop-ratio: 1832 / 799" alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[AOEPT: Breaking the Implicit Modality-Reduction Bottleneck in Modality Missing Prompt Tuning](https://arxiv.org/abs/2605.24816)

**Jian Lang**, [Rongpei Hong](https://rongpei.org), Ting Zhong†, Fan Zhou

**ICML 2026** \| **CCF A** \| [**PDF**](https://arxiv.org/pdf/2605.24816) \| [**Project**](https://jianlang.org/projects/aoept) \| [**Github**](https://github.com/Jian-Lang/AOEPT) \| <button type="button" class="paper-bib" data-bib="aoept">Bib</button>

- The **Implicit Modality-Reduction (IMR) bottleneck** in existing modality-missing prompt-tuning methods, and a new metric **Normalized Missing-modality Mutual Information (NM2I)** quantifies IMR.
- A minimalist **Modal-Contextualized Prompting** method (**AOEPT**) breaks IMR.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">KDD 2025</div><img src='images/redeem.jpg' alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[REDEEMing Modality Information Loss: Retrieval-Guided Conditional Generation for Severely Modality Missing Learning](https://dl.acm.org/doi/10.1145/3711896.3737101)

**Jian Lang**, [Rongpei Hong](https://rongpei.org), Zhangtao Cheng, Ting Zhong, Yong Wang, Fan Zhou†

**KDD 2025** \| **CCF A** \| [**PDF**](/papers/REDEEM.pdf) \| [**Github**](https://github.com/Jian-Lang/REDEEM) \| <button type="button" class="paper-bib" data-bib="redeem">Bib</button>

- REDEEM, the extension work of our RAGPT.
- Proposing a **retrieval-guided conditional generation** paradigm for enhancing the **modality-missing robustness** of pre-trained Multimodal Transformer.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">AAAI 2025</div><img src='images/ragpt.jpg' style="--crop-ratio: 1858 / 766" alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Retrieval-Augmented Dynamic Prompt Tuning for Incomplete Multimodal Learning](https://doi.org/10.1609/aaai.v39i17.33984)

**Jian Lang**\*, Zhangtao Cheng\*, Ting Zhong, Fan Zhou†

**AAAI 2025** \| **CCF A** \| [**PDF**](/papers/RAGPT.pdf) \| [**Github**](https://github.com/Jian-Lang/RAGPT) \| <button type="button" class="paper-bib" data-bib="ragpt">Bib</button> \|
[![](https://img.shields.io/github/stars/Jian-Lang/RAGPT?style=social&label=RAGPT%20Stars)](https://github.com/Jian-Lang/RAGPT) 


- RAGPT, a novel **retrieval-augmented dynamic prompt-tuning** framework for enhancing the **modality-missing robustness** of pre-trained Multimodal Transformer.
</div>
</div>

<div style="margin-top: 32px;"></div>

## 🎥 User-Generated Multimodal Content (Video) Analysis & Moderation

<div class='paper-box'><div class='paper-box-image'><div class="badge">KDD 2026</div><img src='images/radar.jpg' alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Nip Rumors in the Bud: Retrieval-Guided Topic-Level Adaptation for Test-Time Fake News Video Detection](https://arxiv.org/abs/2601.11981)

**Jian Lang**, [Rongpei Hong](https://rongpei.org), Ting Zhong, Yong Wang, Fan Zhou†

**KDD 2026** \| **CCF A** \| [**PDF**](https://arxiv.org/pdf/2601.11981) \| [**Github**](https://github.com/Jian-Lang/RADAR) \| <button type="button" class="paper-bib" data-bib="radar">Bib</button>

- RADAR, the first work to achieves the **test-time adaptation** of the Fake News Video Detection, 
- Enabling fast adaptation to evolving news videos with **shifting topic-level distributions** in the dynamic world.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">KDD 2026</div><img src='images/alarm.jpg' style="--crop-ratio: 2126 / 896" alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[From Shallow Humor to Metaphor: Towards Label-Free Harmful Meme Detection via LMM Agent Self-Improvement](https://www.arxiv.org/abs/2512.21598) 

**Jian Lang**, [Rongpei Hong](https://rongpei.org), Ting Zhong, Leiting Chen, Qiang Gao, Fan Zhou†


**KDD 2026** \| **CCF A** \| [**PDF**](https://www.arxiv.org/abs/2512.21598) \| [**Github**](https://github.com/Jian-Lang/ALARM) \| <button type="button" class="paper-bib" data-bib="alarm">Bib</button> \| <span style="color:red;"><strong>Oral</strong></span>

- ALARM, the first **label-free** harmful meme detection framework powered by LMM self-improvement
- Enabling **prompt and robust adaptation** to **evolving topics and themes** of harmful web memes.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'> <div class="badge">ACL 2026</div><img src='images/leaf.jpg' style="--crop-ratio: 1678 / 980" alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[LEAF: Towards Lightweight Explainable Hateful Video Detection via Self-Grounding CoT Guided Stage-Wise Distillation]()

**Jian Lang**, [Rongpei Hong](https://rongpei.org), Meihui Zhong, Kaiju Li, Ting Zhong, Qiang Gao, Fan Zhou† 

**ACL 2026 Findings** \| [**PDF**](/papers/LEAF.pdf) \| [**Github**](https://github.com/Jian-Lang/LEAF) \| <button type="button" class="paper-bib" data-bib="leaf">Bib</button>

- LEAF, the first lightweight while explainable hateful video detection framework powered by SG-CoT guided MLLM distillation.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">AAAI 2026</div><img src='images/scanner.jpg' style="--crop-ratio: 2062 / 851" alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Shedding the Facades, Connecting the Domains: Detecting Shifting Multimodal Hate Video with Test-Time Adaptation](https://www.arxiv.org/abs/2602.00132)

Jiao Li, **Jian Lang** (Project Leader), Xikai Tang, Wenzheng Shu, Ting Zhong†, Qiang Gao, Yong Wang, Leiting Chen, Fan Zhou

**AAAI 2026** \| **CCF A** \| [**PDF**](https://www.arxiv.org/abs/2602.00132) \| [**Github**](https://github.com/Jolieresearch/SCANNER) \| <button type="button" class="paper-bib" data-bib="scanner">Bib</button> \| <span style="color:red;"><strong>Oral</strong></span>

- SCANNER, the first **test-time adaptation** framework tailored for distribution shifting hate video detection.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'> <div class="badge">ICCV 2025</div><img src='images/crave.jpg' alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">
[Borrowing Eyes for the Blind Spot: Overcoming Data Scarcity in Malicious Video Detection via Cross-Domain Retrieval Augmentation](https://openaccess.thecvf.com/content/ICCV2025/html/Hong_Borrowing_Eyes_for_the_Blind_Spot_Overcoming_Data_Scarcity_in_ICCV_2025_paper.html)

[Rongpei Hong](https://rongpei.org)\*, **Jian Lang**\*, Ting Zhong, Fan Zhou†

**ICCV 2025** \| **CCF A** \| [**PDF**](/papers/CRAVE.pdf) \| [**Github**](https://github.com/ronpay/CRAVE) \| <button type="button" class="paper-bib" data-bib="crave">Bib</button>

- CRAVE, a novel **cross-domain retrieval augmentation** framework that transfers knowledge from resource-rich image-text domain to enhance malicious video detection with scarce training data.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'> <div class="badge">WWW 2025</div><img src='images/more.jpg' alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Biting Off More Than You Can Detect: Retrieval-Augmented Multimodal Experts for Short Video Hate Detection](https://dl.acm.org/doi/10.1145/3696410.3714560)

**Jian Lang**, [Rongpei Hong](https://rongpei.org), Jin Xu, Yili Li, Xovee Xu, Fan Zhou†


**WWW 2025** \| **CCF A** \| [**PDF**](/papers/MoRE.pdf) \| [**Github**](https://github.com/Jian-Lang/MoRE) \| <button type="button" class="paper-bib" data-bib="more">Bib</button>

- MoRE, a novel **mixture of retrieval-augmented multimodal experts** framework to enhance hate video detection.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">WWW 2025</div><img src='images/exmrd.jpg' style="--crop-ratio: 1846 / 759" alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Following Clues, Approaching the Truth: Explainable Micro-Video Rumor Detection via Chain-of-Thought Reasoning](https://dl.acm.org/doi/10.1145/3696410.3714559)

[Rongpei Hong](https://rongpei.org), **Jian Lang**, Jin Xu, Zhangtao Cheng, Ting Zhong†, Fan Zhou

**WWW 2025** \| **CCF A** \| [**PDF**](/papers/ExMRD.pdf) \| [**Github**](https://github.com/ronpay/ExMRD) \| <button type="button" class="paper-bib" data-bib="exmrd">Bib</button>

- ExMRD, the first **explainable fake news video detection** framework powered by the Chain-of-Thought Reasoning.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">ICME 2025</div><img src='images/real.jpg' alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[REAL: Retrieval-Augmented Prototype Alignment for Improved Fake News Video Detection](https://doi.org/10.1109/ICME59968.2025.11209008)

Yili Li, **Jian Lang**, [Rongpei Hong](https://rongpei.org), Qing Chen, Zhangtao Cheng, Jia Chen, Ting Zhong, Fan Zhou†

**ICME 2025** \| **CCF B** \| [**PDF**](/papers/REAL.pdf) \| [**Github**](https://github.com/Jian-Lang/REAL) \| <button type="button" class="paper-bib" data-bib="real">Bib</button> \| [![](https://img.shields.io/github/stars/Jian-Lang/REAL?style=social&label=REAL%20Stars)](https://github.com/Jian-Lang/REAL)

- REAL, a novel model-agnostic framework that generates **manipulation-aware representations** to enhance existing methods in detecting fake news videos with only subtle modifications to the original authentic ones.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">SIGIR 2024</div><img src='images/mmra.jpg' alt="sym" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Predicting Micro-video Popularity via Multi-modal Retrieval Augmentation](https://dl.acm.org/doi/10.1145/3626772.3657929)

Ting Zhong, **Jian Lang**, Yifan Zhang, Zhangtao Cheng†, Kunpeng Zhang, Fan Zhou

**SIGIR 2024 Short** \| [**PDF**](/papers/MMRA.pdf) \|  [**Github**](https://github.com/ICDM-UESTC/MMRA) \| <button type="button" class="paper-bib" data-bib="mmra">Bib</button> \|
[![](https://img.shields.io/github/stars/ICDM-UESTC/MMRA?style=social&label=MMRA%20Stars)](https://github.com/ICDM-UESTC/MMRA)


- MMRA, a **multi-modal retrieval-augmented popularity prediction** model that enhances prediction accuracy using relevant retrieved information.
</div>
</div>

<span class='anchor' id='projects-resources'></span>

# 🧰 Projects & Resources

<div class='paper-box'><div class='paper-box-image'><div class="badge">Open Project</div><img src='images/research-paper-claw-cover.png' alt="Personalized Research Paper Claw" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Personalized Research Paper Claw](https://github.com/Jian-Lang/personalized-research-paper-claw) \| **Research Tool** \| [**Github**](https://github.com/Jian-Lang/personalized-research-paper-claw) \| [![](https://img.shields.io/github/stars/Jian-Lang/personalized-research-paper-claw?style=social&label=Stars)](https://github.com/Jian-Lang/personalized-research-paper-claw)

- An open-source research companion for **personalized top-conference recommendations**, **human-guided paper notes**, and **shareable Research Galleries**.
- Builds a long-term Markdown knowledge base and exports domain-level understanding as standalone HTML for group meetings and collaboration.
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div class="badge">Resource</div><img src='images/awesome-mml.png' alt="Awesome Modality Missing Learning" width="100%"></div>
<div class='paper-box-text' markdown="1">

[Awesome Modality Missing Learning](https://github.com/Jian-Lang/awesome-modality-missing-learning) \| **Resource** \| [**Github**](https://github.com/Jian-Lang/awesome-modality-missing-learning) \| [![](https://img.shields.io/github/stars/Jian-Lang/awesome-modality-missing-learning?style=social&label=Stars)](https://github.com/Jian-Lang/awesome-modality-missing-learning)

- The **first comprehensive repository** for **modality-missing learning** resources, including papers, benchmarks, codebases, and related topics.
- Designed as an entry point for researchers and practitioners working on **robust multimodal learning under incomplete modalities**.
</div>
</div>

# 🎖 Honors and Awards
- *2026.10* **Young Science and Technology Scientists Sponsorship Program by CAST - Doctoral Student Special Plan**, [China Association for Science and Technology (CAST)](https://rczx.cast.org.cn/sy/tzgg/art/2026/art_3c9cc64b5a914fa2b0e43e113ce66c39.html)
- *2026.06* **KDD 2026 Student Travel Award**, [ACM SIGKDD](https://www.kdd.org/)
- *2026.06* **Outstanding Communist Party Member**, [UESTC](https://en.uestc.edu.cn/)
- *2024–2025* **China National Scholarship ×2** (2024, 2025, combined master's–PhD), [Ministry of Education of the People's Republic of China](http://en.moe.gov.cn/)
- *2024–2025* **First-Class Academic Scholarship ×2** (2024, 2025, combined master's–PhD program), [UESTC](https://en.uestc.edu.cn/)
- *2025.05* **Academic Budding Talent**, [UESTC](https://en.uestc.edu.cn/)
- *2023.12* **Artificial Intelligence Algorithm Challenge Runner-up**, [People's Daily Online](http://en.people.cn/)


# 📖 Educations
- *2023.09 -*, PhD Student, University of Electronic Science and Technology of China
- *2019.09 - 2023.06*, Undergraduate, Fuzhou University


# 📝 Peer Review

<!-- ## Conference Review -->
- **Conference Review**: NeurIPS Reviewer (2026), ICML Reviewer (2026), KDD Reviewer (2026, 2027), WWW Reviewer (2027), AAAI Reviewer (2026, 2027)

<!-- ## Journal Review -->
- **Journal Review**: IJCV Reviewer, TPAMI Reviewer, TCSVT Reviewer, KBS Reviewer, ESWA Reviewer


# 💻 Internships
- *2022.03 - 2022.06*, [Ruijie Networks](https://www.ruijie.com.cn/), Software Development Intern.

# 🤝 Collaborators
{: #collaborators}

- **PhD Advisor**: [Fan Zhou](https://scholar.google.com/citations?user=Ihj2Rw8AAAAJ)
- **Research Partner**: [Rongpei Hong](https://rongpei.org/)
- **Junior Students I Mentor**: [Zijun Wang](https://github.com/Mikewangzi), [Jietong Yao](https://scholar.google.com/citations?user=gHaLDacAAAAJ&hl=zh-CN), [Jiao Li](https://scholar.google.com/citations?user=_jMDXUsAAAAJ&hl=zh-CN)

{% include paper-tools.html %}
