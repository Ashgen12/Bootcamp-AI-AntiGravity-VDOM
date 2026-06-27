// APP STATE
const state = {
    toggles: {
        tarp: false,
        gasket: false,
        aero: false,
        mist: false
    },
    cargoType: 'iron-ore',
    selectedHotspot: 'tatibandh',
    truckVolume: 12000,
    adoptionRate: 40,
    activeTab: 'epdm'
};

// DATASETS
const HOTSPOTS = {
    tatibandh: { name: 'Tatibandh Junction', pm10: 485, spill: 24, speed: 24, volume: 14200, status: 'Hazardous', statusClass: 'badge-red' },
    kumhari: { name: 'Kumhari Flyover Stretches', pm10: 310, spill: 19, speed: 38, volume: 11800, status: 'Very Poor', statusClass: 'badge-red' },
    charoda: { name: 'Charoda Industrial Gate', pm10: 420, spill: 22, speed: 28, volume: 12900, status: 'Hazardous', statusClass: 'badge-red' },
    bhilai3: { name: 'Bhilai-3 Intersection', pm10: 290, spill: 16, speed: 42, volume: 11200, status: 'Poor', statusClass: 'badge-orange' },
    powerhouse: { name: 'Power House Stretches', pm10: 460, spill: 23, speed: 25, volume: 13800, status: 'Hazardous', statusClass: 'badge-red' }
};

const CARGO_SPECS = {
    'iron-ore': { name: 'Iron Ore Fines', baseSpillage: 22, color: '#991b1b', particleColor: '#a13f28', density: '2.3 g/cm³', topShare: 0.30, tailShare: 0.65, aeroShare: 0.05 },
    'coal': { name: 'Coal / Slag', baseSpillage: 18, color: '#334155', particleColor: '#3c3f4a', density: '1.4 g/cm³', topShare: 0.55, tailShare: 0.35, aeroShare: 0.10 },
    'fly-ash': { name: 'Fly Ash / Cement', baseSpillage: 28, color: '#cbd5e1', particleColor: '#cbd5e1', density: '1.1 g/cm³', topShare: 0.40, tailShare: 0.50, aeroShare: 0.10 }
};

const SPECS_INFO = {
    epdm: {
        title: 'MRE Dynamic Tailgate Seal (Magnetorheological Elastomer)',
        desc: 'An smart elastomer composite whose stiffness and shape change dynamically in response to electric currents/magnetic fields. Responds to dumper body vibrations to preserve an absolute zero-gap seam.',
        rows: [
            ['Base Composition', 'Carbonyl Iron Particles (CIP) + EPDM Rubber Matrix'],
            ['Dynamic Stiffness Variance', 'Up to 4.2x adjustment under magnetic activation'],
            ['Containment Level', '99.8% hermetic seal for particles down to 5 microns'],
            ['Lifespan / Durability', '24 Months (excellent abrasion resistance)'],
            ['Unit Cost', '₹24,000 ($290 USD) including controller system']
        ]
    },
    aero: {
        title: 'ABLS Active Cyclone System (Active Boundary Layer Suction)',
        desc: 'Active air suction micro-channels situated along the tailgate perimeter and cargo top edge. Vacuums dust-laden boundary layer air, routing it through a compact chassis cyclone dust collector.',
        rows: [
            ['Suction Pressure', '-0.35 Bar (continuous vacuum draw)'],
            ['Filtration Assembly', 'Multi-stage cyclone separator + washable PTFE filter cartridge'],
            ['Power Requirement', '85 Watts (fed from truck alternator system)'],
            ['Plume Containment', 'Sucks in 80% of aerodynamic trailing dust'],
            ['Unit Cost', '₹45,000 ($540 USD) complete modular installation']
        ]
    },
    mist: {
        title: 'Ultrasonic Dust Agglomerator (Waterless Sonic Suppressor)',
        desc: 'Dry, acoustic-wave dust suppression system. Emits standing high-frequency acoustic waves (28kHz) at the tailgate outflow zone. Forces PM2.5 and PM10 to collide, agglomerate, and drop.',
        rows: [
            ['Acoustic Frequency', '28.4 kHz (Ultrasonic, completely silent to humans/livestock)'],
            ['Acoustic Power Output', '118 dB (focused wave field)'],
            ['Water Consumed', '0.0 Liters/hour (100% dry, waterless operation)'],
            ['Agglomeration Rate', '90% of particulate matter precipitated within 1.5m'],
            ['Unit Cost', '₹32,000 ($385 USD) including alloy transducer horns']
        ]
    }
};

let impactChart = null;
let canvas, ctx;
let animationFrameId;
const particles = [];
let roadOffset = 0;

// INITIALIZATION
window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initCanvas();
    initChart();
    calculateImpact();
});

// INTERACTIVE CORRIDOR MAP NODES
function selectHotspot(hotspotKey) {
    state.selectedHotspot = hotspotKey;
    
    document.querySelectorAll('.map-node').forEach(node => {
        node.classList.remove('active');
    });
    const selectedNode = document.getElementById(`node-${hotspotKey}`);
    if (selectedNode) selectedNode.classList.add('active');
    
    const data = HOTSPOTS[hotspotKey];
    document.getElementById('hotspot-name').innerText = data.name;
    
    const statusBadge = document.getElementById('hotspot-status');
    statusBadge.innerText = data.status;
    statusBadge.className = `badge ${data.statusClass}`;
    
    document.getElementById('hotspot-pm10').innerText = `${data.pm10} µg/m³`;
    document.getElementById('hotspot-spill').innerText = `${data.spill} kg/truck`;
    document.getElementById('hotspot-speed').innerText = `${data.speed} km/h`;
    document.getElementById('hotspot-volume').innerText = `${data.volume.toLocaleString()}/day`;
    
    const alertPulse = document.getElementById('status-pulse');
    const alertText = document.getElementById('status-text');
    if (data.pm10 > 400) {
        alertPulse.className = 'pulse-dot red';
        alertText.innerText = 'CRITICAL CORRIDOR POLLUTION';
        alertText.style.color = 'var(--danger)';
    } else if (data.pm10 > 300) {
        alertPulse.className = 'pulse-dot red';
        alertText.innerText = 'SEVERE POLLUTION ZONE';
        alertText.style.color = 'var(--danger)';
    } else {
        alertPulse.className = 'pulse-dot green';
        alertText.innerText = 'POLLUTION UNDER CONTROL';
        alertText.style.color = 'var(--success)';
    }
}

// TOGGLE ENGINEERING MODULES
function toggleTech(techKey) {
    state.toggles[techKey] = !state.toggles[techKey];
    
    const card = document.getElementById(`card-${techKey}`);
    if (state.toggles[techKey]) {
        card.classList.add('active');
    } else {
        card.classList.remove('active');
    }
    
    calculateImpact();
}

function changeCargoType() {
    state.cargoType = document.getElementById('vehicle-type').value;
    calculateImpact();
}

function switchSpecTab(tabKey) {
    state.activeTab = tabKey;
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const btn = Array.from(document.querySelectorAll('.tab-btn')).find(b => b.getAttribute('onclick').includes(tabKey));
    if (btn) btn.classList.add('active');
    
    const spec = SPECS_INFO[tabKey];
    document.getElementById('spec-tech-title').innerText = spec.title;
    document.getElementById('spec-tech-desc').innerText = spec.desc;
    
    const tableBody = document.getElementById('spec-table-body');
    tableBody.innerHTML = '';
    spec.rows.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${row[0]}</td><td>${row[1]}</td>`;
        tableBody.appendChild(tr);
    });
}

// DYNAMIC MATH AND FORMULAS (UPGRADED NICHE PHYSICAL MODELS)
function calculateImpact() {
    state.truckVolume = parseInt(document.getElementById('slider-truck-volume').value);
    state.adoptionRate = parseInt(document.getElementById('slider-adoption').value);
    
    document.getElementById('val-truck-volume').innerHTML = `${state.truckVolume.toLocaleString()} <span class="unit-text">trucks</span>`;
    document.getElementById('val-adoption').innerText = `${state.adoptionRate}%`;
    
    const cargo = CARGO_SPECS[state.cargoType];
    const baseSpillPerTruck = cargo.baseSpillage;
    
    let topSpillShare = cargo.topShare;
    let tailgateSpillShare = cargo.tailShare;
    let aeroSpillShare = cargo.aeroShare;
    
    // Niche Reductions
    // 1. Nanofiber Smart Cover (AI Tarp) - reduces top blow by 98%
    if (state.toggles.tarp) {
        topSpillShare *= 0.02;
    }
    
    // 2. MRE Gasket Seal - reduces tailgate leakage by 99.8%
    if (state.toggles.gasket) {
        tailgateSpillShare *= 0.002;
    }
    
    // 3. ABLS Active Suction Cyclone - sucks 85% of aero lift and 25% of top wind shear
    if (state.toggles.aero) {
        aeroSpillShare *= 0.15;
        topSpillShare *= 0.75;
    }
    
    let totalEscapingFraction = topSpillShare + tailgateSpillShare + aeroSpillShare;
    
    // 4. Sonic Agglomerator - dry wave precipitates 90% of escaping dust
    if (state.toggles.mist) {
        totalEscapingFraction *= 0.10;
    }
    
    const overallEfficiency = 1.0 - totalEscapingFraction;
    const effPct = Math.round(overallEfficiency * 100);
    
    // Update Badge
    const reductionBadge = document.getElementById('hud-reduction-badge');
    const suppressionPct = document.getElementById('hud-suppression-pct');
    suppressionPct.innerText = `${effPct}%`;
    if (effPct === 0) {
        reductionBadge.className = 'dust-reduction-badge zero';
    } else {
        reductionBadge.className = 'dust-reduction-badge';
    }
    
    // HUD Output Status
    const hudOutflow = document.getElementById('hud-outflow-velocity');
    if (effPct > 85) {
        hudOutflow.innerText = 'Zero Plume';
        hudOutflow.className = 'hud-val text-emerald';
    } else if (effPct > 45) {
        hudOutflow.innerText = 'Low Outflow';
        hudOutflow.className = 'hud-val text-cyan';
    } else {
        hudOutflow.innerText = 'Critical Leak';
        hudOutflow.className = 'hud-val text-red';
    }
    
    // Regional calculations mapped against CECB data
    const baselineDailySpillage = (state.truckVolume * baseSpillPerTruck) / 1000; // Tons
    const currentDailySpillage = baselineDailySpillage * (1.0 - (state.adoptionRate / 100) * overallEfficiency);
    const dailyPreventedTons = baselineDailySpillage - currentDailySpillage;
    
    // Ambient PM10 Calculations
    // According to CECB source apportionment: Road dust (30%) + vehicular exhaust (12%) = 42% transport contribution.
    // Road dust resuspension is directly dependent on spillage. Direct vehicular exhaust drops slightly due to faster transit.
    const backgroundPM10 = 75; // industrial background
    const baseCorridorPM10 = 430;
    
    // Mitigated PM10
    const roadDustImpactShare = 0.30;
    const exhaustImpactShare = 0.12;
    
    // Spillage mitigation reduces road dust portion by overallEfficiency * adoptionRate
    const roadDustReduction = roadDustImpactShare * (state.adoptionRate / 100) * overallEfficiency;
    // Smoother traffic flow saves direct exhaust by up to 25% under full adoption
    const exhaustReduction = exhaustImpactShare * (state.adoptionRate / 100) * overallEfficiency * 0.25;
    
    const pm10Factor = 1.0 - (roadDustReduction + exhaustReduction);
    const currentPM10 = baseCorridorPM10 * pm10Factor;
    
    // Commute savings (Raipur-Bhilai transit time)
    const travelTimeSavedMins = 25.0 * (state.adoptionRate / 100) * overallEfficiency;
    
    // Financial: Value of material recovered + fuel saved + cargo safety
    // MRE + Nanofiber + ABLS improves dumper fuel economy by 1.8% (aerodynamic relief)
    const materialValueSaved = dailyPreventedTons * 3000; // Mineral value
    const fuelSavings = state.toggles.aero ? (state.truckVolume * (state.adoptionRate / 100) * 1.8 * 90) : 0;
    const dailySavingsINR = materialValueSaved + fuelSavings + (travelTimeSavedMins * 45000 * 3);
    const monthlySavingsCrores = (dailySavingsINR * 30) / 10000000;
    
    // Health Index Improvement (based on PM10 drop)
    const healthImprovementPct = ((baseCorridorPM10 - currentPM10) / baseCorridorPM10) * 44.5;
    
    // Update display
    document.getElementById('impact-dust-prevented').innerText = `${dailyPreventedTons.toFixed(1)} Tons`;
    document.getElementById('impact-time-saved').innerText = `${travelTimeSavedMins.toFixed(1)} Mins`;
    document.getElementById('impact-savings').innerText = `₹${monthlySavingsCrores.toFixed(2)} Cr`;
    document.getElementById('impact-health').innerText = `+${healthImprovementPct.toFixed(1)}%`;
    
    updateChart(overallEfficiency);
}

// CHART DESIGN
function initChart() {
    const ctxChart = document.getElementById('impact-chart').getContext('2d');
    
    const adoptions = [0, 20, 40, 60, 80, 100];
    
    impactChart = new Chart(ctxChart, {
        type: 'line',
        data: {
            labels: adoptions.map(a => `${a}%`),
            datasets: [
                {
                    label: 'CG Environmental Baseline',
                    data: [430, 430, 430, 430, 430, 430],
                    borderColor: 'rgba(244, 63, 94, 0.3)',
                    borderWidth: 1.5,
                    borderDash: [6, 6],
                    fill: false,
                    pointRadius: 0
                },
                {
                    label: 'V-DOM Pro Projected PM10',
                    data: [430, 350, 270, 190, 110, 80],
                    borderColor: '#0ea5e9',
                    borderWidth: 2.5,
                    fill: true,
                    backgroundColor: 'rgba(14, 165, 233, 0.04)',
                    tension: 0.25,
                    pointBackgroundColor: '#0ea5e9',
                    pointBorderColor: '#fff',
                    pointRadius: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#94a3b8',
                        font: { size: 9, family: 'Plus Jakarta Sans' },
                        boxWidth: 8
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: '#05070e',
                    borderColor: 'rgba(255,255,255,0.05)',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    min: 50,
                    max: 500,
                    grid: { color: 'rgba(255, 255, 255, 0.02)' },
                    ticks: {
                        color: '#475569',
                        font: { size: 8 },
                        callback: function(value) { return value + ' µ'; }
                    }
                },
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.02)' },
                    ticks: { color: '#475569', font: { size: 8 } }
                }
            }
        }
    });
}

function updateChart(efficiency) {
    if (!impactChart) return;
    
    const baseCorridorPM10 = 430;
    const adoptions = [0, 20, 40, 60, 80, 100];
    
    // Recalculate PM10 path for chart points
    const newPM10Data = adoptions.map(rate => {
        const roadDustReduction = 0.30 * (rate / 100) * efficiency;
        const exhaustReduction = 0.12 * (rate / 100) * efficiency * 0.25;
        return baseCorridorPM10 * (1.0 - (roadDustReduction + exhaustReduction));
    });
    
    impactChart.data.datasets[1].data = newPM10Data;
    
    if (efficiency > 0.85) {
        impactChart.data.datasets[1].borderColor = '#10b981';
        impactChart.data.datasets[1].backgroundColor = 'rgba(16, 185, 129, 0.04)';
    } else if (efficiency > 0.45) {
        impactChart.data.datasets[1].borderColor = '#0ea5e9';
        impactChart.data.datasets[1].backgroundColor = 'rgba(14, 165, 233, 0.04)';
    } else {
        impactChart.data.datasets[1].borderColor = '#f43f5e';
        impactChart.data.datasets[1].backgroundColor = 'rgba(244, 63, 94, 0.04)';
    }
    
    impactChart.update('none');
}

// CANVAS DUST & MIST PARTICLES WITH NICHE TECH GRAPHICS
function initCanvas() {
    canvas = document.getElementById('vehicle-canvas');
    ctx = canvas.getContext('2d');
    particles.length = 0;
    
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animate();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawRoad();
    spawnParticles();
    updateAndDrawParticles();
    drawTruck();
    
    animationFrameId = requestAnimationFrame(animate);
}

function drawRoad() {
    roadOffset = (roadOffset - 4.5) % 60;
    
    ctx.fillStyle = '#03050a';
    ctx.fillRect(0, 220, canvas.width, 60);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.lineTo(canvas.width, 220);
    ctx.stroke();
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = roadOffset; x < canvas.width + 60; x += 60) {
        ctx.moveTo(x, 245);
        ctx.lineTo(x + 25, 245);
    }
    ctx.stroke();
}

function spawnParticles() {
    const cargo = CARGO_SPECS[state.cargoType];
    const particleColor = cargo.particleColor;
    
    // Top Cargo Wind-shear spillage
    if (!state.toggles.tarp) {
        const count = state.cargoType === 'fly-ash' ? 4 : 2;
        for (let i = 0; i < count; i++) {
            if (Math.random() < 0.6) {
                particles.push({
                    x: 185 + Math.random() * 200,
                    y: 110,
                    vx: -3.5 - Math.random() * 4,
                    vy: -1.2 - Math.random() * 2,
                    life: 70 + Math.random() * 40,
                    maxLife: 110,
                    size: 2 + Math.random() * 3,
                    color: particleColor,
                    type: 'dust',
                    agglomerated: false,
                    suctionPulled: false
                });
            }
        }
    }
    
    // Tailgate spillage
    if (!state.toggles.gasket) {
        const count = state.cargoType === 'fly-ash' ? 5 : (state.cargoType === 'iron-ore' ? 4 : 2);
        for (let i = 0; i < count; i++) {
            if (Math.random() < 0.75) {
                particles.push({
                    x: 140,
                    y: 115 + Math.random() * 95,
                    vx: -2 - Math.random() * 3.5,
                    vy: -0.5 + Math.random() * 1.2,
                    life: 80 + Math.random() * 40,
                    maxLife: 120,
                    size: 2 + Math.random() * 3,
                    color: particleColor,
                    type: 'dust',
                    agglomerated: false,
                    suctionPulled: false
                });
            }
        }
    } else {
        // MRE gasket allows almost zero escape (99.8%)
        if (Math.random() < 0.01) {
            particles.push({
                x: 140,
                y: 180 + Math.random() * 20,
                vx: -2 - Math.random() * 1.5,
                vy: 0,
                life: 30,
                maxLife: 30,
                size: 1,
                color: particleColor,
                type: 'dust',
                agglomerated: false,
                suctionPulled: false
            });
        }
    }
    
    // Road Resuspended dust (decreased by regional fleet adoption)
    const cleanRoadMultiplier = 1.0 - (state.adoptionRate / 100) * (state.toggles.gasket ? 0.8 : 0.4);
    if (Math.random() < 0.35 * cleanRoadMultiplier) {
        // Rear tire
        particles.push({
            x: 195,
            y: 215,
            vx: -4 - Math.random() * 3,
            vy: -2 - Math.random() * 3,
            life: 40 + Math.random() * 30,
            maxLife: 70,
            size: 2.2 + Math.random() * 2.5,
            color: '#474442',
            type: 'dust',
            agglomerated: false,
            suctionPulled: false
        });
    }
}

function updateAndDrawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life--;
        
        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }
        
        // ABLS Suction logic: Sucks in particles near tailgate/top-rear
        if (state.toggles.aero && p.type === 'dust' && !p.suctionPulled) {
            // Suction centers: tailgate top (140, 110) & tailgate bottom (140, 205)
            const dx1 = p.x - 140;
            const dy1 = p.y - 110;
            const dist1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
            
            const dx2 = p.x - 140;
            const dy2 = p.y - 205;
            const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
            
            if (dist1 < 38) {
                p.vx += (140 - p.x) * 0.15;
                p.vy += (110 - p.y) * 0.15;
                if (dist1 < 8) {
                    p.suctionPulled = true;
                    p.life = 0;
                    continue;
                }
            } else if (dist2 < 38) {
                p.vx += (140 - p.x) * 0.15;
                p.vy += (205 - p.y) * 0.15;
                if (dist2 < 8) {
                    p.suctionPulled = true;
                    p.life = 0;
                    continue;
                }
            }
        }
        
        // Sonic Agglomeration wave precipitation logic (dry wave clumping)
        if (state.toggles.mist && p.type === 'dust' && !p.agglomerated) {
            // Check if particle is inside the sonic horn projection zone (left of tailgate: x < 140, y: 110-210)
            if (p.x < 140 && p.x > 80 && p.y > 110 && p.y < 215) {
                // Wave vibration causes collisions -> clumping
                if (Math.random() < 0.25) {
                    p.agglomerated = true;
                    p.color = '#c084fc'; // Light purple acoustic dust cluster
                    p.size *= 2.3; // clumping increases volume
                    p.vy += 0.85; // drop straight down due to high density
                    p.vx *= 0.6; // decelerate horizontal slide
                    p.life = Math.min(p.life, 30); // drops rapidly to ground
                }
            }
        }
        
        // Base aerodynamics
        if (p.type === 'dust' && p.x < 140 && !p.agglomerated) {
            p.vy += 0.05; // natural gravity
            // Swirl turbulence behind truck
            p.vy += Math.sin(p.life * 0.08) * 0.08;
        }
        
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.y >= 220) {
            p.y = 220;
            p.vx *= 0.65;
            p.vy = 0;
            if (p.type === 'dust') {
                p.size = Math.max(0.5, p.size - 0.04);
            }
        }
        
        ctx.fillStyle = p.color;
        const alpha = p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        if (p.agglomerated) {
            ctx.shadowColor = 'rgba(192, 132, 252, 0.4)';
            ctx.shadowBlur = 4;
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
    ctx.globalAlpha = 1.0;
}

function drawTruck() {
    const cargo = CARGO_SPECS[state.cargoType];
    
    // Draw airflow lines
    drawAirflow();
    
    const xBase = 140;
    const yBase = 100;
    
    // 1. CARGO MATERIAL LOAD
    ctx.fillStyle = cargo.color;
    ctx.beginPath();
    ctx.moveTo(xBase + 10, yBase + 15);
    ctx.quadraticCurveTo(xBase + 120, yBase + 8, xBase + 240, yBase + 18);
    ctx.lineTo(xBase + 240, yBase + 100);
    ctx.lineTo(xBase + 5, yBase + 100);
    ctx.closePath();
    ctx.fill();
    
    // 2. DUMP CONTAINER
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xBase, yBase + 10);
    ctx.lineTo(xBase + 245, yBase + 10);
    ctx.lineTo(xBase + 245, yBase + 100);
    ctx.lineTo(xBase + 5, yBase + 100);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Rib Stiffeners
    ctx.fillStyle = '#030712';
    ctx.fillRect(xBase + 50, yBase + 12, 6, 83);
    ctx.fillRect(xBase + 100, yBase + 12, 6, 83);
    ctx.fillRect(xBase + 150, yBase + 12, 6, 83);
    ctx.fillRect(xBase + 200, yBase + 12, 6, 83);
    
    // 3. FRONT DRIVER CABIN
    ctx.fillStyle = '#0b0f19';
    ctx.strokeStyle = '#1f2937';
    ctx.beginPath();
    ctx.moveTo(xBase + 247, yBase + 95);
    ctx.lineTo(xBase + 247, yBase + 18);
    ctx.lineTo(xBase + 310, yBase + 18);
    ctx.lineTo(xBase + 310, yBase + 45);
    ctx.lineTo(xBase + 355, yBase + 45);
    ctx.lineTo(xBase + 355, yBase + 95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Windshield
    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.moveTo(xBase + 265, yBase + 23);
    ctx.lineTo(xBase + 300, yBase + 23);
    ctx.lineTo(xBase + 300, yBase + 40);
    ctx.lineTo(xBase + 265, yBase + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Grill
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(xBase + 310, yBase + 72, 48, 20);
    
    // Cabin Headlight
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#eab308';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(xBase + 354, yBase + 82, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Chassis beam
    ctx.fillStyle = '#020617';
    ctx.fillRect(xBase - 12, yBase + 100, 322, 14);
    
    // 4. WHEELS ROTATION
    const rotation = (roadOffset / 60) * Math.PI * 2;
    drawWheel(195, yBase + 112, 22, rotation);
    drawWheel(235, yBase + 112, 22, rotation);
    drawWheel(338, yBase + 112, 22, rotation);
    
    // 5. UPGRADED TECH VISUAL OVERLAYS
    // A. PU-Silica Nanofiber Cover (Smart Tarp)
    if (state.toggles.tarp) {
        ctx.fillStyle = 'rgba(99, 102, 241, 0.65)'; // Indigo Nanofiber
        ctx.strokeStyle = '#a5b4fc';
        ctx.lineWidth = 1.5;
        
        ctx.beginPath();
        ctx.moveTo(xBase + 1, yBase + 9);
        ctx.quadraticCurveTo(xBase + 120, yBase - 6, xBase + 244, yBase + 9);
        ctx.lineTo(xBase + 244, yBase + 13);
        ctx.quadraticCurveTo(xBase + 120, yBase - 1, xBase + 1, yBase + 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Glowing sensor points on Tarp
        ctx.fillStyle = '#6366f1';
        ctx.shadowColor = '#6366f1';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(xBase + 40, yBase + 5, 2.5, 0, Math.PI*2);
        ctx.arc(xBase + 120, yBase - 2, 2.5, 0, Math.PI*2);
        ctx.arc(xBase + 200, yBase + 6, 2.5, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
    
    // B. MRE Magnetic Seal (Pulsating Seam Seal)
    if (state.toggles.gasket) {
        const pulse = Math.abs(Math.sin(Date.now() / 250));
        ctx.strokeStyle = `rgba(16, 185, 129, ${0.4 + pulse * 0.6})`; // Emerald pulse
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 6 + pulse * 6;
        
        ctx.beginPath();
        ctx.moveTo(xBase, yBase + 10);
        ctx.lineTo(xBase, yBase + 100);
        ctx.stroke();
        ctx.shadowBlur = 0;
    }
    
    // C. ABLS Active Suction Cyclone
    if (state.toggles.aero) {
        // Draw chassis-mounted Cyclone Separator filter unit
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 1.5;
        // Cylinder
        ctx.fillRect(xBase + 80, yBase + 104, 18, 25);
        ctx.strokeRect(xBase + 80, yBase + 104, 18, 25);
        
        // Glowing cyclone interior indicator
        ctx.fillStyle = '#0ea5e9';
        ctx.shadowColor = '#0ea5e9';
        ctx.shadowBlur = 4;
        ctx.fillRect(xBase + 85, yBase + 108, 8, 12);
        ctx.shadowBlur = 0;
        
        // Draw suction inlet lines running from tailgate to cyclone
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xBase, yBase + 15);
        ctx.lineTo(xBase + 80, yBase + 112);
        ctx.moveTo(xBase, yBase + 95);
        ctx.lineTo(xBase + 80, yBase + 120);
        ctx.stroke();
        
        // Suction arrows at tailgate perimeter (draw 4 cyan triangles pointing into tailgate)
        ctx.fillStyle = '#38bdf8';
        const arrowTime = (Date.now() / 200) % 10;
        for (let i = 0; i < 4; i++) {
            const y = yBase + 20 + (i * 24);
            const x = xBase - 15 + arrowTime;
            if (x < xBase) {
                ctx.beginPath();
                ctx.moveTo(x, y - 3);
                ctx.lineTo(x + 5, y);
                ctx.lineTo(x, y + 3);
                ctx.closePath();
                ctx.fill();
            }
        }
    }
    
    // D. Sonic Dust Agglomerator Waves (Ultrasonic concentric arcs)
    if (state.toggles.mist) {
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
        ctx.lineWidth = 1.5;
        
        // Concentric waves moving outwards
        const waveOffset = (Date.now() / 150) % 25;
        for (let r = waveOffset; r < 90; r += 25) {
            ctx.beginPath();
            ctx.arc(xBase - 6, yBase + 55, r, Math.PI * 0.65, Math.PI * 1.35);
            ctx.stroke();
        }
        
        // Draw sonic transducers
        ctx.fillStyle = '#7c3aed';
        ctx.fillRect(xBase - 5, yBase + 25, 5, 10);
        ctx.fillRect(xBase - 5, yBase + 75, 5, 10);
    }
}

function drawWheel(x, y, r, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    ctx.fillStyle = '#06090e';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#02040a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        ctx.moveTo(0, 0);
        const angle = (i / 6) * Math.PI * 2;
        ctx.lineTo(Math.cos(angle) * (r - 3), Math.sin(angle) * (r - 3));
    }
    ctx.stroke();
    
    ctx.fillStyle = '#02040a';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function drawAirflow() {
    ctx.lineWidth = 1.25;
    const lines = [
        { y: 55, offset: 0 },
        { y: 75, offset: 25 },
        { y: 95, offset: 50 }
    ];
    
    lines.forEach((line) => {
        ctx.beginPath();
        // If ABLS Active Cyclone is ON, laminar airflow remains clean and stable
        if (state.toggles.aero) {
            ctx.strokeStyle = 'rgba(14, 165, 233, 0.15)';
            ctx.moveTo(560, line.y);
            ctx.lineTo(440, line.y);
            ctx.quadraticCurveTo(400, line.y - 38, 360, line.y - 38);
            ctx.lineTo(145, line.y - 38);
            ctx.quadraticCurveTo(120, line.y - 20, 20, line.y - 10);
        } else {
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.08)';
            ctx.moveTo(560, line.y);
            ctx.lineTo(440, line.y);
            ctx.quadraticCurveTo(400, line.y - 38, 360, line.y - 38);
            ctx.lineTo(145, line.y - 38);
            
            // Recirculation bubble behind tail
            const angle = (Date.now() / 160);
            ctx.bezierCurveTo(
                110, line.y - 38,
                115, line.y + 15 + Math.sin(angle) * 12,
                75, line.y - 8 + Math.cos(angle) * 12
            );
            ctx.quadraticCurveTo(55, line.y - 25, 20, line.y - 25);
        }
        ctx.stroke();
    });
}
