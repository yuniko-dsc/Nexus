const ui = {
    currentTab: 'home',

    switchTab(tabName, btn) {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        const navBtn = btn || document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
        if (navBtn) navBtn.classList.add('active');

        const tab = document.getElementById(`tab-${tabName}`);
        if (tab) tab.classList.add('active');

        this.currentTab = tabName;
        clearOutput();

        document.getElementById('sidebar')?.classList.remove('open');

        if (typeof vip !== 'undefined') {
            vip.addActivity(`Navigation: ${tabName}`, 'info');
            if (tabName === 'home') vip.loadDashboardStats();
            if (tabName === 'favorites') vip.renderFavorites();
            if (tabName === 'profile') vip.renderBadges();
        }
    },

    closeModal() {
        document.getElementById('modal')?.classList.remove('active');
    },

    showModal(content) {
        document.getElementById('modal-body').innerHTML = content;
        document.getElementById('modal')?.classList.add('active');
    },

    initNavigation() {
        const nav = document.getElementById('sidebar-nav');
        if (!nav || typeof vip === 'undefined') return;

        nav.innerHTML = vip.NAV_ITEMS.map(item => {
            if (item.section) {
                return `<div class="nav-section-label">${item.section}</div>`;
            }
            return `
                <button class="nav-btn ${item.id === 'home' ? 'active' : ''}" data-tab="${item.id}"
                    onclick="ui.switchTab('${item.id}', this)">
                    <span class="nav-icon">${item.icon}</span>
                    <span>${item.label}</span>
                </button>
            `;
        }).join('');
    }
};

window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        ui.closeModal();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ui.initNavigation();
    if (typeof vip !== 'undefined') vip.init();
});
