const auth = {
    async verifyToken() {
        const token = document.getElementById('token-input').value.trim();
        const errorDiv = document.getElementById('login-error');

        if (!token) {
            errorDiv.textContent = 'Veuillez entrer un token';
            errorDiv.style.display = 'block';
            showToast('Erreur', 'Token requis pour la connexion', 'error');
            return;
        }

        errorDiv.style.display = 'none';
        showLoading('Vérification du token...');

        try {
            userToken = token;
            const response = await discordFetch('/users/@me');
            userData = response;

            document.getElementById('user-tag').textContent = userData.global_name || userData.username;
            document.getElementById('user-avatar').src = getAvatarUrl(userData, 128);

            hideLoading();
            showToast('Connexion réussie', `Bienvenue, ${userData.username}`, 'success');
            showScreen('warning-screen');
        } catch (error) {
            hideLoading();
            errorDiv.textContent = `Erreur: ${error.message}`;
            errorDiv.style.display = 'block';
            showToast('Échec de connexion', error.message, 'error');
            userToken = '';
        }
    },

    acceptRisks() {
        showLoading('Préparation de votre espace VIP...');

        setTimeout(() => {
            if (typeof vip !== 'undefined') vip.initDashboard();
            hideLoading();
            showScreen('dashboard-screen');
            showToast('Bienvenue dans Nexus VIP', 'Votre espace premium est prêt', 'success');
            if (typeof vip !== 'undefined') {
                vip.addNotification('Bienvenue', 'Votre tableau de bord VIP est prêt', 'success');
                vip.addXP(25);
            }
        }, 800);
    },

    logout() {
        userToken = '';
        userData = null;
        document.getElementById('token-input').value = '';
        clearOutput();
        ['info-display', 'token-display', 'webhook-display'].forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.innerHTML = ''; el.classList.remove('has-result'); }
        });
        showScreen('login-screen');
        showToast('Déconnexion', 'À bientôt sur Nexus VIP', 'info');
        ui.switchTab('home');
    }
};

document.getElementById('accept-risks')?.addEventListener('change', (e) => {
    document.getElementById('accept-btn').disabled = !e.target.checked;
});

document.getElementById('token-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') auth.verifyToken();
});
