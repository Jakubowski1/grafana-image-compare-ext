(function() {
  'use strict';
  
  if (!window.location.href.startsWith('https://grafana.plandek.com/')) return;

  // Inject CSS styles
  const style = document.createElement('style');
  style.textContent = `
    .version-drift-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.8);
      z-index: 9999;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .version-drift-modal {
      background-color: #1f1f1f;
      color: #fff;
      padding: 20px;
      border-radius: 8px;
      max-height: 90%;
      overflow-y: auto;
      width: 95%;
      max-width: 1200px;
      font-family: monospace;
      font-size: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    }
    .version-drift-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      border-bottom: 1px solid #444;
      padding-bottom: 10px;
    }
    .version-drift-header h2 {
      margin: 0;
      color: #fff;
      font-size: 18px;
    }
    .version-drift-close {
      background: none;
      border: 1px solid #666;
      color: #fff;
      padding: 5px 10px;
      cursor: pointer;
      border-radius: 4px;
      transition: background-color 0.2s;
    }
    .version-drift-close:hover {
      background-color: #444;
    }
    .version-drift-summary {
      margin-bottom: 16px;
      padding: 10px;
      background: #2a2a2a;
      border-radius: 4px;
      border-left: 4px solid #ff6b35;
    }
    .version-drift-help-accordion {
      margin-bottom: 16px;
      border: 1px solid #444;
      border-radius: 4px;
      background: #2a2a2a;
    }
    .version-drift-help-toggle {
      width: 100%;
      background: none;
      border: none;
      color: #4caf50;
      padding: 12px;
      text-align: left;
      cursor: pointer;
      font-size: 13px;
      font-family: monospace;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: background-color 0.2s;
    }
    .version-drift-help-toggle:hover {
      background-color: #333;
    }
    .version-drift-help-toggle .arrow {
      transition: transform 0.2s;
    }
    .version-drift-help-toggle.expanded .arrow {
      transform: rotate(90deg);
    }
    .version-drift-help-content {
      display: none;
      padding: 0 12px 12px 12px;
      border-top: 1px solid #444;
      background: #242424;
    }
    .version-drift-help-content.expanded {
      display: block;
    }
    .version-drift-help-content p {
      margin: 8px 0;
      color: #ccc;
      font-size: 11px;
      line-height: 1.4;
    }
    .version-drift-controls {
      margin-bottom: 16px;
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
      padding: 12px;
      background: #2a2a2a;
      border-radius: 4px;
      border-left: 4px solid #ff6b35;
    }
    .version-drift-search {
      flex: 1;
      min-width: 200px;
      padding: 8px 12px;
      background: #1f1f1f;
      border: 1px solid #444;
      color: #fff;
      border-radius: 4px;
      font-family: monospace;
      font-size: 12px;
    }
    .version-drift-search:focus {
      outline: none;
      border-color: #ff6b35;
    }
    .version-drift-search::placeholder {
      color: #888;
    }
    .version-drift-filters {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .version-drift-filter {
      padding: 6px 12px;
      background: #3a3a3a;
      color: #ccc;
      border: 1px solid #555;
      border-radius: 4px;
      cursor: pointer;
      font-family: monospace;
      font-size: 11px;
      transition: all 0.2s;
      user-select: none;
    }
    .version-drift-filter:hover {
      background: #444;
    }
    .version-drift-filter.active {
      background: #ff6b35;
      color: white;
      border-color: #ff6b35;
    }
    .version-drift-filter.severity-critical.active {
      background: #f44336;
      border-color: #f44336;
    }
    .version-drift-filter.severity-major.active {
      background: #ff9800;
      border-color: #ff9800;
    }
    .version-drift-filter.severity-minor.active {
      background: #ffeb3b;
      color: black;
      border-color: #ffeb3b;
    }
    .version-drift-filter.severity-aligned.active {
      background: #4caf50;
      border-color: #4caf50;
    }
    .version-drift-table-container {
      overflow-x: auto;
    }
    .version-drift-table {
      border-collapse: collapse;
      width: 100%;
      border: 1px solid #666;
      background: #2a2a2a;
    }
    .version-drift-table th {
      background: #3a3a3a;
      border: 1px solid #666;
      padding: 8px;
      text-align: left;
      font-weight: bold;
      color: #fff;
    }
    .version-drift-table td {
      border: 1px solid #666;
      padding: 8px;
    }
    .version-drift-table .container-name {
      font-weight: bold;
    }
    .version-drift-table .version-info {
      font-size: 11px;
    }
    .version-drift-table .version-info small {
      color: #aaa;
      display: block;
      margin-top: 2px;
    }
    .severity-0 { background-color: #1a4a1a !important; }
    .severity-1 { background-color: #4a4a1a !important; }
    .severity-2 { background-color: #4a2a1a !important; }
    .severity-3 { background-color: #4a1a1a !important; }
    .severity-critical { color: #f44336; }
    .severity-major { color: #ff9800; }
    .severity-minor { color: #ffeb3b; }
    .severity-aligned { color: #4caf50; }
    .version-drift-buttons {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: row;
      gap: 8px;
      background: rgba(0, 0, 0, 0.8);
      padding: 10px;
      border-radius: 8px;
      backdrop-filter: blur(5px);
    }
    .version-drift-button {
      padding: 8px 12px;
      background-color: #ff6b35;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      font-family: monospace;
      transition: background-color 0.2s;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    }
    .version-drift-button:hover {
      background-color: #e55a2b;
    }
    .version-drift-button:active {
      transform: translateY(1px);
    }
    .version-drift-table tr.hidden {
      display: none;
    }
  `;
  document.head.appendChild(style);
  
  const CONFIG = {
    DASHBOARD_UID: "bduaxucx8dptsa",
    GRAFANA_HOST: "https://grafana.plandek.com",
    REQUEST_TIMEOUT: 30000
  };

  let environmentData = {};

  const api = {
    async fetchDashboard(uid) {
      const response = await fetch(`${CONFIG.GRAFANA_HOST}/api/dashboards/uid/${uid}`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error(`Failed to fetch dashboard: ${response.status}`);
      return response.json();
    },

    async queryPanel(panel) {
      const body = {
        queries: [{
          refId: "A",
          datasource: { uid: panel.datasource.uid },
          expr: panel.targets[0].expr,
          intervalMs: 60000,
          maxDataPoints: 1000,
          format: "table",
          instant: true
        }],
        from: `${Date.now() - 6 * 3600 * 1000}`,
        to: `${Date.now()}`
      };

      const response = await fetch(`${CONFIG.GRAFANA_HOST}/api/ds/query`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!response.ok) throw new Error(`Query failed: ${response.status}`);
      return response.json();
    }
  };

  const parser = {
    normalizeData(data, env, allData) {
      const frames = data?.results?.A?.frames;
      if (!Array.isArray(frames)) return;

      frames.forEach(frame => {
        const valueField = frame.schema?.fields?.find(f => f.name === "Value" && f.labels);
        if (!valueField) return;

        const { container, image_spec } = valueField.labels;
        if (!container || !image_spec) return;

        if (!allData[container]) allData[container] = {};
        allData[container][env] = image_spec;
      });
    },

    parseVersion(imageSpec) {
      if (!imageSpec) return null;

      const timestampMatch = imageSpec.match(/:([\w-]+)-(\d+)-(\d{12})/);
      if (timestampMatch) {
        const [, branch, buildNumber, timestamp] = timestampMatch;
        const year = parseInt(timestamp.substr(0, 4));
        const month = parseInt(timestamp.substr(4, 2)) - 1;
        const day = parseInt(timestamp.substr(6, 2));
        const hour = parseInt(timestamp.substr(8, 2));
        const minute = parseInt(timestamp.substr(10, 2));
        
        return {
          branch,
          buildNumber: parseInt(buildNumber),
          timestamp,
          date: new Date(year, month, day, hour, minute)
        };
      }

      const buildMatch = imageSpec.match(/:([\w-]+)-(\d+)$/);
      if (buildMatch) {
        const [, branch, buildNumber] = buildMatch;
        return {
          branch,
          buildNumber: parseInt(buildNumber),
          timestamp: null,
          date: null
        };
      }

      return null;
    },

    computeDrift(allData, sourceEnv, targetEnv) {
      const results = {};

      Object.keys(allData).forEach(container => {
        const envs = allData[container];
        const source = this.parseVersion(envs[sourceEnv]);
        const target = this.parseVersion(envs[targetEnv]);
        
        let status = "unknown";
        let severity = 0;

        if (!source && !target) {
          status = "no version info";
        } else if (!source) {
          status = `missing in ${sourceEnv}`;
          severity = 3;
        } else if (!target) {
          status = `missing in ${targetEnv}`;
          severity = 3;
        } else if (source.buildNumber === target.buildNumber && source.timestamp === target.timestamp) {
          status = "aligned";
        } else if (source.date && target.date) {
          const daysDiff = Math.floor((target.date - source.date) / (1000 * 60 * 60 * 24));
          if (daysDiff > 0) {
            status = `${sourceEnv} behind ${daysDiff}d`;
            severity = daysDiff > 30 ? 3 : daysDiff > 7 ? 2 : 1;
          } else if (daysDiff < 0) {
            status = `${sourceEnv} ahead ${Math.abs(daysDiff)}d`;
            severity = Math.abs(daysDiff) > 30 ? 3 : Math.abs(daysDiff) > 7 ? 2 : 1;
          } else {
            status = "different builds";
            severity = 1;
          }
        } else {
          const buildDiff = target.buildNumber - source.buildNumber;
          if (buildDiff > 0) {
            status = `${sourceEnv} behind ${buildDiff} builds`;
            severity = 2;
          } else if (buildDiff < 0) {
            status = `${sourceEnv} ahead ${Math.abs(buildDiff)} builds`;
            severity = 2;
          }
        }

        results[container] = {
          status,
          severity,
          source,
          target,
          sourceImage: envs[sourceEnv],
          targetImage: envs[targetEnv]
        };
      });

      return results;
    }
  };

  const ui = {
    createButtons() {
      const existing = document.getElementById('version-drift-buttons');
      if (existing) existing.remove();

      const container = document.createElement('div');
      container.id = 'version-drift-buttons';
      container.className = 'version-drift-buttons';

      const comparisons = [
        { source: 'int', target: 'stage', label: 'Int vs Stage' },
        { source: 'stage', target: 'prd', label: 'Stage vs Prod' },
        { source: 'int', target: 'prd', label: 'Int vs Prod' }
      ];

      comparisons.forEach(({ source, target, label }) => {
        const button = document.createElement('button');
        button.textContent = label;
        button.className = 'version-drift-button';
        button.onclick = () => ui.showModal(source, target, label);
        container.appendChild(button);
      });

      document.body.appendChild(container);
    },

    showModal(sourceEnv, targetEnv, label) {
      if (Object.keys(environmentData).length === 0) {
        alert('No data loaded');
        return;
      }

      const driftData = parser.computeDrift(environmentData, sourceEnv, targetEnv);
      const existing = document.getElementById('version-drift-modal');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'version-drift-modal';
      overlay.className = 'version-drift-overlay';

      const modal = document.createElement('div');
      modal.className = 'version-drift-modal';

      const containers = Object.keys(driftData);
      const counts = [0, 1, 2, 3].map(severity => 
        containers.filter(c => driftData[c].severity === severity).length
      );

      modal.innerHTML = `
        <div class="version-drift-header">
          <h2>${label}</h2>
          <button onclick="this.closest('#version-drift-modal').remove()" class="version-drift-close">✕</button>
        </div>
        
        <div class="version-drift-summary">
          ${containers.length} containers | 
          <span class="severity-critical">${counts[3]} critical</span> | 
          <span class="severity-major">${counts[2]} major</span> | 
          <span class="severity-minor">${counts[1]} minor</span> | 
          <span class="severity-aligned">${counts[0]} aligned</span>
        </div>

        <div class="version-drift-help-accordion">
          <button class="version-drift-help-toggle" onclick="this.classList.toggle('expanded'); this.nextElementSibling.classList.toggle('expanded');">
            📋 How to Read This Report
            <span class="arrow">▶</span>
          </button>
          <div class="version-drift-help-content">
            <p><strong>Status meanings:</strong> Shows how far behind/ahead environments are (days or build numbers)</p>
            <p><strong>Colors:</strong> 🟢 Aligned | 🟡 Minor drift | 🟠 Major drift | 🔴 Critical drift</p>
            <p><strong>Version format:</strong> branch-buildNumber with deployment timestamp</p>
            <p><strong>Need help?</strong> Contact <a href="mailto:mjakubowski@plandek.com">mjakubowski@plandek.com</a> if something isn't working</p>
          </div>
        </div>

        <div class="version-drift-controls">
          <input type="text" class="version-drift-search" placeholder="Search containers...">
          <div class="version-drift-filters">
            <button class="version-drift-filter active" data-severity="all">
              All (${containers.length})
            </button>
            <button class="version-drift-filter severity-critical" data-severity="3">
              Critical (${counts[3]})
            </button>
            <button class="version-drift-filter severity-major" data-severity="2">
              Major (${counts[2]})
            </button>
            <button class="version-drift-filter severity-minor" data-severity="1">
              Minor (${counts[1]})
            </button>
            <button class="version-drift-filter severity-aligned" data-severity="0">
              Aligned (${counts[0]})
            </button>
          </div>
        </div>
        
        <div class="version-drift-table-container">
          <table class="version-drift-table">
            <tr>
              <th>Container</th>
              <th>Status</th>
              <th>${sourceEnv.toUpperCase()}</th>
              <th>${targetEnv.toUpperCase()}</th>
            </tr>
            ${containers
              .sort((a, b) => driftData[b].severity - driftData[a].severity || a.localeCompare(b))
              .map(container => {
                const info = driftData[container];
                const formatVersion = (version) => {
                  if (!version) return '<span class="version-info">No version</span>';
                  const build = `${version.branch}-${version.buildNumber}`;
                  const date = version.date ? 
                    version.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 
                    'No timestamp';
                  return `<span class="version-info">${build}<small>${date}</small></span>`;
                };
                
                return `
                  <tr class="severity-${info.severity}">
                    <td class="container-name">${container}</td>
                    <td>${info.status}</td>
                    <td>${formatVersion(info.source)}</td>
                    <td>${formatVersion(info.target)}</td>
                  </tr>
                `;
              }).join('')}
          </table>
        </div>
      `;

      // Add filter and search functionality with proper event listeners
      const filterBySeverity = function(severity, buttonElement) {
        const filters = modal.querySelectorAll('.version-drift-filter');
        const rows = modal.querySelectorAll('.version-drift-table tr:not(:first-child)');
        
        // Update active filter
        filters.forEach(f => f.classList.remove('active'));
        buttonElement.classList.add('active');
        
        // Filter rows
        rows.forEach(row => {
          if (severity === 'all' || row.classList.contains(`severity-${severity}`)) {
            row.classList.remove('hidden');
          } else {
            row.classList.add('hidden');
          }
        });
        
        // Apply search filter too
        const searchInput = modal.querySelector('.version-drift-search');
        if (searchInput.value.trim()) {
          filterAndSearch.call(searchInput);
        }
      };
      
      const filterAndSearch = function() {
        const searchTerm = this.value.toLowerCase().trim();
        const rows = modal.querySelectorAll('.version-drift-table tr:not(:first-child)');
        
        rows.forEach(row => {
          if (row.classList.contains('hidden')) return; // Skip already filtered rows
          
          const containerName = row.querySelector('.container-name').textContent.toLowerCase();
          const status = row.cells[1].textContent.toLowerCase();
          
          if (searchTerm === '' || containerName.includes(searchTerm) || status.includes(searchTerm)) {
            row.style.display = '';
          } else {
            row.style.display = 'none';
          }
        });
      };

      // Attach event listeners properly
      modal.querySelector('.version-drift-search').addEventListener('input', filterAndSearch);
      modal.querySelectorAll('.version-drift-filter').forEach(button => {
        button.addEventListener('click', () => filterBySeverity(button.dataset.severity, button));
      });

      overlay.appendChild(modal);
      document.body.appendChild(overlay);
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    }
  };

  async function initialize() {
    try {
      const dashboard = await api.fetchDashboard(CONFIG.DASHBOARD_UID);
      const panels = dashboard.dashboard.panels;
      
      const [prdPanel, stagePanel, intPanel] = ['Prd', 'Stage', 'Int'].map(env =>
        panels.find(p => p.title.includes(`${env} Images`))
      );

      const [prdData, stageData, intData] = await Promise.all([
        prdPanel ? api.queryPanel(prdPanel) : null,
        stagePanel ? api.queryPanel(stagePanel) : null,
        intPanel ? api.queryPanel(intPanel) : null
      ]);

      environmentData = {};
      if (prdData) parser.normalizeData(prdData, "prd", environmentData);
      if (stageData) parser.normalizeData(stageData, "stage", environmentData);
      if (intData) parser.normalizeData(intData, "int", environmentData);

      ui.createButtons();
      console.log(`Version drift analysis ready - ${Object.keys(environmentData).length} containers loaded`);

    } catch (error) {
      console.error("Version drift analysis failed:", error.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
})();