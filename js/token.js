const tokenModule = {
    showCheckerModal() {
        ui.showModal(`
            <h2>✅ Vérification Token</h2>
            <p>Analysez la validité d'un token Discord</p>
            <div class="input-wrapper">
                <span class="input-icon">🔑</span>
                <input type="password" id="token-check" placeholder="Token Discord" />
            </div>
            <button class="btn-vip" onclick="tokenModule.checkToken()">Vérifier</button>
        `);
    },

    async checkToken() {
        const token = document.getElementById('token-check').value.trim();
        if (!token) {
            showToast('Token', 'Veuillez entrer un token', 'warning');
            return;
        }

        showLoading('Vérification du token...');

        try {
            const response = await fetch('https://discord.com/api/v10/users/@me', {
                headers: { authorization: token }
            });

            ui.closeModal();

            if (response.ok) {
                const data = await response.json();
                showVipResult('token-display', createEmbed({
                    variant: 'success',
                    author: { name: data.username, icon: getAvatarUrl(data, 64) },
                    title: 'Token Valide',
                    description: `Compte : <strong>${data.global_name || data.username}</strong>`,
                    badge: '✓ Vérifié',
                    badgeType: 'success',
                    thumbnail: getAvatarUrl(data, 128),
                    fields: [
                        { name: 'Utilisateur', value: data.username, inline: true },
                        { name: 'Identifiant', value: data.id, inline: true },
                        { name: 'Email', value: data.email || 'Non disponible' },
                        { name: 'Vérifié', value: data.verified ? '✅ Oui' : '❌ Non', inline: true },
                        { name: 'Nitro', value: data.premium_type ? '✅ Actif' : '❌ Inactif', inline: true }
                    ],
                    footer: { text: 'Nexus VIP • Token vérifié' }
                }));
                showToast('Token valide', data.username, 'success');
            } else {
                showVipResult('token-display', createEmbed({
                    variant: 'error',
                    title: 'Token Invalide',
                    description: 'Le token fourni n\'est pas valide ou a expiré.',
                    badge: '✕ Invalide',
                    badgeType: 'error'
                }));
                showToast('Token invalide', 'Le token n\'a pas pu être vérifié', 'error');
            }
        } catch (error) {
            ui.closeModal();
            showVipResult('token-display', createEmbed({
                variant: 'error',
                title: 'Erreur',
                description: error.message,
                badge: 'Erreur',
                badgeType: 'error'
            }));
            showToast('Erreur', error.message, 'error');
        } finally {
            hideLoading();
        }
    },

    showInfoModal() {
        ui.showModal(`
            <h2>ℹ️ Informations Token</h2>
            <p>Obtenez les métadonnées complètes d'un token</p>
            <div class="input-wrapper">
                <span class="input-icon">🔑</span>
                <input type="password" id="token-info" placeholder="Token Discord" />
            </div>
            <button class="btn-vip" onclick="tokenModule.getTokenInfo()">Analyser</button>
        `);
    },

    async getTokenInfo() {
        const token = document.getElementById('token-info').value.trim();
        if (!token) {
            showToast('Token', 'Veuillez entrer un token', 'warning');
            return;
        }

        showLoading('Analyse du token...');

        try {
            const response = await fetch('https://discord.com/api/v10/users/@me', {
                headers: { authorization: token }
            });

            ui.closeModal();

            if (!response.ok) {
                showVipResult('token-display', createEmbed({
                    variant: 'error',
                    title: 'Token Invalide',
                    description: 'Le token fourni n\'est pas valide ou a expiré.',
                    badge: '✕ Invalide',
                    badgeType: 'error'
                }));
                showToast('Token invalide', 'Impossible d\'obtenir les informations', 'error');
                return;
            }

            const data = await response.json();
            const createdAt = getSnowflakeDate(data.id);

            showVipResult('token-display', createEmbed({
                variant: 'default',
                author: { name: data.username, icon: getAvatarUrl(data, 64) },
                title: data.global_name || data.username,
                description: `Compte <strong>@${data.username}</strong>`,
                badge: data.premium_type ? 'Nitro' : 'Standard',
                badgeType: data.premium_type ? 'success' : 'default',
                thumbnail: getAvatarUrl(data, 128),
                fields: [
                    { name: 'Pseudo', value: data.username, inline: true },
                    data.global_name ? { name: 'Nom global', value: data.global_name, inline: true } : null,
                    { name: 'Identifiant', value: data.id },
                    { name: 'Email', value: data.email || 'Non disponible' },
                    { name: 'Email vérifié', value: data.verified ? '✅ Oui' : '❌ Non', inline: true },
                    { name: 'Téléphone', value: data.phone || 'Non disponible', inline: true },
                    { name: 'A2F', value: data.mfa_enabled ? '✅ Activé' : '❌ Désactivé', inline: true },
                    { name: 'Langue', value: data.locale || 'Inconnue', inline: true },
                    { name: 'Nitro', value: data.premium_type ? '✅ Actif' : '❌ Inactif', inline: true },
                    data.clan ? { name: 'Clan', value: data.clan.tag, inline: true } : null,
                    { name: 'Compte créé le', value: createdAt.toLocaleString('fr-FR') }
                ],
                footer: { text: `Nexus VIP • ${new Date().toLocaleString('fr-FR')}` }
            }));

            showToast('Analyse terminée', data.username, 'success');
        } catch (error) {
            ui.closeModal();
            showVipResult('token-display', createEmbed({
                variant: 'error',
                title: 'Erreur',
                description: error.message,
                badge: 'Erreur',
                badgeType: 'error'
            }));
            showToast('Erreur', error.message, 'error');
        } finally {
            hideLoading();
        }
    }
};
