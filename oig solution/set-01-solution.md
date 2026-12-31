# Old is Gold — SET 01 Solutions

**Exam:** Province Public Service Commission, Koshi Province, Biratnagar — Engineer (Civil), General Subgroup, Officer Level 7; Paper II, Service-related (2082/11/07)  
**Full Marks:** 100 | **Total Questions:** 12 (Sections A–D)

---

## Section A (25 Marks)

### Q. 1 (5 marks)
**Question:** Explain the factors influencing the selection of bridge types in Nepal.

**Answer:**
Selecting an appropriate bridge type in Nepal requires balancing topography, hydrology, geology, constructability, and lifecycle cost:

1. **Span Length and River Morphology:**
   - *Short spans (up to 15–20 m):* RCC slab or box culverts are economical for small streams and gullies.
   - *Medium spans (20–50 m):* RCC T-beam, prestressed concrete (PSC) I-girder, or steel truss bridges suit wider Terai and mid-hill rivers.
   - *Long spans (>50 m):* Steel truss, box girder, arch, or cable-stayed/suspension bridges are required for deep Himalayan gorges and wide braided Terai rivers (e.g., Koshi, Narayani, Karnali).
2. **Topography and Site Accessibility:**
   - Steep V-shaped gorges in the Hills and Himalayas favor arch or suspension/truss bridges that avoid intermediate piers in deep, fast-flowing channels.
   - Remote hill sites with poor road access favor modular steel truss or suspended trail bridges whose components can be transported manually or by light vehicles.
3. **Hydrology, Scour, and Clearance:**
   - High monsoon discharge, flash floods, debris/boulder transport, and deep scour in alluvial Terai rivers dictate fewer piers in the main channel and adequate vertical freeboard above High Flood Level (HFL).
4. **Geotechnical and Seismic Conditions:**
   - Nepal lies in a high seismic zone (NBC 105 / IRC seismic provisions). Soft alluvial Terai soils often require deep pile or well foundations, whereas fractured rock in hills requires slope-stabilized abutments and lighter superstructures.
5. **Availability of Materials, Skilled Labor, and Budget:**
   - Local availability of aggregates, structural steel fabrication facilities, prestressing equipment, and maintenance capacity directly governs whether RCC, PSC, or composite steel bridges are chosen.

---

### Q. 2 (10 marks)
**Question:** Discuss the key principles, advantages and limitations of working stress philosophy and the limit state philosophy in the design of reinforced concrete structures. Provide examples of their applications in the context of Nepal’s construction industry.

**Answer:**

#### 1. Working Stress Method (WSM)
- **Key Principles:**
  - Based on elastic theory assuming a linear stress–strain relationship for both concrete and steel up to working (service) loads.
  - Safety is ensured by limiting actual stresses under service loads to *permissible stresses*, obtained by dividing characteristic material strengths by a single Factor of Safety (FOS ≈ 3 for concrete in bending, ≈ 1.8 for steel).
  - Modular ratio ($m = E_s / E_c$) is used to transform steel area into an equivalent concrete area.
- **Advantages:**
  - Simple, deterministic calculations; automatically checks serviceability (deflection and crack width remain small because stresses are low).
- **Limitations:**
  - Does not reflect true ultimate load-carrying capacity or actual failure behavior (concrete is inelastic near failure).
  - Ignores creep and shrinkage effects in the modular ratio assumption.
  - Results in uneconomical, heavier sections with higher steel/concrete consumption.
  - Cannot account separately for uncertainties in dead, live, wind, and earthquake loads.

#### 2. Limit State Method (LSM)
- **Key Principles:**
  - Ensures that a structure does not reach any *limit state* (unfitness for intended use) during its design life with an acceptable probability.
  - Divides limit states into:
    1. **Limit State of Collapse** (flexure, shear, torsion, compression, bond).
    2. **Limit State of Serviceability** (deflection, cracking, vibration, durability).
  - Uses **partial safety factors** separately for loads ($\gamma_f$, e.g., $1.5$ for DL+LL) and material strengths ($\gamma_m = 1.5$ for concrete, $1.15$ for steel) to reflect real statistical uncertainties.
  - Uses the actual non-linear (parabolic-rectangular) stress–strain curve of concrete and elasto-plastic curve of steel.
- **Advantages:**
  - Economical, lighter, and more rational sections.
  - Explicitly addresses both strength/ductility (collapse) and performance (serviceability).
  - Handles complex load combinations (especially seismic + gravity) reliably.
- **Limitations:**
  - Requires separate, explicit checks for deflection and crack width because sections are slender.
  - Computationally more involved than WSM.

#### 3. Applications in Nepal’s Construction Industry
- **LSM (Dominant Standard):**
  - **NBC 105:2020** and **IS 456:2000 / IS 13920** mandate LSM for almost all modern RCC residential, commercial, hospital, and school buildings in Kathmandu Valley and urban municipalities, ensuring ductile seismic detailing.
  - Highway bridges and culverts under DoR guidelines also predominantly adopt limit state / load-factor concepts.
- **WSM (Specialized / Legacy Applications):**
  - Still used for **water-retaining structures** (overhead water tanks, treatment plant basins, reservoirs under IS 3370 uncracked-section criteria) where strict crack-free impermeability under service loads is critical.
  - Encountered in assessing/retrofitting older masonry-infilled RCC buildings designed prior to modern NBC enforcement.

---

### Q. 3 (10 marks)
**Question:** What are the typical factors that affect the selection of foundation? Should foundation be differed as per the geographical conditions of Nepal? Suggest typical foundation that should be designed as a prototype in Terai and Himal with reasons?

**Answer:**

#### 1. Typical Factors Affecting Foundation Selection
1. **Subsoil Profile and Bearing Capacity:** Soil type (clay, silt, sand, gravel, rock), stratification, shear strength, and compressibility.
2. **Magnitude and Nature of Structural Loads:** Dead, live, wind, and seismic loads (column loads vs. wall loads, uplift/overturning).
3. **Groundwater Table (GWT):** High GWT causes uplift, buoyancy, excavation dewatering issues, and liquefaction risk in loose saturated sands.
4. **Seismic and Liquefaction Potential:** Lateral spreading, differential settlement, and cyclic mobility during earthquakes.
5. **Permissible Total and Differential Settlement:** Sensitive frames and bridges require stricter settlement control.
6. **Site Topography, Frost/Scour Depth, and Adjacent Structures:** Slope stability in hills, river scour for bridges, and underpinning/shoring near existing buildings.
7. **Economy and Construction Feasibility:** Availability of piling rigs, dewatering pumps, and skilled labor.

#### 2. Should Foundations Differ Across Nepal’s Geography?
**Yes.** Nepal spans three distinct physiographic belts—Terai, Hills/Mid-Mountains, and High Himalayas—with contrasting geology, hydrology, slope stability, and climate. A uniform foundation prototype would either fail (e.g., shallow footings on liquefiable Terai silt) or be grossly uneconomical (e.g., deep piles on shallow Himalayan bedrock).

#### 3. Prototype Foundations for Terai and Himal

| Region | Typical Subsoil & Hazards | Recommended Prototype Foundation | Reasons |
| :--- | :--- | :--- | :--- |
| **Terai** | Deep alluvial deposits (soft clay, loose-to-medium saturated sand/silt), high water table, flood/scour, high liquefaction potential. | **Light/Low-rise buildings:** **Combined/Strap Footing or Raft (Mat) Foundation** with tie-beams.<br>**Heavy/Multi-story & Bridges:** **Deep Pile Foundation (bored cast-in-situ RC piles)** or **Well Foundation** (for major bridges). | - Rafts/tie-beams bridge weak pockets and limit differential settlement.<br>- Deep piles bypass soft/liquefiable upper strata to transfer loads to dense sand/stiff clay at depth and resist scour/uplift. |
| **Himal** | Shallow bedrock or dense glacial moraine/bouldery colluvium, steep slopes, landslide/rockfall risk, sub-zero temperatures (frost heave), difficult equipment access. | **Buildings:** **Stepped Strip Footing or Isolated Pad Footing anchored into sound rock/dense strata** (below frost depth, with rock bolts/dowels on slopes).<br>**Bridges:** **Open/Spread Footing keyed into bedrock** or **Anchored Abutment Foundation**. | - High bearing capacity is available at shallow depth, making deep piling unnecessary and logistically impractical.<br>- Stepped footings minimize deep slope cutting and prevent slope destabilization.<br>- Founding below frost line prevents freeze–thaw heave; rock anchoring resists sliding and seismic overturning. |

---

## Section B (25 Marks)

### Q. 4 (5 marks)
**Question:** Briefly explain the water resource use priority as per Water Resource Regulation, 2050.

**Answer:**
Under **Section 7 of the Water Resources Act, 2049** (and operationalized through the **Water Resources Regulation, 2050**), the Government of Nepal establishes a strict statutory priority order for utilizing water resources to ensure equitable and sustainable allocation:

1. **Drinking Water and Domestic Uses** *(Highest Priority)*
2. **Irrigation**
3. **Agricultural Uses** (such as animal husbandry and fisheries)
4. **Hydroelectricity**
5. **Cottage Industry, Industrial Enterprises, and Mining Uses**
6. **Navigation**
7. **Recreational Uses**
8. **Other Uses**

**Key Legal Principle:** While granting licenses or resolving water-use conflicts, higher-priority uses (especially drinking water and irrigation) take precedence over lower-priority commercial or power uses, subject to compensation/relocation rules if an existing licensed use is affected.

---

### Q. 5 (10 marks)
**Question:** Nepal is characterized by diverse topography and climatic conditions. Discuss the challenges and considerations associated with accurate rainfall measurements and related analysis in this context. Provide examples of how these challenges impact flood forecasting in Nepal.

**Answer:**

#### 1. Challenges in Rainfall Measurement and Analysis in Nepal
1. **Extreme Orographic Variability:** Elevation rises from ~60 m in the Terai to 8,848 m in the Himalayas within ~150–200 km, producing sharp micro-climatic gradients (e.g., windward Lumle >5,000 mm/yr vs. rain-shadow Mustang <300 mm/yr). A single gauge cannot represent an entire sub-basin.
2. **Sparse and Skewed Gauge Network:** Most Department of Hydrology and Meteorology (DHM) stations lie in accessible valleys and towns; high-altitude (>3,000 m) and remote mountain catchments remain severely under-gauged.
3. **Snow, Hail, and Wind Under-catch:** Standard tipping-bucket or manual gauges at high elevations underestimate solid precipitation (snow/hail) due to wind-induced under-catch and freezing/clogging.
4. **Data Gaps and Telemetry Failures:** Monsoon landslides, lightning, power outages, and difficult maintenance cause missing records and delayed real-time transmission.
5. **Short Historical Records & Non-Stationarity:** Many stations lack long-term (>30-year) continuous sub-daily (hourly) records needed for reliable Intensity–Duration–Frequency (IDF) curves, compounded by climate-change-driven extreme cloudbursts.

#### 2. Key Considerations for Accurate Analysis
- Use **spatial interpolation** methods that account for elevation/orography (e.g., Isohyetal method, elevation-detrended Kriging, or Thiessen polygons adjusted for terrain) rather than simple arithmetic averages.
- Combine ground gauge networks with **satellite/radar products** (e.g., GPM/IMERG, weather radar) after bias-correction against DHM stations.
- Perform rigorous **data quality control** (double-mass curve analysis for consistency, normal-ratio/inverse-distance methods for filling missing data).

#### 3. Impact on Flood Forecasting in Nepal (with Examples)
- **Underestimated Peak Flows & Missed Cloudbursts:** Localized intense convective storms in un-gauged mid-hill catchments go undetected until river levels surge downstream—for example, flash floods in **Melamchi (2021)** and **Kagbeni (2023)** where high-elevation rainfall/debris-flow triggers occurred above sparse valley gauges.
- **Short Lead Time in Terai Rivers:** In flashy rivers like the **Kankai, Kamala, Bagmati, and West Rapti**, delayed or inaccurate areal rainfall estimates reduce early-warning lead time for downstream Terai communities.
- **Model Calibration Uncertainty:** Hydrological models (e.g., HEC-HMS) calibrated with biased valley-floor rainfall mispredict runoff volumes and peak arrival times in snow-fed/glacier-fed basins like **Koshi** and **Karnali**.

---

### Q. 6 (10 marks)
**Question:** What are the major problems in operation and management of irrigation systems of Nepal? Describe the pros and cons of peaking ROR storage.

**Answer:**

#### 1. Major O&M Problems in Nepal’s Irrigation Systems
1. **Sedimentation and Siltation:** High sediment load during monsoon clogs headworks, intake gates, and unlined canals (e.g., Sunsari–Morang, Bagmati, and Narayani systems).
2. **Inadequate O&M Budget and Deferred Maintenance:** Insufficient funds for timely desilting, lining repair, and gate maintenance lead to rapid physical deterioration.
3. **Weak Water Users Associations (WUAs):** Limited technical, financial, and conflict-resolution capacity among WUAs results in poor irrigation fee (ISF) collection and inequitable water distribution.
4. **Head–Tail Inequity:** Head-end farmers over-abstract water, leaving tail-end farmers with severe shortages during peak crop demand.
5. **Flood Damage and Slope Instability:** Hill Farmer-Managed Irrigation Systems (FMIS) suffer frequent canal washouts from landslides and flashy tributaries.
6. **Institutional Fragmentation & Encroachment:** Weak coordination between Department of Water Resources and Irrigation (DWRI), local governments, and agricultural agencies, plus urban encroachment on command areas.

#### 2. Pros and Cons of Peaking Run-of-River (PROR) Storage
A **Peaking Run-of-River (PROR)** hydropower plant stores river inflow for a few hours (typically 4–6 hours) in a daily pondage/headpond to generate peak-hour electricity during high-demand evening/morning periods.

- **Pros:**
  1. **Peak Power Matching & Higher Revenue:** Generates maximum power during Nepal’s peak evening load, reducing costly peak electricity imports.
  2. **Grid Stability:** Provides rapid spinning reserve and frequency/voltage support to the Integrated Nepal Power System (INPS).
  3. **Lower Social/Environmental Footprint than Storage Dams:** Requires much smaller inundation area and minimal displacement compared to seasonal reservoir projects.
  4. **Better Dry-Season Utilization:** Concentrates limited winter river flow into high-value peak hours instead of running continuously at low efficiency.

- **Cons:**
  1. **Hydropeaking Downstream Impacts:** Sudden daily fluctuations in downstream river discharge and water level harm aquatic ecosystems, fish habitats, and riverine safety for communities.
  2. **Rapid Pondage Sedimentation:** Reduced flow velocity in the headpond traps coarse/fine sediment, requiring frequent flushing and reducing live storage volume.
  3. **Conflict with Downstream Irrigation:** Retaining water during off-peak hours can disrupt continuous gravity intake into downstream irrigation canals unless a re-regulating pond is built.
  4. **Higher Civil/Mechanical Cost:** Needs larger waterways, bigger powerhouse capacity, and robust sediment-flushing structures than pure ROR plants.

---

## Section C (25 Marks)

### Q. 7 (5 marks)
**Question:** Highlight the significance of the Asian Highway in Nepal’s transportation system.

**Answer:**
The **Asian Highway (AH)** network—led by UNESCAP—connects Asian countries and links Nepal to regional trade corridors via **AH2** (Mahendra / East–West Highway: Kakarbhitta–Pathlaiya–Kohalpur–Mahendranagar) and **AH42** (Kodari–Kathmandu–Birgunj):

1. **Landlocked Transit & Trade Access:** Provides vital surface links from Kathmandu and industrial hubs to Indian border dry ports (Birgunj ICD, Biratnagar, Bhairahawa) and seaports (Kolkata/Haldia), as well as China via Tatopani/Kodari.
2. **Upgradation to International Standards:** Encourages upgrading Nepal’s strategic highways to multi-lane, higher axle-load, and safer geometric standards (NRS / AH Class I–II).
3. **National Integration & Economic Growth:** Spine route (AH2) connects eastern and western Terai agricultural/industrial belts, lowering freight travel time and logistics cost.
4. **Regional Connectivity & Tourism:** Promotes cross-border tourism, cultural exchange, and BBIN/SAARC regional economic integration.

---

### Q. 8 (10 marks)
**Question:** Discuss the challenges and design considerations specific to hill roads in Nepal, covering alignment selection, gradient determination and the integration of retaining and slope protection structures.

**Answer:**

#### 1. Key Challenges of Hill Roads in Nepal
- **Fragile Young Geology:** Fractured phyllite, slate, schist, and weak Siwalik formations prone to landslides, wedge failures, and erosion.
- **Steep Terrain & Monsoon Intensity:** High-intensity rainfall triggers debris flows, gully erosion, and road washouts.
- **Limited Right-of-Way (RoW) & Hairpin Bends:** Tight valleys and ridge topography constrain horizontal curve radii and passing sight distance.
- **High Construction & Maintenance Cost:** Heavy rock cutting, haulage constraints, and recurring monsoon restoration.

#### 2. Design Considerations
1. **Alignment Selection:**
   - Follow **ridge alignments** where feasible to minimize cross-drainage and landslide exposure, or stable mid-slope benches avoiding active slide zones, fault lines, and toe-cutting rivers.
   - Prefer **sunny (south-facing) slopes** to aid drying and snowmelt, and cross rivers at narrow, stable, rock-banked sites perpendicular to flow.
   - Use **cut-and-fill balance** (half-cut, half-fill) while avoiding excessive vertical rock cuts that destabilize overburden.
2. **Gradient Determination:**
   - Adhere to **Nepal Road Standard (NRS 2070)** limits: ruling gradient (~5–6%), limiting gradient (~7–10%), and exceptional gradient (up to 12% for short stretches in mountainous terrain).
   - Apply **grade compensation** on sharp horizontal curves and flatten gradients at **hairpin bends** (≤2.5–3%) and bridge approaches to ensure safe heavy-vehicle traction and braking.
   - Provide **climber lanes** or passing bays on long sustained grades.
3. **Integration of Retaining and Slope Protection Structures:**
   - **Retaining Walls:** Use gabion walls (flexible, free-draining, ideal for settling/weeping hill slopes), stone masonry walls (where sound foundation rock exists), or RCC cantilever/counterfort walls at space-constrained locations. Provide **weep holes** and granular filter backfill to relieve hydrostatic pore pressure.
   - **Breast Walls:** Support unstable uphill cut-faces without over-steepening.
   - **Drainage & Slope Protection:** Combine **catch-water drains** above cut slopes, lined **side drains**, and frequent **culverts/causeways** with **bio-engineering** (deep-rooted grasses like *Amliso*, brush layering, palisades, jute netting) and rock-bolting/shotcrete on fractured rock faces.

---

### Q. 9 (10 marks)
**Question:** Describes the types of road maintenance practiced in Nepal. Highlight its short coming and recommend suitable measures.

**Answer:**

#### 1. Types of Road Maintenance Practiced in Nepal (DoR / Local Roads)
1. **Routine Maintenance:** Continuous, day-to-day activities (clearing side drains, culvert inlets, vegetation cutting, pothole patching, crack sealing, shoulder dressing) often executed via length-workers.
2. **Recurrent Maintenance:** Performed periodically within a year based on traffic/weather wear (re-graveling, grading unpaved roads, minor edge repair, road marking/signage).
3. **Periodic Maintenance:** Major planned interventions every 3–7 years (resealing, surface dressing, thin asphalt overlay, major re-graveling) to restore structural/functional life.
4. **Emergency / Preventive Maintenance:** Urgent clearance of monsoon landslides, temporary diversions, bailey bridge erection, and gabion/slope stabilization after extreme weather events.
5. **Rehabilitation / Reconstruction:** Restoring failed pavements and damaged structures beyond routine/periodic repair.

#### 2. Shortcomings in Current Practice
- **Reactive ("Crisis") Approach:** Funds are disproportionately spent on emergency repairs after failure rather than timely preventive/periodic maintenance.
- **Chronic Underfunding & Delayed Procurement:** Late budget release and lengthy tendering delay pre-monsoon drainage clearing and periodic overlays.
- **Weak Quality Control & Overloading:** Poor compaction, substandard bitumen, and unregulated overloaded trucks accelerate premature rutting and fatigue cracking.
- **Poor Drainage Maintenance:** Blocked side drains and culverts saturate subgrades, causing rapid pavement collapse during monsoon.
- **Fragmented Asset Data:** Incomplete Road Asset Management System (RAMS) / pavement condition surveys at provincial and local levels.

#### 3. Recommended Measures
- Institutionalize **Road Asset Management Systems (RAMS)** and multi-year **Performance-Based Maintenance Contracts (PBMC)** for strategic corridors.
- Ring-fence dedicated maintenance funds (strengthening **Roads Board Nepal** revenue allocation) and ensure pre-monsoon readiness.
- Enforce **axle-load control** (weighbridges) and strict QA/QC testing during overlays.
- Integrate **bio-engineering** and climate-resilient drainage upgrades alongside routine length-worker programs.

---

## Section D (25 Marks)

### Q. 10 (5 marks)
**Question:** What is Biological Oxygen Demand? Why is the important in designing wastewater systems?

**Answer:**
**Biological Oxygen Demand (BOD)** is the amount of dissolved oxygen (in mg/L) consumed by aerobic microorganisms while decomposing biodegradable organic matter in wastewater at a specified temperature and time (conventionally 5 days at 20 °C, denoted $\text{BOD}_5$).

**Importance in Designing Wastewater Systems:**
1. **Measures Organic Strength:** Quantifies the pollution load of domestic and industrial sewage (raw municipal sewage typically has $\text{BOD}_5 \approx 150\text{–}300\text{ mg/L}$).
2. **Sizing Treatment Units:** Determines the volume, hydraulic retention time, and organic loading rate of biological reactors (activated sludge aeration tanks, trickling filters, oxidation ponds, UASB).
3. **Oxygen/Aeration Demand:** Sets the air/oxygen supply capacity (blowers/aerators) required to maintain aerobic conditions ($\text{DO} \ge 2\text{ mg/L}$) in secondary treatment.
4. **Sludge Production & Disposal:** Helps estimate excess biological sludge generation for sizing sludge thickeners and digesters.
5. **Receiving Stream Protection:** Ensures treated effluent meets national discharge standards (typically $\text{BOD}_5 \le 30\text{ mg/L}$) so receiving rivers do not suffer severe oxygen sag and fish kills.

---

### Q. 11 (10 marks)
**Question:** Describe various step involved in engineering, design, cost estimate and detailed study of a rural water supply system?

**Answer:**
A systematic Detailed Project Report (DPR) / detailed engineering study for a rural gravity-flow or pumping water supply system in Nepal follows these steps:

1. **Reconnaissance & Feasibility Study:**
   - Assess community demand, willingness to pay/participate, water-source availability, and initial environmental/social screening.
2. **Source Selection, Yield Measurement & Water Quality Testing:**
   - Measure dry-season safe yield (ideally in Chaitra–Jestha) and confirm statutory priority/user consent.
   - Test physical, chemical, and microbiological quality against **National Drinking Water Quality Standards (NDWQS)**.
3. **Topographical & Socio-Economic Survey:**
   - Conduct population/household census, map tap-stand/yard-connection locations, and run traverse/leveling surveys from source to reservoir and distribution clusters.
4. **Design Period & Water Demand Forecasting:**
   - Select design period (typically 15–20 years), forecast population (geometric/incremental methods), and compute per-capita demand (e.g., 45–65 L/capita/day for rural tap/yard schemes) plus institutional, livestock, and leakage allowances.
5. **Hydraulic Design of System Components:**
   - **Intake:** Spring box or stream intake with screen and silt trap.
   - **Transmission Main:** Size HDPE/GI pipes to carry peak flow while maintaining velocity limits ($0.6\text{–}3.0\text{ m/s}$) and safe working pressure (using Break Pressure Tanks, BPTs, where static head exceeds pipe PN rating).
   - **Treatment:** Roughing filter / Slow Sand Filter (if surface source) and chlorination unit.
   - **Service Reservoir (RVT):** Size balancing storage (typically 30–50% of daily demand plus fire/emergency reserve).
   - **Distribution Network:** Size branched/looped pipes for peak-hour factor (2.5–3.0) maintaining minimum residual head (≥5–7 m at tap stands).
6. **Structural & Geotechnical Design:**
   - Design masonry/RCC intakes, BPTs, RVTs, thrust blocks, air/washout valve chambers, and pipe-crossing bridges/anchors.
7. **Quantity Takeoff & Cost Estimation:**
   - Prepare Bill of Quantities (BoQ) using District Rate Analysis and Department of Water Supply and Sewerage Management (DWSSM) norms; compute material, skilled/unskilled labor, transportation, and contingency costs.
8. **Financial, Economic & Institutional Plan:**
   - Form Water Users and Sanitation Committee (WUSC), define tariff/O&M fund plan, and finalize construction schedule and drawings.

---

### Q. 12 (10 marks)
**Question:** What are the key indicators mentioned in Sustainable Development Goals 6 related to water supply and sanitation? How can Nepal achieve the goal?

**Answer:**

#### 1. Key SDG 6 Targets and Indicators (Water Supply & Sanitation)
- **Target 6.1 (Safe & Affordable Drinking Water):**
  - **Indicator 6.1.1:** Proportion of population using **safely managed drinking water services** (improved source located on premises, available when needed, and free from fecal and priority chemical contamination).
- **Target 6.2 (Sanitation & Hygiene):**
  - **Indicator 6.2.1:** Proportion of population using **(a) safely managed sanitation services** (improved facility not shared, where excreta are safely disposed in situ or treated off-site) and **(b) a handwashing facility with soap and water**.
- **Supporting SDG 6 Indicators:**
  - **6.3.1:** Proportion of domestic and industrial wastewater flows safely treated.
  - **6.3.2:** Proportion of bodies of water with good ambient water quality.
  - **6.4.1 & 6.4.2:** Water-use efficiency and level of water stress.
  - **6.5.1:** Degree of Integrated Water Resources Management (IWRM) implementation.
  - **6.a / 6.b:** International cooperation and local community participation in WASH management.

#### 2. Roadmap for Nepal to Achieve SDG 6
1. **Shift from "Basic" to "Safely Managed" Water:**
   - While Nepal achieved high basic water coverage, microbial contamination (E. coli) and intermittent supply remain widespread. Expand **water safety plans (WSPs)**, chlorination, and household/community treatment (especially in Terai arsenic/iron zones and urban networks).
2. **Scale Up Fecal Sludge Management (FSM) & Wastewater Treatment:**
   - Sustain **Open Defecation Free (ODF)** gains by building municipal fecal sludge treatment plants (FSTPs) and decentralized/centralized sewerage treatment (e.g., Bagmati/Kathmandu Valley and emerging municipalities).
3. **Climate-Resilient WASH Infrastructure:**
   - Protect hill spring sources (spring-shed conservation/recharge ponds), design flood-resilient Terai tube wells/intakes, and diversify sources against drying springs.
4. **Strengthen Local Governance & WUSC Capacity:**
   - Empower municipalities and WUSCs with sustainable tariff models, O&M revolving funds, and real-time WASH MIS monitoring.
5. **Enforce Industrial Effluent & Ambient Water Standards:**
   - Strictly monitor industrial discharges and solid waste dumping to protect river water quality under **Indicator 6.3**.
