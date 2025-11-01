import { WelcomePage } from './pages/Welcome.js';
import { AnalysisPage, setupAnalysisHandlers } from './pages/Analysis.js';

export async function router() {
  const app = document.getElementById('app');
  const hash = window.location.hash;

  if (hash === '#analysis') {
    app.innerHTML = await AnalysisPage();
    setupAnalysisHandlers();
  } else {
    app.innerHTML = WelcomePage();
    const worldviewBtn = document.getElementById('worldview-btn');
    worldviewBtn?.addEventListener('click', () => {
      window.location.hash = '#analysis';
    });
  }
}

window.addEventListener('hashchange', router);
