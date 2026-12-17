# Product Requirement Document (PRD)

## Project: Serene Moral Imagination Policy Simulator (MIPS)

### 1. Executive Summary & Product Need
**The Problem**
Traditional public policy tools reduce living ecosystems and complex human dynamics to cold, numeric scores or flat spreadsheets. During public assemblies, collaborative town halls, or high-stakes policy workshops, participants struggle to engage with dense, intimidating text. More critically, current decision-support applications are prone to ungrounded AI hallucinations and lack clear, clickable citations to verified data, which quickly erodes the trust of professional policy analysts.

**The Solution**
MIPS is a low-arousal, zero-hallucination policy simulator designed around Calm Technology principles. Leveraging the user’s personal Gemini API Key, MIPS parses raw policy ideas or unedited workshop transcripts into a highly visual, stakeholder-focused analysis. 
Instead of showing intimidating mathematical equations, the interface focuses on three visual, code-driven metaphors for each unique stakeholder:
1. **The Consequence Iceberg:** Highlights immediate, visible benefits versus hidden long-term systemic debts.
2. **The Butterfly Effect Ripple:** A dynamic butterfly that represents cascading consequences through a mobile-optimized horizontal timeline.
3. **The House of Needs:** A dynamic, structured graphic that maps how a policy impacts a stakeholder's baseline survival, safety, belonging, esteem, and flourishing.

---

### 2. Streamlined User Journey
The application discards the standard, cluttered 3-panel dashboard layout in favor of a tranquil, multi-stage, mobile-responsive user journey.

#### Stage 1: The Landing Experience
*   **Serene Introduction:** A minimalistic typewriter animation sets the mood, establishing the concept of "Myopia" (the state of being shortsighted and blind to multi-century feedback loops). 
*   **Calm Constraints:** The landing is free of aggressive branding (no "DRAFT" labels) and free of notification sounds, respecting the user's attention.

#### Stage 2: The Confessional / Ingestion
*   **Secure API Key Input:** A local-storage grounded input to connect the user's Gemini API key without transmitting it to an external server.
*   **Policy Ingestion:** A focused text area for pasting unedited policy drafts or meeting transcripts.
*   **Stakeholder Identification:** The ability for users to designate custom personas, particularly prioritizing non-human entities (e.g., "The Baltic Salmon") and future generations (e.g., "10,000-Year-Old Ancestor").

#### Stage 3: The Artifact Dashboard (Detail Canvas)
After the AI engine processes the policy inputs, the system transitions into the visual dashboard. 
*   **POV Tabs:** At the top of the interface, the user selects between generated stakeholder Point-of-View (POV) lenses.
*   **High-Quality PDF Export:** Instead of generating "Dynamic Outbox Emails", the interface acts as a comprehensive report generator. A single button triggers high-quality PDF downloads (via `jspdf` and `html2canvas`) rendering the full visual artifact suite for analysts to immediately share in presentations.
*   **Interactive Visual Storyboards:** An overlay modal to read and animate the Moral Imagination storyboard seamlessly.

---

### 3. Dynamic Visual Metaphors (The Artifact Widgets)

#### Widget 1: The Consequence Iceberg & Merton Matrix
*   **The Element:** An animated SVG iceberg floating in a calm, dark-themed space.
*   **The breakdown:** Above the water sits the explicit "Planned Success" of a policy. Below the waterline sits the hidden systemic mass. 
*   **Integrated 2x2 Merton Matrix:** Rendered below the iceberg in a responsive grid (`md:grid-cols-2`), mapping the four quadrants of consequences:
    *   *Surface Gain* (Intended/Beneficial)
    *   *Internal Loss* (Intended/Detrimental)
    *   *Systemic Growth* (Unintended/Beneficial)
    *   *Catastrophic Debt* (Unintended/Detrimental)

#### Widget 2: The Butterfly Effect (Causal Ripple)
*   **The Element:** A beautifully rendered, continuously flapping butterfly animation.
*   **The Horizontal Timeline:** Directly beneath the butterfly, a horizontally scrolling, no-scrollbar track maps out the "Causal Ripple". 
*   **Nodes in Time:** Nodes track policy impact starting from immediate deployment ($10^{-5}$ sec) outward across decades or centuries to illustrate cascading amplification loops clearly on both desktop and mobile devices.

#### Widget 3: The House of Needs
*   **The Element:** A clean visual architecture mapping to the five tiers of motivational needs (Foundation / Physiological, Walls / Safety, Windows / Belonging, Roof / Esteem, Chimney / Actualization).
*   **Stakeholder Context:** Translates human-centric psychology to ecological and deep-time entities, showing how the proposed policy breaks or fortifies these levels (e.g., how acoustic noise breaches the "safety" walls of a salmon).

---

### *Standard Explanatory Prologue Popups*
Before each click-based showcase can be activated, a beautiful dark modal is presented to make the tool fully self-explanatory. This modal standardizes the introduction for all analytical visualizers of each stakeholder, informing users:
1. **What we are trying to do:** The strategic goal of the upcoming visualization (e.g., mapping cascading multi-decade outcomes, deconstructing Above/Below waterline consequence balances, or surveying lifecycle support systems).
2. **What it implies:** The systemic philosophy of the framework (e.g., identifying long-term liabilities normally ignored, exposing unanticipated geographic spillovers, or ensuring the preservation of fundamental choices for future generations).

---

### 4. Technical & System Architecture
*   **Tech Stack:** React, TypeScript, Tailwind CSS, and `motion` for fluid component transitions. 
*   **Mobile-First Adaptability:** Key components, specifically the Causal Ripple timeline and Merton Matrix, feature horizontal snapping and responsive grid adjustments for seamless viewing on small devices.
*   **Safe Generation:** Factual statements and AI generations are backed by explicit "Source" citations to maintain trust with policy analysts.
*   **PDF Engine Workflow:** DOM-to-Canvas rendering (`html2canvas` -> `jsPDF`) to export multi-page offline reports accurately mirroring the dark-themed UI.
