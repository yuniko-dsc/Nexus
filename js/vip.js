const vip = {
    STORAGE_KEYS: {
        THEME: 'nexus_vip_theme',
        FAVORITES: 'nexus_vip_favorites',
        ACTIVITY: 'nexus_vip_activity',
        NOTIFICATIONS: 'nexus_vip_notifications',
        XP: 'nexus_vip_xp',
        SETTINGS: 'nexus_vip_settings',
        ACCENT: 'nexus_vip_accent'
    },

    BADGES: [
        { id: 'first_login', icon: '🌟', name: 'Première Connexion', xp: 50 },
        { id: 'explorer', icon: '🔍', name: 'Explorateur', xp: 100, action: 'search' },
        { id: 'power_user', icon: '⚡', name: 'Power User', xp: 200, action: 'tool_use' },
        { id: 'social', icon: '👥', name: 'Social VIP', xp: 150, action: 'friends' },
        { id: 'night_owl', icon: '🦉', name: 'Noctambule', xp: 75 },
        { id: 'collector', icon: '💎', name: 'Collectionneur', xp: 100, action: 'favorite' },
        { id: 'veteran', icon: '🏆', name: 'Vétéran', xp: 500, level: 5 },
        { id: 'elite', icon: '👑', name: 'Élite', xp: 1000, level: 10 }
    ],

    RECOMMENDATIONS: [
        { id: 'info', tab: 'info', icon: '🔍', title: 'Recherche Avancée', desc: 'Explorez les profils, serveurs et invitations Discord.', tag: 'Populaire' },
        { id: 'friends', tab: 'utiles', icon: '👥', title: 'Gestion des Amis', desc: 'Gérez votre réseau social en un clic.', tag: 'Social' },
        { id: 'messages', tab: 'tools', icon: '💬', title: 'Export Messages', desc: 'Sauvegardez vos conversations en HTML premium.', tag: 'Outil' },
        { id: 'token', tab: 'token', icon: '🔑', title: 'Analyse Token', desc: 'Vérifiez et analysez n\'importe quel token.', tag: 'Sécurité' },
        { id: 'hypesquad', tab: 'utiles', icon: '🎖️', title: 'HypeSquad', desc: 'Personnalisez votre badge HypeSquad.', tag: 'Personnalisation' },
        { id: 'webhook', tab: 'webhook', icon: '🔗', title: 'Webhooks Pro', desc: 'Gérez vos webhooks avec précision.', tag: 'Avancé' }
    ],

    NAV_ITEMS: [
        { section: 'Principal' },
        { id: 'home', icon: '◈', label: 'Tableau de bord' },
        { id: 'info', icon: '◎', label: 'Recherche' },
        { section: 'Outils' },
        { id: 'utiles', icon: '⚙', label: 'Utilitaires' },
        { id: 'tools', icon: '◆', label: 'Outils' },
        { id: 'token', icon: '◇', label: 'Token' },
        { id: 'webhook', icon: '◉', label: 'Webhook' },
        { section: 'Avancé' },
        { id: 'raid', icon: '✦', label: 'Raid' },
        { section: 'VIP' },
        { id: 'favorites', icon: '★', label: 'Favoris' },
        { id: 'profile', icon: '◐', label: 'Profil' },
        { id: 'settings', icon: '◎', label: 'Paramètres' }
    ],

    init() {
        this.loadTheme();
        this.loadAccent();
        this.bindEvents();
        this.hideLoader();
        this.renderRecommendations();
        this.updateLevelDisplay();
    },

    hideLoader() {
        setTimeout(() => {
            document.getElementById('app-loader')?.classList.add('hidden');
        }, 1200);
    },

    bindEvents() {
        document.getElementById('global-search')?.addEventListener('input', (e) => this.handleSearch(e.target.value));
        document.getElementById('global-search')?.addEventListener('focus', () => {
            const q = document.getElementById('global-search').value;
            if (q.length >= 2) this.handleSearch(q);
        });
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-bar')) {
                document.getElementById('search-results')?.classList.remove('active');
            }
        });
        document.getElementById('menu-toggle')?.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('open');
        });
        document.getElementById('panel-overlay')?.addEventListener('click', () => this.closePanels());
    },

    loadTheme() {
        const theme = localStorage.getItem(this.STORAGE_KEYS.THEME) || 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        const toggle = document.getElementById('theme-toggle');
        if (toggle) toggle.checked = theme === 'light';
        this.updateThemeIcon(theme);
    },

    updateThemeIcon(theme) {
        const btn = document.getElementById('theme-btn');
        if (btn) btn.textContent = theme === 'light' ? '☀️' : '🌙';
    },

    toggleTheme(fromCheckbox = false) {
        let next;
        const toggle = document.getElementById('theme-toggle');
        if (fromCheckbox && toggle) {
            next = toggle.checked ? 'light' : 'dark';
        } else {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            next = current === 'light' ? 'dark' : 'light';
            if (toggle) toggle.checked = next === 'light';
        }
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(this.STORAGE_KEYS.THEME, next);
        this.updateThemeIcon(next);
        showToast('Thème modifié', `Mode ${next === 'light' ? 'clair' : 'sombre'} activé`, 'success');
        this.addActivity(`Thème ${next} activé`, 'info');
    },

    loadAccent() {
        const accent = localStorage.getItem(this.STORAGE_KEYS.ACCENT) || 'gold';
        this.setAccent(accent, false);
    },

    setAccent(color, notify = true) {
        const colors = {
            gold: { main: '#c9a962', light: '#e8d5a3', dark: '#a68b4b' },
            rose: { main: '#e8a0bf', light: '#f5d0e0', dark: '#c47a9a' },
            emerald: { main: '#50c878', light: '#8fe0a8', dark: '#3a9a5c' },
            sapphire: { main: '#4a7cff', light: '#8aadff', dark: '#2d5acc' },
            amethyst: { main: '#9b6dff', light: '#c4a5ff', dark: '#7a4fd4' }
        };
        const c = colors[color] || colors.gold;
        document.documentElement.style.setProperty('--gold', c.main);
        document.documentElement.style.setProperty('--gold-light', c.light);
        document.documentElement.style.setProperty('--gold-dark', c.dark);
        document.documentElement.style.setProperty('--accent', c.main);
        document.documentElement.style.setProperty('--gold-glow', `${c.main}59`);
        localStorage.setItem(this.STORAGE_KEYS.ACCENT, color);
        document.querySelectorAll('.color-swatch').forEach(s => {
            s.classList.toggle('active', s.dataset.color === color);
        });
        if (notify) {
            showToast('Accent mis à jour', `Couleur ${color} appliquée`, 'success');
            this.addActivity(`Accent ${color} appliqué`, 'info');
        }
    },

    getXP() {
        return parseInt(localStorage.getItem(this.STORAGE_KEYS.XP) || '0');
    },

    addXP(amount) {
        const current = this.getXP();
        const newXP = current + amount;
        localStorage.setItem(this.STORAGE_KEYS.XP, newXP.toString());
        const oldLevel = this.getLevel(current);
        const newLevel = this.getLevel(newXP);
        this.updateLevelDisplay();
        if (newLevel > oldLevel) {
            showToast('Niveau supérieur !', `Vous êtes maintenant niveau ${newLevel}`, 'success');
            this.addNotification('Niveau supérieur', `Félicitations ! Niveau ${newLevel} atteint`, 'success');
            this.checkBadgeUnlocks();
        }
    },

    getLevel(xp) {
        const x = xp ?? this.getXP();
        return Math.floor(x / 100) + 1;
    },

    getXPProgress() {
        const xp = this.getXP();
        const level = this.getLevel(xp);
        const currentLevelXP = (level - 1) * 100;
        const progress = ((xp - currentLevelXP) / 100) * 100;
        return { level, xp, progress: Math.min(progress, 100), nextLevelXP: level * 100 };
    },

    updateLevelDisplay() {
        const { level, xp, progress } = this.getXPProgress();
        const els = {
            level: document.getElementById('user-level'),
            bar: document.getElementById('level-bar-fill'),
            xpText: document.getElementById('level-xp-text'),
            sidebarLevel: document.getElementById('sidebar-level'),
            profileLevel: document.getElementById('profile-level'),
            profileXP: document.getElementById('profile-xp')
        };
        if (els.level) els.level.textContent = `Niveau ${level}`;
        if (els.bar) els.bar.style.width = `${progress}%`;
        if (els.xpText) els.xpText.textContent = `${xp} XP`;
        if (els.sidebarLevel) els.sidebarLevel.textContent = `Niv. ${level}`;
        if (els.profileLevel) els.profileLevel.textContent = level;
        if (els.profileXP) els.profileXP.textContent = xp;
        this.renderBadges();
    },

    getUnlockedBadges() {
        return JSON.parse(localStorage.getItem('nexus_vip_badges') || '[]');
    },

    unlockBadge(badgeId) {
        const unlocked = this.getUnlockedBadges();
        if (unlocked.includes(badgeId)) return;
        const badge = this.BADGES.find(b => b.id === badgeId);
        if (!badge) return;
        unlocked.push(badgeId);
        localStorage.setItem('nexus_vip_badges', JSON.stringify(unlocked));
        this.addXP(badge.xp);
        showToast('Badge débloqué !', `${badge.icon} ${badge.name}`, 'success');
        this.addNotification('Nouveau badge', `${badge.icon} ${badge.name} débloqué !`, 'success');
        this.renderBadges();
    },

    checkBadgeUnlocks() {
        const level = this.getLevel();
        const activities = this.getActivity();
        const favorites = this.getFavorites();

        if (activities.some(a => a.action === 'search')) this.unlockBadge('explorer');
        if (activities.filter(a => a.type === 'tool').length >= 5) this.unlockBadge('power_user');
        if (activities.some(a => a.action === 'friends')) this.unlockBadge('social');
        if (favorites.length >= 3) this.unlockBadge('collector');
        if (level >= 5) this.unlockBadge('veteran');
        if (level >= 10) this.unlockBadge('elite');
    },

    checkNightOwl() {
        const hour = new Date().getHours();
        if (hour >= 22 || hour < 5) this.unlockBadge('night_owl');
    },

    renderBadges() {
        const unlocked = this.getUnlockedBadges();
        const html = this.BADGES.map(b => `
            <div class="badge-item ${unlocked.includes(b.id) ? 'unlocked' : 'locked'}" title="${b.name}">
                <span>${b.icon}</span>
                <span>${b.name}</span>
            </div>
        `).join('');
        ['badges-grid', 'profile-badges'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
        });
    },

    syncFavoriteButtons() {
        document.querySelectorAll('.fav-btn').forEach(btn => {
            const id = btn.dataset.fav;
            const active = this.isFavorite(id);
            btn.classList.toggle('active', active);
            btn.textContent = active ? '★' : '☆';
        });
    },

    getFavorites() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.FAVORITES) || '[]');
    },

    toggleFavorite(id, label, tab, icon) {
        let favs = this.getFavorites();
        const exists = favs.find(f => f.id === id);
        if (exists) {
            favs = favs.filter(f => f.id !== id);
            showToast('Favori retiré', label, 'info');
        } else {
            favs.push({ id, label, tab, icon, addedAt: Date.now() });
            showToast('Ajouté aux favoris', label, 'success');
            this.addXP(10);
            this.unlockBadge('collector');
        }
        localStorage.setItem(this.STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
        this.renderFavorites();
        document.querySelectorAll(`.fav-btn[data-fav="${id}"]`).forEach(btn => {
            btn.classList.toggle('active', !exists);
            btn.textContent = exists ? '☆' : '★';
        });
    },

    isFavorite(id) {
        return this.getFavorites().some(f => f.id === id);
    },

    renderFavorites() {
        const container = document.getElementById('favorites-list');
        if (!container) return;
        const favs = this.getFavorites();
        if (!favs.length) {
            container.innerHTML = '<div class="panel-empty">Aucun favori. Cliquez sur ☆ sur les outils pour les ajouter.</div>';
            return;
        }
        container.innerHTML = favs.map(f => `
            <div class="fav-card" onclick="ui.switchTab('${f.tab}')">
                <span class="fav-card-icon">${f.icon || '★'}</span>
                <div class="fav-card-info">
                    <h4>${f.label}</h4>
                    <p>Ajouté ${this.timeAgo(f.addedAt)}</p>
                </div>
                <button class="fav-remove" onclick="event.stopPropagation(); vip.toggleFavorite('${f.id}','${f.label}','${f.tab}','${f.icon}')">✕</button>
            </div>
        `).join('');
    },

    getActivity() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ACTIVITY) || '[]');
    },

    addActivity(message, type = 'info', action = null) {
        const activities = this.getActivity();
        activities.unshift({
            id: Date.now(),
            message,
            type,
            action,
            time: new Date().toISOString()
        });
        if (activities.length > 100) activities.length = 100;
        localStorage.setItem(this.STORAGE_KEYS.ACTIVITY, JSON.stringify(activities));
        this.renderActivity();
    },

    renderActivity() {
        const container = document.getElementById('activity-list');
        if (!container) return;
        const activities = this.getActivity().slice(0, 30);
        if (!activities.length) {
            container.innerHTML = '<div class="panel-empty">Aucune activité récente</div>';
            return;
        }
        const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️', tool: '🔧' };
        container.innerHTML = activities.map(a => `
            <div class="panel-item">
                <span class="panel-item-icon">${icons[a.type] || 'ℹ️'}</span>
                <div class="panel-item-content">
                    <div class="panel-item-title">${a.message}</div>
                    <div class="panel-item-time">${this.timeAgo(new Date(a.time).getTime())}</div>
                </div>
            </div>
        `).join('');
    },

    getNotifications() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.NOTIFICATIONS) || '[]');
    },

    addNotification(title, text, type = 'info') {
        const notifs = this.getNotifications();
        notifs.unshift({
            id: Date.now(),
            title,
            text,
            type,
            read: false,
            time: new Date().toISOString()
        });
        if (notifs.length > 50) notifs.length = 50;
        localStorage.setItem(this.STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
        this.updateNotificationBadge();
        this.renderNotifications();
    },

    updateNotificationBadge() {
        const unread = this.getNotifications().filter(n => !n.read).length;
        const badge = document.getElementById('notif-badge');
        if (badge) {
            badge.textContent = unread;
            badge.style.display = unread > 0 ? 'flex' : 'none';
        }
    },

    renderNotifications() {
        const container = document.getElementById('notifications-list');
        if (!container) return;
        const notifs = this.getNotifications().slice(0, 20);
        if (!notifs.length) {
            container.innerHTML = '<div class="panel-empty">Aucune notification</div>';
            return;
        }
        const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️' };
        container.innerHTML = notifs.map(n => `
            <div class="panel-item ${n.read ? '' : 'unread'}">
                <span class="panel-item-icon">${icons[n.type] || 'ℹ️'}</span>
                <div class="panel-item-content">
                    <div class="panel-item-title">${n.title}</div>
                    <div class="panel-item-text">${n.text}</div>
                    <div class="panel-item-time">${this.timeAgo(new Date(n.time).getTime())}</div>
                </div>
            </div>
        `).join('');
    },

    markNotificationsRead() {
        const notifs = this.getNotifications().map(n => ({ ...n, read: true }));
        localStorage.setItem(this.STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
        this.updateNotificationBadge();
        this.renderNotifications();
    },

    togglePanel(panelId) {
        const panel = document.getElementById(panelId);
        const overlay = document.getElementById('panel-overlay');
        const isActive = panel?.classList.contains('active');
        this.closePanels();
        if (!isActive) {
            panel?.classList.add('active');
            overlay?.classList.add('active');
            if (panelId === 'notifications-panel') this.markNotificationsRead();
        }
    },

    closePanels() {
        document.querySelectorAll('.side-panel').forEach(p => p.classList.remove('active'));
        document.getElementById('panel-overlay')?.classList.remove('active');
    },

    handleSearch(query) {
        const results = document.getElementById('search-results');
        if (!query || query.length < 2) {
            results?.classList.remove('active');
            return;
        }
        const q = query.toLowerCase();
        const items = [
            ...this.NAV_ITEMS.filter(n => n.label).map(n => ({ type: 'page', label: n.label, tab: n.id, icon: n.icon })),
            { type: 'action', label: 'Rechercher utilisateur', tab: 'info', icon: '👤', action: 'user' },
            { type: 'action', label: 'Rechercher serveur', tab: 'info', icon: '🏠', action: 'server' },
            { type: 'action', label: 'Vérifier token', tab: 'token', icon: '🔑' },
            { type: 'action', label: 'Vérifier webhook', tab: 'webhook', icon: '🔗' },
            { type: 'action', label: 'Supprimer amis', tab: 'utiles', icon: '👥' },
            { type: 'action', label: 'Export messages', tab: 'tools', icon: '💬' },
            { type: 'action', label: 'HypeSquad', tab: 'utiles', icon: '🎖️' },
            { type: 'action', label: 'Paramètres', tab: 'settings', icon: '⚙️' },
            { type: 'action', label: 'Mon profil', tab: 'profile', icon: '◐' }
        ].filter(item => item.label.toLowerCase().includes(q));

        if (!items.length) {
            results.innerHTML = '<div class="panel-empty" style="padding:16px">Aucun résultat</div>';
        } else {
            results.innerHTML = items.slice(0, 8).map(item => `
                <button class="search-result-item" onclick="vip.selectSearchResult('${item.tab}', '${item.action || ''}', '${query.replace(/'/g, "\\'")}')">
                    <span>${item.icon}</span>
                    <span>${item.label}</span>
                </button>
            `).join('');
        }
        results?.classList.add('active');
    },

    selectSearchResult(tab, action, query) {
        document.getElementById('search-results')?.classList.remove('active');
        document.getElementById('global-search').value = '';
        ui.switchTab(tab);
        this.addActivity(`Recherche: ${query}`, 'info', 'search');
        this.addXP(5);
        this.unlockBadge('explorer');

        if (action === 'user' || action === 'server') {
            setTimeout(() => {
                const input = document.getElementById('info-search-id');
                if (input && /^\d+$/.test(query)) {
                    input.value = query;
                    if (action === 'user') infoModule.getUserInfo();
                    else infoModule.getServerInfo();
                }
            }, 300);
        }
    },

    renderRecommendations() {
        const container = document.getElementById('recommendations-grid');
        if (!container) return;
        const shuffled = [...this.RECOMMENDATIONS].sort(() => Math.random() - 0.5).slice(0, 3);
        container.innerHTML = shuffled.map(r => `
            <div class="rec-card" onclick="ui.switchTab('${r.tab}')">
                <h3>${r.icon} ${r.title}</h3>
                <p>${r.desc}</p>
                <span class="rec-tag">${r.tag}</span>
            </div>
        `).join('');
    },

    async loadDashboardStats() {
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach(c => c.classList.add('loading'));

        try {
            const [guilds, connections] = await Promise.all([
                discordFetchNoError('/users/@me/guilds'),
                discordFetchNoError('/users/@me/connections')
            ]);

            const guildCount = Array.isArray(guilds) ? guilds.length : 0;
            const connCount = Array.isArray(connections) ? connections.length : 0;
            const createdAt = userData ? getSnowflakeDate(userData.id) : new Date();
            const accountAge = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

            this.setStat('stat-servers', guildCount);
            this.setStat('stat-connections', connCount);
            this.setStat('stat-age', accountAge);
            this.setStat('stat-level', this.getLevel());

            if (userData) {
                const nitro = userData.premium_type ? (userData.premium_type === 2 ? 'Nitro' : 'Nitro Basic') : 'Aucun';
                this.setStat('stat-nitro', nitro, true);
            }

            this.addNotification('Stats actualisées', `${guildCount} serveurs détectés`, 'info');
        } catch (e) {
            showToast('Erreur stats', 'Impossible de charger les statistiques', 'error');
        } finally {
            statCards.forEach(c => c.classList.remove('loading'));
        }
    },

    setStat(id, value, isText = false) {
        const el = document.getElementById(id);
        if (!el) return;
        if (isText) {
            el.textContent = value;
        } else {
            this.animateNumber(el, parseInt(el.textContent) || 0, value);
        }
    },

    animateNumber(el, from, to) {
        const duration = 800;
        const start = performance.now();
        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(from + (to - from) * eased);
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    },

    initDashboard() {
        if (!userData) return;
        document.getElementById('sidebar-avatar').src = getAvatarUrl(userData, 64);
        document.getElementById('sidebar-name').textContent = userData.global_name || userData.username;
        document.getElementById('dash-avatar').src = getAvatarUrl(userData, 48);
        document.getElementById('dash-username').textContent = userData.global_name || userData.username;
        document.getElementById('profile-avatar').src = getAvatarUrl(userData, 128);
        document.getElementById('profile-name').textContent = userData.global_name || userData.username;
        document.getElementById('profile-tag').textContent = `@${userData.username}`;
        document.getElementById('profile-id').textContent = userData.id;

        const createdAt = getSnowflakeDate(userData.id);
        const ageEl = document.getElementById('profile-age');
        if (ageEl) ageEl.textContent = `${Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24))} jours`;

        this.updateLevelDisplay();
        this.renderFavorites();
        this.renderActivity();
        this.renderNotifications();
        this.updateNotificationBadge();
        this.syncFavoriteButtons();
        this.loadDashboardStats();
        this.unlockBadge('first_login');
        this.checkNightOwl();

        const settings = this.getSettings();
        const animToggle = document.getElementById('anim-toggle');
        const soundToggle = document.getElementById('sound-toggle');
        if (animToggle) animToggle.checked = settings.animations !== false;
        if (soundToggle) soundToggle.checked = settings.sounds === true;
    },

    getSettings() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.SETTINGS) || '{}');
    },

    saveSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        localStorage.setItem(this.STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    },

    clearData() {
        if (!confirm('Effacer toutes les données locales (favoris, historique, XP) ?')) return;
        Object.values(this.STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
        localStorage.removeItem('nexus_vip_badges');
        showToast('Données effacées', 'Toutes les données locales ont été supprimées', 'success');
        this.updateLevelDisplay();
        this.renderFavorites();
        this.renderActivity();
        this.renderNotifications();
    },

    timeAgo(timestamp) {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return 'à l\'instant';
        if (seconds < 3600) return `il y a ${Math.floor(seconds / 60)} min`;
        if (seconds < 86400) return `il y a ${Math.floor(seconds / 3600)} h`;
        return `il y a ${Math.floor(seconds / 86400)} j`;
    }
};
