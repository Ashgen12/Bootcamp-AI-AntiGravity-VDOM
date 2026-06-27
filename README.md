# V-DOM PRO // Vehicle Dust Outflow Mitigation System
### *Chhattisgarh State NCAP Intelligent Highway Corridor (NH-53) Dust Control Solution*

V-DOM PRO is an interactive, physics-calibrated engineering dashboard and simulator designed to model particulate matter (PM10) outflow mitigation from heavy commercial vehicles (HCVs) traversing the Raipur-Durg-Bhilai industrial corridor (NH-53) in Chhattisgarh, India.

This project is built using real-world source apportionment data from the Chhattisgarh Environment Conservation Board (CECB) and features a suite of cutting-edge, high-potential niche technologies to contain and suppress cargo spillage and road dust resuspension.

---

## 1. Project Context & Real-World Data
The Raipur-Bhilai corridor is a major industrial artery heavily loaded with heavy vehicles carrying coal, clinker, fly ash, slag, and iron ore fines.

### CECB Ambient PM10 Apportionment (Raipur-Durg-Bhilai Area)
*   **Road Dust Resuspension:** **30.0%** (Fugitive mineral spills ground down by tires)
*   **Construction Dust:** **37.0%**
*   **Heavy Industrial Emissions:** **21.0%**
*   **Direct Vehicular Exhaust:** **12.0%** (Congested stop-and-go heavy truck queues)

V-DOM PRO targets the **30.0% Road Dust Resuspension** at its root by eliminating tailgate spillage, and reduces **Direct Vehicular Exhaust** by improving traffic flow efficiency and speed.

### corridor Hotspots (NH-53 Sector)
1.  **Tatibandh Junction:** 14,200 HCVs/day | Peak PM10: 485 µg/m³
2.  **Kumhari Bypass:** 11,800 HCVs/day | Peak PM10: 310 µg/m³
3.  **Charoda Industrial Gate:** 12,900 HCVs/day | Peak PM10: 420 µg/m³
4.  **Bhilai-3 Intersection:** 11,200 HCVs/day | Peak PM10: 290 µg/m³
5.  **Power House (Bhilai):** 13,800 HCVs/day | Peak PM10: 460 µg/m³

---

## 2. Trending Niche Technologies Modeled
V-DOM PRO shifts cargo protection away from passive tarps and water misting (which deplete resource/fail under body shifting) into active systems:

1.  **MRE Dynamic Tailgate Seals (Magnetorheological Elastomer):** Elastomer composite containing Carbonyl Iron Particles. Alters stiffness up to 4.2x under electric current, adapting to vehicle body vibration to maintain a 99.8% hermetic tailgate seal.
2.  **ABLS Active Cyclone (Active Boundary Layer Suction):** Vacuum micro-channels along the tailgate boundary layer that pull fugitive dust into a chassis-mounted cyclone filter assembly before it can escape.
3.  **Sonic Dust Agglomerator (Waterless Acoustic Horn):** Emits silent, high-intensity 28kHz ultrasonic waves at the tailgate exit to cause dust particles to collide, clump together (agglomerate), and drop immediately under gravity.
4.  **Nanofiber Smart Cover (PU-Silica):** A high-durability nanofiber textile equipped with piezoelectric sensors and auto-tensioners to counter high wind-shear and prevent top-bed erosion.

---

## 3. Core Features of the Dashboard
*   **Interactive 2D Canvas Simulator:** Renders a dumper truck with rotatable wheels, wind streamlines, and particle physics. Activating the toggles highlights the active technologies (MRE seal, cyclone filter, sonic arcs) and alters particle flow.
*   **Sonic Agglomeration Simulator:** Simulates acoustic waves that clump escaping dust particles into larger, heavy clusters that fall straight down to the road.
*   **ABLS Suction Simulator:** Draws escaping tail boundary dust directly into the chassis filtration unit.
*   **What-If Regional Calculator:** Sliders for Daily Truck Volume and Fleet Adoption Rate dynamically compute saved materials (Tons), travel time restored (minutes), monthly fleet savings (INR Crores), and ambient corridor PM10 drops.
*   **Real-time Chart.js Graph:** Plots baseline corridor PM10 levels against projected curves across adoption percentages (0% to 100%).
*   **Interactive Map:** Renders an SVG path of the NH-53 corridor. Clicking on hotspot nodes updates local monitoring and traffic statistics.

---

## 4. Local Installation & Setup

1.  Clone this repository:
    ```bash
    git clone https://github.com/Ashgen12/Bootcamp-AI-AntiGravity-VDOM.git
    cd Bootcamp-AI-AntiGravity-VDOM
    ```

2.  Run a local static file server to bypass browser file security restrictions for local storage/Chart.js scripts.
    *   Using Python:
        ```bash
        python -m http.server 8080
        ```
    *   Using Node.js:
        ```bash
        npx http-server -p 8080
        ```

3.  Open your browser and navigate to:
    ```
    http://localhost:8080/index.html
    ```

---

## 5. Technology Stack
*   **Core Structure:** Semantic HTML5
*   **Styling & Theme:** Vanilla CSS3 (Glassmorphism Dark Mode)
*   **Logic & Animation:** Vanilla JavaScript ES6 (Canvas API, custom particle physics loops)
*   **Icons:** Lucide Icons CDN
*   **Graphics:** Chart.js CDN
