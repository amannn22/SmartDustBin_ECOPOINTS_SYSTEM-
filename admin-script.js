document.addEventListener('DOMContentLoaded', () => {
    
    // Setup Chart Defaults for dark theme
    Chart.defaults.color = '#aaaaaa';
    Chart.defaults.font.family = "'Outfit', sans-serif";

    // 1. System Health Overview Chart (Home)
    const renderHealthChart = () => {
        const ctx = document.getElementById('hq-health-chart');
        if(!ctx) return;
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Recycling Volume (kg)',
                    data: [120, 190, 150, 220, 300, 350, 540], // Increased last point for demo
                    borderColor: '#69f0ae',
                    backgroundColor: 'rgba(105, 240, 174, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { grid: { display: false } }
                }
            }
        });
    };

    // 2. City Analytics Charts (Analytics View)
    let analyticsChartsRendered = false;
    const renderAnalyticsCharts = () => {
        if(analyticsChartsRendered) return;
        
        const pieCtx = document.getElementById('category-pie-chart');
        const lineCtx = document.getElementById('growth-line-chart');
        if(!pieCtx || !lineCtx) return;

        new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: ['Plastic', 'Paper', 'Glass', 'Metal', 'Organic'],
                datasets: [{
                    data: [45, 25, 15, 10, 5],
                    backgroundColor: ['#2196f3', '#4caf50', '#ffeb3b', '#ff9800', '#795548'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: { legend: { position: 'right' } }
            }
        });

        new Chart(lineCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Active Users',
                    data: [1200, 1900, 2400, 3100, 3800, 4521],
                    backgroundColor: '#2196f3',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' } } }
            }
        });

        analyticsChartsRendered = true;
    };

    let advancedChartsRendered = false;
    const renderAdvancedCharts = () => {
        if(advancedChartsRendered) return;
        
        const carbonCtx = document.getElementById('carbon-offset-chart');
        const radarCtx = document.getElementById('bin-fullness-radar');
        const ngoCtx = document.getElementById('ngo-impact-chart');
        const marketCtx = document.getElementById('market-economy-chart');
        
        if(carbonCtx) {
            new Chart(carbonCtx, {
                type: 'line',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [{
                        label: 'CO2 Saved (Tons)',
                        data: [12, 19, 25, 30],
                        borderColor: '#4caf50',
                        backgroundColor: 'rgba(76, 175, 80, 0.2)',
                        borderWidth: 3,
                        tension: 0.5,
                        fill: true,
                        pointBackgroundColor: '#4caf50',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#4caf50'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { grid: { color: 'rgba(255,255,255,0.05)' } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
        
        if(radarCtx) {
            new Chart(radarCtx, {
                type: 'radar',
                data: {
                    labels: ['Downtown', 'Katpadi Junction', 'East End', 'Westside', 'South Hub'],
                    datasets: [{
                        label: 'Avg Fill Rate (%)',
                        data: [85, 98, 45, 90, 55],
                        backgroundColor: 'rgba(33, 150, 243, 0.2)',
                        borderColor: '#2196f3',
                        pointBackgroundColor: '#2196f3',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#2196f3'
                    }, {
                        label: 'Collection Frequency',
                        data: [70, 95, 40, 80, 45],
                        backgroundColor: 'rgba(255, 152, 0, 0.2)',
                        borderColor: '#ff9800',
                        pointBackgroundColor: '#ff9800',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#ff9800'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        r: {
                            angleLines: { color: 'rgba(255,255,255,0.1)' },
                            grid: { color: 'rgba(255,255,255,0.1)' },
                            pointLabels: { color: '#aaaaaa', font: { family: "'Outfit', sans-serif", size: 12 } },
                            ticks: { display: false }
                        }
                    },
                    plugins: { legend: { position: 'bottom', labels: { color: '#aaaaaa' } } }
                }
            });
        }
        
        if(ngoCtx) {
            new Chart(ngoCtx, {
                type: 'bar',
                data: {
                    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                    datasets: [{
                        label: 'Plastics Recycled (Tons)',
                        data: [120, 150, 180, 220],
                        backgroundColor: '#2196f3',
                        borderRadius: 4
                    }, {
                        label: 'Paper Recovered (Tons)',
                        data: [90, 110, 130, 160],
                        backgroundColor: '#4caf50',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top', labels: { color: '#aaaaaa' } } },
                    scales: {
                        y: { stacked: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                        x: { stacked: true, grid: { display: false } }
                    }
                }
            });
        }
        
        if(marketCtx) {
            new Chart(marketCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Points Earned',
                        data: [50000, 62000, 75000, 90000, 110000, 125000],
                        borderColor: '#69f0ae',
                        backgroundColor: 'rgba(105, 240, 174, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Points Redeemed',
                        data: [30000, 45000, 50000, 85000, 95000, 115000],
                        borderColor: '#ff9800',
                        backgroundColor: 'rgba(255, 152, 0, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top', labels: { color: '#aaaaaa' } } },
                    scales: {
                        y: { grid: { color: 'rgba(255,255,255,0.05)' } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }

        advancedChartsRendered = true;
    };

    // 3. Admin Maps
    const DEMO_BIN = {
        id: 'BIN-001',
        location: 'Katpadi Railway Station',
        fillLevel: 'Full',
        status: 'Active',
        lastUpdated: '2 mins ago',
        lat: 12.9607,
        lng: 79.1319
    };

    const renderIotMap = () => {
        const mapIframe = document.getElementById('admin-iot-map');
        if(mapIframe) {
            // Update to Katpadi Railway Station region
            mapIframe.src = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.1062013890!2d79.131!3d12.960!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bad388d8b8a8aab%3A0x1a2b3c4d5e6f7g8h!2sKatpadi%20Junction!5e0!3m2!1sen!2sin!4v1711370000000!5m2!1sen!2sin`;
        }
    };

    const renderRouteMap = () => {
        const routeIframe = document.getElementById('admin-route-map');
        if(routeIframe) {
            // Update to Katpadi/Vellore routing region
            routeIframe.src = `https://www.google.com/maps/embed?pb=!1m28!1m12!1m3!1d3888.106!2d79.131!3d12.960!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m13!3e0!4m5!1s0x3bad388d8b8a8aab%3A0x1a2b3c4d5e6f7g8h!2sKatpadi%20Junction!3m2!1d12.960!2d79.131!4m5!1s0x3bad393717006841%3A0x8633b4317f03d64c!2sVIT%20University!3m2!1d12.969!2d79.155!5e0!3m2!1sen!2sin!4v1711370000005!5m2!1sen!2sin`;
        }
    };

    // 4. Inject Demo Bin into IoT List
    const injectDemoBin = () => {
        const binList = document.getElementById('iot-bin-list');
        if(binList) {
            const demoItem = `
                <div class="bin-item border-left-red fade-in" style="background: rgba(255, 0, 0, 0.05);">
                    <div class="bin-details">
                        <h4 class="text-white">${DEMO_BIN.id} → ${DEMO_BIN.location}</h4>
                        <p class="text-red font-weight-bold">Status: ${DEMO_BIN.fillLevel} (98%) - ${DEMO_BIN.status}</p>
                        <small class="text-muted"><i class="fas fa-clock mr-1"></i> ${DEMO_BIN.lastUpdated}</small>
                    </div>
                    <span class="badge red animate-pulse">Critical</span>
                </div>
            `;
            binList.insertAdjacentHTML('afterbegin', demoItem);
        }

        // Also add to Recent Activity Logs in HQ Dashboard
        const activityLogs = document.querySelector('.bin-list');
        if(activityLogs && !activityLogs.id) { // Targeting the first bin-list which is activity logs
            const logItem = `
                <div class="bin-item fade-in">
                    <div class="bin-icon red" style="width: 30px; height: 30px; font-size: 0.9rem;"><i class="fas fa-exclamation-triangle"></i></div>
                    <div class="bin-details">
                        <h4 class="text-white">Alert: ${DEMO_BIN.id} is FULL</h4>
                        <p>${DEMO_BIN.location} requires immediate collection.</p>
                        <small class="text-muted">${DEMO_BIN.lastUpdated}</small>
                    </div>
                </div>
            `;
            activityLogs.insertAdjacentHTML('afterbegin', logItem);
        }
    };

    // Initial render
    renderHealthChart();
    injectDemoBin();

    // Hook into switchView to render charts/maps when container becomes visible
    const originalSwitchView = window.switchView;
    if(typeof originalSwitchView === 'function') {
        window.switchView = function(viewId) {
            originalSwitchView(viewId);
            
            if(viewId === 'analytics') {
                renderAnalyticsCharts();
                renderAdvancedCharts();
            } else if (viewId === 'ngo-reports') {
                renderAdvancedCharts();
            } else if (viewId === 'market-control') {
                renderAdvancedCharts();
            } else if (viewId === 'iot-monitoring') {
                renderIotMap();
                // Ensure demo bin is still there if list re-renders (though it's currently static)
            } else if (viewId === 'route-optimizer') {
                renderRouteMap();
            }
        };
    }

    // 5. Logout Functionality
    const logoutBtn = document.getElementById('logout-btn');
    if(logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if(confirm('Are you sure you want to logout from Admin HQ?')) {
                localStorage.removeItem('adminRole');
                window.location.href = 'index.html';
            }
        });
    }
});
