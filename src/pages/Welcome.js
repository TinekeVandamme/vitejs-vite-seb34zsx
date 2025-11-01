export function WelcomePage() {
  return `
    <div class="welcome-container">
      <div class="welcome-content">
        <h1 class="welcome-title">Market Analysis</h1>
        <p class="welcome-subtitle">Ontdek wereldwijde markttrends en groeipatronen</p>
        <button id="worldview-btn" class="worldview-btn">
          <span>WorldView</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  `;
}
