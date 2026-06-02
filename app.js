/**
 * VOLTIVA - Dashboard Core & Data Science Engine
 * Futuristic Household Energy Management and National Governance Platform
 */

// Application State
const state = {
  activeTab: 'overview',
  simulation: {
    appliance: 'ac',
    power: 1200,
    duration: 180,
    temperature: 24,
    occupancy: 3,
    smartMeter: 'yes'
  },
  anomalyThreshold: 2.0,
  activeProvince: 'Java-Bali',
  households: [],
  historicalDaily: [],
  hourlyProfile: [],
  charts: {},
  recommendations: [
    {
      id: 1,
      tag: 'HEATING & COOLING',
      title: 'Optimize AC Setting by 2°C',
      body: 'Raising your AC temperature setting from 22°C to 24°C reduces cooling load by approximately 12%. Expected daily saving: $0.45.',
      savings: '$13.50/mo',
      impact: 'HIGH IMPACT',
      type: 'primary'
    },
    {
      id: 2,
      tag: 'PEAK DEMAND',
      title: 'Shift Load to Off-Peak Hours',
      body: 'Peak electricity usage detected between 18:00 and 22:00. Shift your washing machine and dishwasher cycles to morning hours.',
      savings: '$8.20/mo',
      impact: 'MEDIUM IMPACT',
      type: 'accent'
    },
    {
      id: 3,
      tag: 'INFRASTRUCTURE',
      title: 'Leverage Smart Meter Optimization',
      body: 'Activate the automated GridSync option on your smart meter to automatically throttle standby energy during national peak surges.',
      savings: '$5.50/mo',
      impact: 'LOW IMPACT',
      type: 'warning'
    },
    {
      id: 4,
      tag: 'APPLIANCE HEALTH',
      title: 'Clean Refrigerator Coils',
      body: 'Your refrigerator baseline consumption is 18% higher than standard ratings. Cleaning dust from the condenser coils improves efficiency.',
      savings: '$4.10/mo',
      impact: 'MEDIUM IMPACT',
      type: 'danger'
    }
  ]
};

// Simulated National Regional Data (Indonesia Map)
const regionalData = {
  'Sumatra': {
    name: 'Sumatera Power Grid',
    peakLoad: '4,250 MW',
    smartMeterRate: '28%',
    wasteRate: '14.2%',
    savingsPotential: '240 GWh',
    colorClass: 'mid-waste',
    desc: 'Sumatera grid is undergoing heavy industrialization. Integrating AI grid synchronization can reduce transmission loss by 8%.'
  },
  'Java-Bali': {
    name: 'Jawa-Madura-Bali (Jamali) Grid',
    peakLoad: '28,400 MW',
    smartMeterRate: '68%',
    wasteRate: '8.5%',
    savingsPotential: '1,200 GWh',
    colorClass: 'low-waste',
    desc: 'High smart meter penetration in metropolitan areas. AI demand response systems could shift up to 1,500 MW of peak loads.'
  },
  'Kalimantan': {
    name: 'Kalimantan Interconnected Grid',
    peakLoad: '1,850 MW',
    smartMeterRate: '18%',
    wasteRate: '18.4%',
    savingsPotential: '150 GWh',
    colorClass: 'high-waste',
    desc: 'High baseline cooling loads due to tropical ambient temperature. Smart metering is crucial to buffer decentralized renewable inputs.'
  },
  'Sulawesi': {
    name: 'Sulawesi Hydropower-Backed Grid',
    peakLoad: '2,100 MW',
    smartMeterRate: '35%',
    wasteRate: '11.8%',
    savingsPotential: '180 GWh',
    colorClass: 'mid-waste',
    desc: 'Abundant hydro-capacity. Smart virtual batteries can optimize timing of reservoir discharges to match evening household peak loads.'
  },
  'Papua-Maluku-NusaTenggara': {
    name: 'East Indonesia Microgrids',
    peakLoad: '950 MW',
    smartMeterRate: '12%',
    wasteRate: '22.6%',
    savingsPotential: '95 GWh',
    colorClass: 'high-waste',
    desc: 'Characterized by off-grid solar-diesel hybrid systems. Advanced Virtual Analytics will maximize microgrid resilience.'
  }
};

// Document Loaded Init
document.addEventListener('DOMContentLoaded', () => {
  initLucide();
  generateMockData();
  setupNavigation();
  setupSimulationForm();
  setupMapInteraction();
  initDashboardViews();
  animateKPIValues();
  
  // Connect simulation lab outputs
  runSimulation();
});

// Load Lucide Icons dynamically
function initLucide() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Generate Data Science Datasets (Simulation)
function generateMockData() {
  // 1. Generate 24-hour Household Hourly Profile
  state.hourlyProfile = [
    { hour: '00:00', kwh: 0.28, temp: 25 },
    { hour: '02:00', kwh: 0.24, temp: 24 },
    { hour: '04:00', kwh: 0.22, temp: 23 },
    { hour: '06:00', kwh: 0.35, temp: 24 },
    { hour: '08:00', kwh: 0.65, temp: 27 },
    { hour: '10:00', kwh: 0.88, temp: 29 },
    { hour: '12:00', kwh: 0.94, temp: 31 },
    { hour: '14:00', kwh: 1.05, temp: 32 },
    { hour: '16:00', kwh: 0.82, temp: 30 },
    { hour: '18:00', kwh: 1.48, temp: 28 }, // PEAK LOAD (Evening family return)
    { hour: '20:00', kwh: 1.62, temp: 27 }, // PEAK LOAD
    { hour: '22:00', kwh: 0.72, temp: 26 }
  ];

  // 2. Generate 45 Days Daily Electricity Data for Z-Score Anomaly Detection
  // Baseline mean = 12.5 kWh, StdDev = 1.8 kWh
  const mean = 12.5;
  const stdDev = 1.8;
  state.historicalDaily = [];
  
  for (let i = 45; i >= 1; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Inject anomalies on day 15 and day 32
    let kwh = mean + (Math.random() * 2 - 1) * stdDev * 1.2;
    let cause = 'Normal usage';
    
    if (i === 15) {
      kwh = mean + stdDev * 2.85; // Strong positive anomaly
      cause = 'Anomalous load: AC left running in Party Mode for 18 hours';
    } else if (i === 32) {
      kwh = mean + stdDev * 3.12; // High positive anomaly
      cause = 'Anomalous load: Microwave/Oven heating element duty-cycle failure';
    } else if (i === 5) {
      kwh = mean + stdDev * 2.21;
      cause = 'Moderate load: Electronics and home server backup active';
    }

    const zScore = (kwh - mean) / stdDev;
    state.historicalDaily.push({
      dayIndex: 45 - i,
      date: dateString,
      kwh: parseFloat(kwh.toFixed(2)),
      zScore: parseFloat(zScore.toFixed(2)),
      cause: cause,
      isAnomaly: zScore > state.anomalyThreshold
    });
  }

  // 3. Generate 100 Households for K-Means Clustering
  // X: Monthly Consumption (kWh, 150 - 650)
  // Y: Peak Load Active Hours (Hours/Day, 2 - 16)
  state.households = [];
  
  // Cluster 1: Efficient Green Users (Low consumption, off-peak active)
  for (let i = 0; i < 40; i++) {
    state.households.push({
      id: `HH-10${i}`,
      consumption: Math.round(180 + Math.random() * 80),
      hours: parseFloat((2 + Math.random() * 4).toFixed(1)),
      cluster: 0, // Efficient
      label: 'Efficient User'
    });
  }
  
  // Cluster 2: Normal Yellow Users (Average consumption, moderate hours)
  for (let i = 0; i < 45; i++) {
    state.households.push({
      id: `HH-20${i}`,
      consumption: Math.round(300 + Math.random() * 120),
      hours: parseFloat((6 + Math.random() * 5).toFixed(1)),
      cluster: 1, // Normal
      label: 'Standard User'
    });
  }
  
  // Cluster 3: High Consumption Red Users (Inefficient, prolonged peak usage)
  for (let i = 0; i < 20; i++) {
    state.households.push({
      id: `HH-30${i}`,
      consumption: Math.round(480 + Math.random() * 150),
      hours: parseFloat((11 + Math.random() * 5).toFixed(1)),
      cluster: 2, // High Consumption
      label: 'Intense Consumer'
    });
  }
}

// Sidebar Navigation SPA Router
function setupNavigation() {
  const menuItems = document.querySelectorAll('.menu-item');
  const titleElem = document.getElementById('page-title');
  const subtitleElem = document.getElementById('page-subtitle');

  const tabTitles = {
    'overview': {
      title: 'VOLTIVA Executive Overview',
      subtitle: 'Real-time analytical pipeline running 2024 Kaggle electricity simulation'
    },
    'monitoring': {
      title: 'Load Profile Monitoring',
      subtitle: '24h smart load optimization and peak load mitigation logs'
    },
    'analytics': {
      title: 'Appliance Performance Auditing',
      subtitle: 'Real-time energy footprint profiling across domestic hardware'
    },
    'recommendations': {
      title: 'AI Optimization Center',
      subtitle: 'Decentralized prescription models driven by consumer behavior vectors'
    },
    'anomaly': {
      title: 'Outlier & Anomaly Detection',
      subtitle: 'Identifying energy waste incidents matching Z-Score rules against daily grids'
    },
    'segmentation': {
      title: 'K-Means Household Clusters',
      subtitle: 'Demographic behavior partitioning for smart national energy governance'
    },
    'simulation': {
      title: 'OLS Linear Regression Lab',
      subtitle: 'Adjust appliance parameter vectors to perform real-time load inference'
    },
    'national': {
      title: 'National Digital Transformation',
      subtitle: 'mitigating national energy waste and expanding smart grids toward Indonesia Emas 2045'
    }
  };

  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      
      const tabId = item.getAttribute('data-tab');
      if (!tabId) return;
      
      // Update UI classes
      menuItems.forEach(mi => mi.classList.remove('active'));
      item.classList.add('active');
      
      // Switch view panel
      const panels = document.querySelectorAll('.view-panel');
      panels.forEach(p => p.classList.remove('active'));
      
      const targetPanel = document.getElementById(tabId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
      
      state.activeTab = tabId;

      // Update Header Titles
      if (titleElem && subtitleElem && tabTitles[tabId]) {
        titleElem.textContent = tabTitles[tabId].title;
        subtitleElem.textContent = tabTitles[tabId].subtitle;
      }
      
      // Re-trigger chart draws when navigating to tabs containing charts
      triggerTabCharts(tabId);
    });
  });
}

// Chart triggers per tab
function triggerTabCharts(tabId) {
  setTimeout(() => {
    if (tabId === 'monitoring') {
      renderMonitoringChart();
    } else if (tabId === 'analytics') {
      renderDeviceAnalyticsChart();
    } else if (tabId === 'anomaly') {
      renderAnomalyChart();
    } else if (tabId === 'segmentation') {
      renderKMeansChart();
    } else if (tabId === 'national') {
      renderNationalCharts();
    }
  }, 100);
}

// Animate Overview KPI values
function animateKPIValues() {
  animateCount('kpi-consumption', 12.42, 2, ' kWh');
  animateCount('kpi-cost', 4.85, 2, '$');
  animateCount('kpi-score', 88, 0, '');
  animateCount('kpi-waste', 8.2, 1, '%');
}

function animateCount(elemId, target, decimals = 2, prefixOrSuffix = '') {
  const elem = document.getElementById(elemId);
  if (!elem) return;
  
  let start = 0;
  const duration = 1200; // ms
  const stepTime = 15;
  const steps = duration / stepTime;
  const increment = target / steps;
  let currentStep = 0;

  const timer = setInterval(() => {
    start += increment;
    currentStep++;
    
    if (currentStep >= steps) {
      clearInterval(timer);
      start = target;
    }
    
    let displayVal = start.toFixed(decimals);
    if (prefixOrSuffix === '$') {
      elem.textContent = '$' + displayVal;
    } else {
      elem.textContent = displayVal + prefixOrSuffix;
    }
  }, stepTime);
}

// Initialize Dashboard Views (Main charts & initial state)
function initDashboardViews() {
  // Render overview small charts or initial data
  renderOverviewSparklines();
  
  // Fill Anomaly Alert Card with active data
  updateAnomalyDashboard();
}

// Render sparkline previews on Overview
function renderOverviewSparklines() {
  const ctx1 = document.getElementById('sparkline-consumption')?.getContext('2d');
  if (ctx1) {
    new Chart(ctx1, {
      type: 'line',
      data: {
        labels: Array.from({length: 10}, (_, i) => i),
        datasets: [{
          data: [10.2, 11.5, 12.1, 11.8, 14.2, 13.5, 12.0, 11.9, 13.1, 12.4],
          borderColor: '#307CFF',
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { display: false }, y: { display: false } }
      }
    });
  }
}

// ==========================================
// 2. ENERGY MONITORING CHART (LINE CHART)
// ==========================================
let peakFlag = true;

function togglePeakDetection() {
  peakFlag = !peakFlag;
  const btn = document.getElementById('toggle-peak-btn');
  if (btn) {
    if (peakFlag) {
      btn.classList.add('active');
      btn.innerText = 'Peak Detection: ON';
    } else {
      btn.classList.remove('active');
      btn.innerText = 'Peak Detection: OFF';
    }
  }
  renderMonitoringChart();
}

function renderMonitoringChart() {
  const ctx = document.getElementById('monitoringChart')?.getContext('2d');
  if (!ctx) return;

  if (state.charts['monitoring']) {
    state.charts['monitoring'].destroy();
  }

  const hours = state.hourlyProfile.map(d => d.hour);
  const usage = state.hourlyProfile.map(d => d.kwh);
  
  // Highlight peak values in red-glowing points if peakFlag active
  const pointColors = usage.map(k => (peakFlag && k > 1.2) ? '#FF3B30' : '#307CFF');
  const pointSizes = usage.map(k => (peakFlag && k > 1.2) ? 8 : 4);
  const pointGlow = usage.map(k => (peakFlag && k > 1.2) ? 10 : 0);

  // Gradient fill under the curve
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, 'rgba(48, 124, 255, 0.35)');
  gradient.addColorStop(1, 'rgba(48, 124, 255, 0.0)');

  state.charts['monitoring'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: hours,
      datasets: [{
        label: 'Electricity Load (kWh)',
        data: usage,
        borderColor: '#307CFF',
        borderWidth: 3,
        backgroundColor: gradient,
        fill: true,
        tension: 0.45,
        pointBackgroundColor: pointColors,
        pointBorderColor: pointColors,
        pointHoverBackgroundColor: pointColors,
        pointHoverBorderWidth: 3,
        pointRadius: pointSizes,
        pointHoverRadius: 9
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F1A30',
          titleFont: { family: 'Poppins', size: 13, weight: 'bold' },
          bodyFont: { family: 'Inter', size: 12 },
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: function(context) {
              let label = `Load: ${context.raw} kWh`;
              if (peakFlag && context.raw > 1.2) {
                label += ' ⚠ PEAK BURST DETECTED';
              }
              return label;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { color: '#64748B', font: { family: 'Inter', size: 11 } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { color: '#64748B', font: { family: 'Inter', size: 11 } },
          min: 0
        }
      }
    }
  });
}

// ==========================================
// 3. DEVICE ANALYTICS CHART (DONUT)
// ==========================================
function renderDeviceAnalyticsChart() {
  const ctx = document.getElementById('deviceDonutChart')?.getContext('2d');
  if (!ctx) return;

  if (state.charts['devices']) {
    state.charts['devices'].destroy();
  }

  const appliances = ['Air Conditioner', 'Refrigerator', 'Microwave', 'Consumer Electronics', 'Other Baselines'];
  const dataShares = [42, 23, 14, 12, 9];
  const colors = ['#00BFA6', '#307CFF', '#FFB020', '#A855F7', '#64748B'];

  state.charts['devices'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: appliances,
      datasets: [{
        data: dataShares,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 10
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '80%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F1A30',
          titleFont: { family: 'Poppins', size: 12, weight: 'bold' },
          bodyFont: { family: 'Inter', size: 12 },
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: function(context) {
              return `Share: ${context.raw}%`;
            }
          }
        }
      }
    }
  });

  // Calculate and populate device rows in UI dynamically
  const container = document.getElementById('device-list-container');
  if (container) {
    const totalDailyKwh = 12.42;
    container.innerHTML = appliances.map((app, idx) => {
      const share = dataShares[idx];
      const kwh = (totalDailyKwh * share / 100).toFixed(2);
      let efficiency = 'Excellent';
      let effClass = 'text-accent';
      if (app === 'Air Conditioner') { efficiency = 'Moderate'; effClass = 'text-warning'; }
      if (app === 'Refrigerator') { efficiency = 'Good'; effClass = 'text-primary-bright'; }
      if (app === 'Microwave') { efficiency = 'High Waste'; effClass = 'text-danger'; }

      return `
        <div class="device-row">
          <div class="device-meta">
            <span class="device-dot" style="background-color: ${colors[idx]}"></span>
            <div>
              <div class="device-name">${app}</div>
              <div class="device-share">${share}% breakdown share</div>
            </div>
          </div>
          <div class="device-metrics">
            <div class="device-kwh">${kwh} kWh</div>
            <div class="device-efficiency ${effClass}">${efficiency}</div>
          </div>
        </div>
      `;
    }).join('');
  }
}

// ==========================================
// 4. AI RECOMMENDATION ENGINE LOGIC
// ==========================================
function generateNewRecommendation() {
  const container = document.getElementById('recommendations-container');
  if (!container) return;

  // Add dynamic loading state
  const btn = document.querySelector('.rec-btn');
  const btnIcon = btn.querySelector('i');
  btn.style.opacity = '0.7';
  btnIcon.classList.add('fa-spin');
  btn.disabled = true;

  setTimeout(() => {
    btn.style.opacity = '1';
    btnIcon.classList.remove('fa-spin');
    btn.disabled = false;

    // Database of optional recommendations
    const pool = [
      {
        tag: 'AIR CONDITIONER',
        title: 'Room Ambient Cooling Sync',
        body: `Smart meter analytics detected external temperature is cooling to 24°C outside. Opening ventilation allows shutting off AC entirely for 2.5 hours, saving 1.8 kWh.`,
        savings: '$6.80/mo',
        impact: 'HIGH IMPACT',
        type: 'accent'
      },
      {
        tag: 'STANDBY LOSS',
        title: 'Throttling Smart TV Standby Load',
        body: 'Your entertainment center draws a continuous 45W standby current. Installing an AI-controlled smart plug can cut standby waste by 90% during sleeping hours.',
        savings: '$3.20/mo',
        impact: 'LOW IMPACT',
        type: 'primary'
      },
      {
        tag: 'SOLAR READY',
        title: 'Optimize Dryer during Solar Peak',
        body: 'Regional grid solar capacity is peaking between 11:00 and 14:00. Scheduling laundry cycles during these hours reduces dependence on high-tariff coal backups.',
        savings: '$11.40/mo',
        impact: 'HIGH IMPACT',
        type: 'warning'
      },
      {
        tag: 'APPLIANCE HEALTH',
        title: 'Defrost Refrigerator Compartment',
        body: 'Ice build-up greater than 5mm in the freezer causes the thermal compressor to run 25% longer. A manual defrost cycle will immediately restore peak COP performance.',
        savings: '$4.90/mo',
        impact: 'MEDIUM IMPACT',
        type: 'danger'
      }
    ];

    // Pick random and push to active state list
    const randomRec = pool[Math.floor(Math.random() * pool.length)];
    state.recommendations.unshift(randomRec);
    if (state.recommendations.length > 6) {
      state.recommendations.pop();
    }

    renderRecommendations();
  }, 900);
}

function renderRecommendations() {
  const container = document.getElementById('recommendations-container');
  if (!container) return;

  container.innerHTML = state.recommendations.map(r => {
    return `
      <div class="glass-card rec-card ${r.type}-line" style="animation: fadeIn 0.4s ease-out">
        <div class="rec-card-top">
          <span class="rec-tag ${r.type}">${r.tag}</span>
          <span class="rec-potential-savings">
            <i class="fa-solid fa-arrow-trend-down"></i> ${r.savings} savings
          </span>
        </div>
        <h4 class="rec-title">${r.title}</h4>
        <p class="rec-body">${r.body}</p>
        <div class="rec-action">
          <span class="rec-impact-badge">${r.impact}</span>
          <button class="rec-action-btn" onclick="applyRecommendation(${r.id || 99})">Auto Apply</button>
        </div>
      </div>
    `;
  }).join('');
}

function applyRecommendation(id) {
  alert('Recommendation setting dispatched to smart energy gateway. Setting active!');
}

// ==========================================
// 5. ANOMALY DETECTION (Z-SCORE)
// ==========================================
function updateAnomalyDashboard() {
  // Find highest anomaly in state.historicalDaily
  const anomalies = state.historicalDaily.filter(d => d.isAnomaly);
  const activeAnomaly = anomalies[anomalies.length - 1]; // Latest anomaly

  const container = document.getElementById('active-anomaly-card-wrapper');
  if (container && activeAnomaly) {
    container.innerHTML = `
      <div class="glass-card anomaly-alert-card">
        <div class="anomaly-alert-header">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <span>CRITICAL ENERGY ANOMALY ACTIVE</span>
        </div>
        <div class="anomaly-details-list">
          <div class="anomaly-detail-item">
            <span class="anomaly-detail-label">Observation ID</span>
            <span class="anomaly-detail-val">HH-2024-SYS-${activeAnomaly.dayIndex}</span>
          </div>
          <div class="anomaly-detail-item">
            <span class="anomaly-detail-label">Z-Score Value</span>
            <span class="anomaly-detail-val danger-text">+${activeAnomaly.zScore} σ</span>
          </div>
          <div class="anomaly-detail-item">
            <span class="anomaly-detail-label">Recorded Draw</span>
            <span class="anomaly-detail-val">${activeAnomaly.kwh} kWh (Mean: 12.5)</span>
          </div>
          <div class="anomaly-detail-item">
            <span class="anomaly-detail-label">Alert Date</span>
            <span class="anomaly-detail-val">${activeAnomaly.date}, 2024</span>
          </div>
        </div>
        <div style="background: rgba(0,0,0,0.1); padding: 1rem; border-radius: 10px; border-left: 3px solid var(--danger);">
          <h5 style="margin-bottom: 0.25rem; font-family: var(--font-title); font-size: 0.85rem;">DIAGNOSIS CAUSE:</h5>
          <p style="font-size: 0.8rem; color: var(--text-dim); line-height: 1.4; margin-bottom: 0.75rem;">
            ${activeAnomaly.cause}
          </p>
          <h5 style="margin-bottom: 0.25rem; font-family: var(--font-title); font-size: 0.85rem;">RECOMMENDED ACTION:</h5>
          <p style="font-size: 0.8rem; color: var(--text-dim); line-height: 1.4;">
            Initiate remote load reduction immediately. Throttling target appliances to prevent utility fuse overload.
          </p>
        </div>
      </div>
    `;
  }

  // Populate Anomaly Incident Log Table in UI
  const logContainer = document.getElementById('anomaly-log-container');
  if (logContainer) {
    logContainer.innerHTML = state.historicalDaily
      .slice(-15) // last 15 days
      .reverse()
      .map(d => {
        const rowClass = d.isAnomaly ? 'flagged' : '';
        const zClass = d.isAnomaly ? 'danger-text' : 'safe-text';
        const zSign = d.zScore > 0 ? '+' : '';
        
        return `
          <div class="anomaly-history-item ${rowClass}">
            <div>
              <div class="anomaly-hist-id">${d.date}</div>
              <div style="font-size: 0.7rem; color: var(--text-muted);">${d.cause}</div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 0.85rem; font-weight: 600;">${d.kwh} kWh</div>
              <div class="anomaly-hist-z ${zClass}">${zSign}${d.zScore} σ</div>
            </div>
          </div>
        `;
      }).join('');
  }
}

function renderAnomalyChart() {
  const ctx = document.getElementById('anomalyChart')?.getContext('2d');
  if (!ctx) return;

  if (state.charts['anomaly']) {
    state.charts['anomaly'].destroy();
  }

  const labels = state.historicalDaily.map(d => d.date);
  const dataset = state.historicalDaily.map(d => d.kwh);
  const colors = state.historicalDaily.map(d => d.isAnomaly ? '#FF3B30' : '#00BFA6');
  const radius = state.historicalDaily.map(d => d.isAnomaly ? 6 : 3);

  state.charts['anomaly'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Daily Energy (kWh)',
        data: dataset,
        backgroundColor: colors,
        borderRadius: 4,
        borderColor: 'rgba(255,255,255,0.02)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F1A30',
          titleFont: { family: 'Poppins', size: 12, weight: 'bold' },
          bodyFont: { family: 'Inter', size: 12 },
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          callbacks: {
            label: function(context) {
              const item = state.historicalDaily[context.dataIndex];
              let str = `Draw: ${item.kwh} kWh (Z-Score: ${item.zScore > 0 ? '+' : ''}${item.zScore}σ)`;
              if (item.isAnomaly) str += ` ⚠ ANOMALY`;
              return str;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748B', maxTicksLimit: 12 }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { color: '#64748B' }
        }
      }
    }
  });
}

// ==========================================
// 6. HOUSEHOLD SEGMENTATION (K-MEANS)
// ==========================================
function renderKMeansChart() {
  const ctx = document.getElementById('kmeansChart')?.getContext('2d');
  if (!ctx) return;

  if (state.charts['kmeans']) {
    state.charts['kmeans'].destroy();
  }

  // Segment households into groups to map
  const cluster0 = state.households.filter(h => h.cluster === 0).map(h => ({ x: h.consumption, y: h.hours }));
  const cluster1 = state.households.filter(h => h.cluster === 1).map(h => ({ x: h.consumption, y: h.hours }));
  const cluster2 = state.households.filter(h => h.cluster === 2).map(h => ({ x: h.consumption, y: h.hours }));

  state.charts['kmeans'] = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Efficient Group',
          data: cluster0,
          backgroundColor: '#34C759',
          pointRadius: 6,
          pointHoverRadius: 9
        },
        {
          label: 'Standard Group',
          data: cluster1,
          backgroundColor: '#FFB020',
          pointRadius: 6,
          pointHoverRadius: 9
        },
        {
          label: 'Intense Consumer',
          data: cluster2,
          backgroundColor: '#FF3B30',
          pointRadius: 6,
          pointHoverRadius: 9
        },
        // Centroids
        {
          label: 'Centroids',
          data: [
            { x: 220, y: 3.8 },
            { x: 360, y: 8.2 },
            { x: 550, y: 13.5 }
          ],
          backgroundColor: '#00BFA6',
          borderColor: '#fff',
          borderWidth: 2,
          pointStyle: 'triangle',
          pointRadius: 12,
          pointHoverRadius: 14
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#F1F5F9', font: { family: 'Inter', weight: 600 } }
        },
        tooltip: {
          backgroundColor: '#0F1A30',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          callbacks: {
            label: function(context) {
              if (context.datasetIndex === 3) {
                return `Cluster Centroid: [Cons: ${context.raw.x} kWh, Peak: ${context.raw.y}h]`;
              }
              return `${context.dataset.label} (Monthly: ${context.raw.x} kWh, Peak Hours: ${context.raw.y}h)`;
            }
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: 'Monthly Consumption (kWh)', color: '#94A3B8' },
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { color: '#64748B' }
        },
        y: {
          title: { display: true, text: 'Peak Active Hours/Day', color: '#94A3B8' },
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { color: '#64748B' }
        }
      }
    }
  });
}

// ==========================================
// 7. SIMULATION LAB ENGINE (INTERACTIVE LINEAR REGRESSION)
// ==========================================
function setupSimulationForm() {
  const inputs = ['appliance-select', 'power-slider', 'duration-slider', 'temp-slider', 'occupancy-slider', 'smartmeter-yes', 'smartmeter-no'];
  
  inputs.forEach(id => {
    const elem = document.getElementById(id);
    if (!elem) return;
    
    // Add real-time event listeners
    const eventType = elem.type === 'radio' ? 'change' : (elem.tagName === 'SELECT' ? 'change' : 'input');
    elem.addEventListener(eventType, () => {
      // Update label slider values dynamically
      updateSliderLabels();
      runSimulation();
    });
  });
}

function updateSliderLabels() {
  const sliders = [
    { sliderId: 'power-slider', labelId: 'power-val', suffix: ' W' },
    { sliderId: 'duration-slider', labelId: 'duration-val', suffix: ' mins' },
    { sliderId: 'temp-slider', labelId: 'temp-val', suffix: ' °C' },
    { sliderId: 'occupancy-slider', labelId: 'occupancy-val', suffix: ' people' }
  ];

  sliders.forEach(s => {
    const slider = document.getElementById(s.sliderId);
    const label = document.getElementById(s.labelId);
    if (slider && label) {
      label.textContent = slider.value + s.suffix;
    }
  });
}

function runSimulation() {
  const appliance = document.getElementById('appliance-select')?.value;
  const power = parseFloat(document.getElementById('power-slider')?.value || 1000);
  const duration = parseFloat(document.getElementById('duration-slider')?.value || 60);
  const temperature = parseFloat(document.getElementById('temp-slider')?.value || 25);
  const occupancy = parseInt(document.getElementById('occupancy-slider')?.value || 2);
  const smartMeter = document.querySelector('input[name="smartmeter"]:checked')?.value || 'yes';

  // Math emulation using Linear Regression Coefficients
  // Y = Intercept + ApplianceBaseline + Beta1 * (Watts * Hrs) + Beta2 * RoomTemp + Beta3 * Occupants + Beta4 * SmartMeter
  const intercept = 0.15;
  const wattsToKwh = (power / 1000) * (duration / 60);
  const betaApplianceDraw = 0.96 * wattsToKwh;
  
  // High temp increases AC cooling load drastically
  let tempCoefficient = 0;
  if (appliance === 'ac') {
    tempCoefficient = Math.max(0, (temperature - 20) * 0.024);
  } else {
    tempCoefficient = Math.max(0, (temperature - 20) * 0.003); // baseline fridge heat
  }
  
  const betaOccupancy = occupancy * 0.045; // baseline human loads
  const betaSmartMeter = (smartMeter === 'yes') ? -0.12 : 0; // Smart duty cycles shave 12% off waste

  // Calculate final predicted kWh draw
  let predictedKwh = intercept + betaApplianceDraw + tempCoefficient + betaOccupancy + betaSmartMeter;
  predictedKwh = Math.max(0.05, predictedKwh); // Floor threshold

  // Calculate cost (tariff rate baseline = $0.165/kWh)
  const tariffRate = 0.165;
  const estimatedCost = predictedKwh * tariffRate;

  // Calculate Efficiency Score (0-100)
  // Higher power + prolonged hours lowers score; smart meter improves score
  let baseScore = 95;
  const powerPenalty = (power / 3000) * 20;
  const durationPenalty = (duration / 480) * 25;
  const tempPenalty = appliance === 'ac' ? (temperature < 22 ? 15 : 0) : 0;
  const smartBonus = smartMeter === 'yes' ? 8 : -5;
  
  let efficiencyScore = baseScore - powerPenalty - durationPenalty - tempPenalty + smartBonus;
  efficiencyScore = Math.max(10, Math.min(100, Math.round(efficiencyScore)));

  // Output recommendation text based on constraints
  let aiRecommendation = '';
  if (appliance === 'ac') {
    if (temperature < 23) {
      aiRecommendation = `⚠ AC set point is extremely low (${temperature}°C). Increasing thermostat to 25°C will improve efficiency score to ${Math.min(100, efficiencyScore + 12)} and save $0.48/day immediately.`;
    } else if (duration > 240) {
      aiRecommendation = 'AC usage duration exceeds optimal duty cycles. Activate scheduling or pre-cooling techniques to limit prolonged grid load.';
    } else {
      aiRecommendation = 'AC operations are balanced. System is running under efficient thermal envelope.';
    }
  } else if (appliance === 'microwave') {
    if (power > 1200) {
      aiRecommendation = 'High power microwave drawing peak load. Consider lowering power settings or pre-heating meals via standard solar-sync ovens.';
    } else {
      aiRecommendation = 'Microwave operational spikes are short. Standby current is minimized.';
    }
  } else {
    aiRecommendation = 'Operational parameter falls within green energy profile. Standby optimization is active.';
  }

  // Update UI Elements with animated transitions
  document.getElementById('sim-predicted-kwh').textContent = predictedKwh.toFixed(3) + ' kWh';
  document.getElementById('sim-estimated-cost').textContent = '$' + estimatedCost.toFixed(2);
  document.getElementById('sim-rec-text').textContent = aiRecommendation;

  // Draw or update gauge arc
  drawSimulationGauge(efficiencyScore);
}

function drawSimulationGauge(score) {
  const canvas = document.getElementById('simGaugeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Set sizing
  canvas.width = 140;
  canvas.height = 140;
  const x = canvas.width / 2;
  const y = canvas.height / 2;
  const radius = 55;
  const startAngle = 0.8 * Math.PI;
  const endAngle = 2.2 * Math.PI;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background Ring
  ctx.beginPath();
  ctx.arc(x, y, radius, startAngle, endAngle);
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Foreground Arc representing Score
  const scorePercent = score / 100;
  const scoreEndAngle = startAngle + (endAngle - startAngle) * scorePercent;
  
  ctx.beginPath();
  ctx.arc(x, y, radius, startAngle, scoreEndAngle);
  ctx.lineWidth = 10;
  
  // Color code based on score
  let strokeColor = '#00BFA6'; // Teal
  if (score < 50) strokeColor = '#FF3B30'; // Red
  else if (score < 75) strokeColor = '#FFB020'; // Gold

  ctx.strokeStyle = strokeColor;
  ctx.lineCap = 'round';
  ctx.shadowBlur = 8;
  ctx.shadowColor = strokeColor;
  ctx.stroke();
  ctx.shadowBlur = 0; // reset shadow

  // Update Text Score label
  const txtLbl = document.getElementById('sim-gauge-score-txt');
  if (txtLbl) {
    txtLbl.textContent = score;
    txtLbl.className = 'sim-gauge-score';
    if (score < 50) txtLbl.style.color = '#FF3B30';
    else if (score < 75) txtLbl.style.color = '#FFB020';
    else txtLbl.style.color = '#00BFA6';
  }
}

// ==========================================
// 8. NATIONAL ENERGY INSIGHT & SVG MAP OF INDONESIA
// ==========================================
function setupMapInteraction() {
  const provinces = document.querySelectorAll('.svg-province');
  const tooltip = document.getElementById('indonesia-map-tooltip');
  
  provinces.forEach(prov => {
    prov.addEventListener('mouseenter', (e) => {
      const regionKey = prov.getAttribute('data-region');
      const data = regionalData[regionKey];
      if (!data) return;

      // Update active state in Javascript
      state.activeProvince = regionKey;

      // Populate tooltip contents
      if (tooltip) {
        tooltip.innerHTML = `
          <h4>${data.name}</h4>
          <p>Peak Load: <span class="map-tooltip-val">${data.peakLoad}</span></p>
          <p>Smart Meter Penetration: <span class="map-tooltip-val">${data.smartMeterRate}</span></p>
          <p>Transmission Waste Rate: <span class="map-tooltip-val waste">${data.wasteRate}</span></p>
          <p>AI Savings Potential: <span class="map-tooltip-val">${data.savingsPotential}</span></p>
        `;
        tooltip.style.opacity = '1';
      }
    });

    prov.addEventListener('mousemove', (e) => {
      if (!tooltip) return;
      
      // Position tooltip relative to the map container
      const container = document.querySelector('.map-container');
      const rect = container.getBoundingClientRect();
      
      // Calculate coordinates relative to map container
      const x = e.clientX - rect.left + 15;
      const y = e.clientY - rect.top + 15;
      
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    });

    prov.addEventListener('mouseleave', () => {
      if (tooltip) {
        tooltip.style.opacity = '0';
      }
    });

    prov.addEventListener('click', () => {
      const regionKey = prov.getAttribute('data-region');
      updateNationalDetailsCard(regionKey);
    });
  });

  // Load initial active province
  updateNationalDetailsCard('Java-Bali');
}

function updateNationalDetailsCard(regionKey) {
  const data = regionalData[regionKey];
  if (!data) return;

  const title = document.getElementById('national-prov-title');
  const desc = document.getElementById('national-prov-desc');
  const miniStats = document.getElementById('national-prov-ministats');

  if (title) title.textContent = data.name;
  if (desc) desc.textContent = data.desc;
  
  if (miniStats) {
    miniStats.innerHTML = `
      <div class="national-mini-row">
        <span class="national-mini-label">Grid Peak Demand</span>
        <span class="national-mini-value" style="color:#FFF;">${data.peakLoad}</span>
      </div>
      <div class="national-mini-row">
        <span class="national-mini-label">Smart Meter Rate</span>
        <span class="national-mini-value" style="color:var(--accent);">${data.smartMeterRate}</span>
      </div>
      <div class="national-mini-row">
        <span class="national-mini-label">Average Thermal Waste</span>
        <span class="national-mini-value" style="color:var(--danger);">${data.wasteRate}</span>
      </div>
      <div class="national-mini-row">
        <span class="national-mini-label">Total Saving Potential</span>
        <span class="national-mini-value" style="color:var(--warning);">${data.savingsPotential}</span>
      </div>
    `;
  }
}

function renderNationalCharts() {
  const ctx = document.getElementById('nationalWasteChart')?.getContext('2d');
  if (!ctx) return;

  if (state.charts['national-waste']) {
    state.charts['national-waste'].destroy();
  }

  // Draw horizontal bar of energy waste per region
  const labels = Object.keys(regionalData);
  const wasteRates = Object.values(regionalData).map(d => parseFloat(d.wasteRate));
  const colors = Object.values(regionalData).map(d => d.colorClass === 'high-waste' ? '#FF3B30' : (d.colorClass === 'mid-waste' ? '#FFB020' : '#34C759'));

  state.charts['national-waste'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Grid Thermal Waste Rate (%)',
        data: wasteRates,
        backgroundColor: colors,
        borderRadius: 4,
        barThickness: 16
      }]
    },
    options: {
      indexAxis: 'y', // horizontal bar
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F1A30',
          titleFont: { family: 'Poppins', size: 12, weight: 'bold' },
          bodyFont: { family: 'Inter', size: 12 },
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { color: '#64748B' },
          max: 25
        },
        y: {
          grid: { display: false },
          ticks: { color: '#F1F5F9', font: { family: 'Inter', weight: 600 } }
        }
      }
    }
  });
}
