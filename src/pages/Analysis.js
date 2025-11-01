import { supabase } from '../supabase.js';

let markets = [];
let continents = [];
let selectedMarket = null;
let selectedContinents = [];

export async function AnalysisPage() {
  await loadData();

  return `
    <div class="analysis-container">
      <div class="analysis-header">
        <button id="back-btn" class="back-btn">← Terug</button>
        <h1>Market Analysis</h1>
      </div>

      <div class="selection-panel">
        <div class="selection-section">
          <h2>Selecteer Markt</h2>
          <div id="markets-list" class="selection-list">
            ${renderMarkets()}
          </div>
          <button id="add-market-btn" class="add-btn">+ Nieuwe Markt</button>
        </div>

        <div class="selection-section">
          <h2>Selecteer Continenten</h2>
          <div id="continents-list" class="selection-list">
            ${renderContinents()}
          </div>
          <button id="add-continent-btn" class="add-btn">+ Nieuw Continent</button>
        </div>
      </div>

      <button id="go-btn" class="go-btn" disabled>Toon Grafieken</button>

      <div id="charts-container" class="charts-container hidden"></div>
    </div>
  `;
}

async function loadData() {
  const { data: marketsData } = await supabase
    .from('markets')
    .select('*')
    .order('name');

  const { data: continentsData } = await supabase
    .from('continents')
    .select('*')
    .order('name');

  markets = marketsData || [];
  continents = continentsData || [];
}

function renderMarkets() {
  if (markets.length === 0) {
    return '<p class="empty-message">Nog geen markten toegevoegd</p>';
  }
  return markets.map(market => `
    <label class="selection-item">
      <input type="radio" name="market" value="${market.id}" data-name="${market.name}">
      <span>${market.name}</span>
      <button class="delete-btn" data-type="market" data-id="${market.id}">×</button>
    </label>
  `).join('');
}

function renderContinents() {
  if (continents.length === 0) {
    return '<p class="empty-message">Nog geen continenten toegevoegd</p>';
  }
  return continents.map(continent => `
    <label class="selection-item">
      <input type="checkbox" name="continent" value="${continent.id}" data-name="${continent.name}">
      <span>${continent.name}</span>
      <button class="delete-btn" data-type="continent" data-id="${continent.id}">×</button>
    </label>
  `).join('');
}

export function setupAnalysisHandlers() {
  const backBtn = document.getElementById('back-btn');
  const addMarketBtn = document.getElementById('add-market-btn');
  const addContinentBtn = document.getElementById('add-continent-btn');
  const goBtn = document.getElementById('go-btn');

  backBtn?.addEventListener('click', () => {
    window.location.hash = '';
  });

  addMarketBtn?.addEventListener('click', async () => {
    const name = prompt('Naam van de markt:');
    if (name) {
      await supabase.from('markets').insert({ name });
      await refreshAnalysisPage();
    }
  });

  addContinentBtn?.addEventListener('click', async () => {
    const name = prompt('Naam van het continent:');
    if (name) {
      await supabase.from('continents').insert({ name });
      await refreshAnalysisPage();
    }
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const type = btn.dataset.type;
      const id = btn.dataset.id;
      if (confirm(`Weet je zeker dat je dit wilt verwijderen?`)) {
        await supabase.from(type === 'market' ? 'markets' : 'continents').delete().eq('id', id);
        await refreshAnalysisPage();
      }
    });
  });

  document.querySelectorAll('input[name="market"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      selectedMarket = { id: e.target.value, name: e.target.dataset.name };
      updateGoButton();
    });
  });

  document.querySelectorAll('input[name="continent"]').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      if (e.target.checked) {
        selectedContinents.push({ id: e.target.value, name: e.target.dataset.name });
      } else {
        selectedContinents = selectedContinents.filter(c => c.id !== e.target.value);
      }
      updateGoButton();
    });
  });

  goBtn?.addEventListener('click', async () => {
    await showCharts();
  });
}

function updateGoButton() {
  const goBtn = document.getElementById('go-btn');
  if (goBtn) {
    goBtn.disabled = !selectedMarket || selectedContinents.length === 0;
  }
}

async function refreshAnalysisPage() {
  await loadData();
  const marketsList = document.getElementById('markets-list');
  const continentsList = document.getElementById('continents-list');

  if (marketsList) marketsList.innerHTML = renderMarkets();
  if (continentsList) continentsList.innerHTML = renderContinents();

  selectedMarket = null;
  selectedContinents = [];
  updateGoButton();
  setupAnalysisHandlers();
}

async function showCharts() {
  const container = document.getElementById('charts-container');
  container.innerHTML = '';
  container.classList.remove('hidden');

  for (const continent of selectedContinents) {
    const chartSection = await createChartSection(selectedMarket, continent);
    container.appendChild(chartSection);
  }
}

async function createChartSection(market, continent) {
  const section = document.createElement('div');
  section.className = 'chart-section';

  const { data: chartData } = await supabase
    .from('market_data')
    .select('year, value')
    .eq('market_id', market.id)
    .eq('continent_id', continent.id)
    .order('year');

  const { data: analysisData } = await supabase
    .from('analysis_texts')
    .select('text')
    .eq('market_id', market.id)
    .eq('continent_id', continent.id)
    .maybeSingle();

  const canvasId = `chart-${market.id}-${continent.id}`;
  const textareaId = `text-${market.id}-${continent.id}`;

  section.innerHTML = `
    <div class="chart-header">
      <h3>${market.name} - ${continent.name}</h3>
    </div>
    <div class="chart-content">
      <div class="chart-wrapper">
        <canvas id="${canvasId}"></canvas>
      </div>
      <div class="chart-controls">
        <button class="edit-data-btn" data-market="${market.id}" data-continent="${continent.id}">Bewerk Data</button>
      </div>
    </div>
    <div class="analysis-text">
      <label>Analyse Tekst:</label>
      <textarea id="${textareaId}" rows="6" placeholder="Voeg je analyse toe...">${analysisData?.text || ''}</textarea>
      <button class="save-text-btn" data-market="${market.id}" data-continent="${continent.id}" data-textarea="${textareaId}">Opslaan</button>
    </div>
  `;

  setTimeout(() => {
    const canvas = document.getElementById(canvasId);
    if (canvas) {
      import('chart.js/auto').then(({ default: Chart }) => {
        new Chart(canvas, {
          type: 'line',
          data: {
            labels: chartData?.map(d => d.year) || [],
            datasets: [{
              label: `${market.name} in ${continent.name}`,
              data: chartData?.map(d => d.value) || [],
              borderColor: '#3b82f6',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              tension: 0.4,
              fill: true
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                display: true,
                position: 'top'
              }
            },
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }
        });
      });
    }
  }, 100);

  section.querySelector('.edit-data-btn')?.addEventListener('click', () => {
    openDataEditor(market, continent);
  });

  section.querySelector('.save-text-btn')?.addEventListener('click', async (e) => {
    const textarea = document.getElementById(e.target.dataset.textarea);
    const text = textarea.value;

    await supabase
      .from('analysis_texts')
      .upsert({
        market_id: market.id,
        continent_id: continent.id,
        text: text,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'market_id,continent_id'
      });

    alert('Tekst opgeslagen!');
  });

  return section;
}

async function openDataEditor(market, continent) {
  const { data: existingData } = await supabase
    .from('market_data')
    .select('year, value')
    .eq('market_id', market.id)
    .eq('continent_id', continent.id)
    .order('year');

  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 15;
  const dataMap = {};

  existingData?.forEach(d => {
    dataMap[d.year] = d.value;
  });

  let html = `
    <div class="modal-overlay" id="data-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Bewerk Data: ${market.name} - ${continent.name}</h3>
          <button class="modal-close" onclick="document.getElementById('data-modal').remove()">×</button>
        </div>
        <div class="data-editor">
          <table class="data-table">
            <thead>
              <tr>
                <th>Jaar</th>
                <th>Waarde</th>
              </tr>
            </thead>
            <tbody>
  `;

  for (let year = startYear; year <= currentYear; year++) {
    html += `
      <tr>
        <td>${year}</td>
        <td><input type="number" step="0.01" value="${dataMap[year] || 0}" data-year="${year}" class="data-input"></td>
      </tr>
    `;
  }

  html += `
            </tbody>
          </table>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" onclick="document.getElementById('data-modal').remove()">Annuleren</button>
          <button class="save-btn" id="save-data-btn">Opslaan</button>
        </div>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = html;
  document.body.appendChild(modalContainer);

  document.getElementById('save-data-btn')?.addEventListener('click', async () => {
    const inputs = document.querySelectorAll('.data-input');
    const dataToInsert = [];

    inputs.forEach(input => {
      const year = parseInt(input.dataset.year);
      const value = parseFloat(input.value) || 0;
      dataToInsert.push({
        market_id: market.id,
        continent_id: continent.id,
        year: year,
        value: value
      });
    });

    await supabase.from('market_data').delete()
      .eq('market_id', market.id)
      .eq('continent_id', continent.id);

    await supabase.from('market_data').insert(dataToInsert);

    document.getElementById('data-modal').remove();
    await showCharts();
  });
}
