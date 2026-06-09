const webhookModule = {
    _parseWebhookUrl(url) {
        const match = url.match(/webhooks\/(\d+)\/([\w-]+)/);
        return match ? { id: match[1], token: match[2] } : null;
    },

    showCheckerModal() {
        ui.showModal(`
            <h2>✅ Vérification Webhook</h2>
            <p>Vérifiez la validité d'une URL de webhook</p>
            <input type="text" id="webhook-check-url" placeholder="URL du webhook" />
            <button class="btn-vip" onclick="webhookModule.checkWebhook()">Vérifier</button>
        `);
    },

    async checkWebhook() {
        const webhookUrl = document.getElementById('webhook-check-url').value.trim();
        const webhookRegex = /^(https?:\/\/)?(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

        if (!webhookRegex.test(webhookUrl)) {
            showToast('Webhook', 'URL de webhook invalide', 'error');
            return;
        }

        showLoading('Vérification du webhook...');

        try {
            const response = await fetch(webhookUrl);
            ui.closeModal();

            if (response.ok) {
                const data = await response.json();
                const avatar = data.avatar
                    ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png?size=128`
                    : null;

                showVipResult('webhook-display', createEmbed({
                    variant: 'success',
                    author: { name: data.name || 'Webhook', icon: avatar },
                    title: 'Webhook Valide',
                    description: 'Cette URL correspond à un webhook actif.',
                    badge: '✓ Actif',
                    badgeType: 'success',
                    thumbnail: avatar,
                    fields: [
                        { name: 'Nom', value: data.name || '—', inline: true },
                        { name: 'ID', value: data.id, inline: true },
                        { name: 'Salon', value: data.channel_id, inline: true },
                        { name: 'Serveur', value: data.guild_id || '—', inline: true }
                    ],
                    footer: { text: 'Nexus VIP • Webhook vérifié' }
                }));
                log('✅ Webhook valide', 'success');
                showToast('Webhook valide', data.name || 'Webhook actif', 'success');
            } else {
                showVipResult('webhook-display', createEmbed({
                    variant: 'error',
                    title: 'Webhook Invalide',
                    description: 'Cette URL ne correspond pas à un webhook actif.',
                    badge: '✕ Invalide',
                    badgeType: 'error'
                }));
                log('❌ Webhook invalide', 'error');
                showToast('Webhook invalide', 'URL non reconnue', 'error');
            }
        } catch (error) {
            ui.closeModal();
            showVipResult('webhook-display', createEmbed({
                variant: 'error',
                title: 'Erreur',
                description: error.message,
                badge: 'Erreur',
                badgeType: 'error'
            }));
            log(`❌ Erreur: ${error.message}`, 'error');
        } finally {
            hideLoading();
        }
    },

    showInfoModal() {
        ui.showModal(`
            <h2>ℹ️ Informations Webhook</h2>
            <p>Obtenez les détails complets d'un webhook</p>
            <input type="text" id="webhook-info-url" placeholder="URL du webhook" />
            <button class="btn-vip" onclick="webhookModule.getWebhookInfo()">Analyser</button>
        `);
    },

    async getWebhookInfo() {
        const webhookUrl = document.getElementById('webhook-info-url').value.trim();
        const webhookRegex = /^(https?:\/\/)?(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

        if (!webhookRegex.test(webhookUrl)) {
            showToast('Webhook', 'URL de webhook invalide', 'error');
            return;
        }

        showLoading('Analyse du webhook...');

        try {
            const response = await fetch(webhookUrl);
            ui.closeModal();

            if (!response.ok) {
                showVipResult('webhook-display', createEmbed({
                    variant: 'error',
                    title: 'Webhook introuvable',
                    description: 'Le webhook est invalide ou inaccessible.',
                    badge: 'Erreur',
                    badgeType: 'error'
                }));
                log('❌ Webhook invalide', 'error');
                showToast('Webhook introuvable', 'URL invalide', 'error');
                return;
            }

            const data = await response.json();
            const typeNames = { 1: 'Webhook standard', 2: 'Salon suivi', 3: 'Application' };
            const avatar = data.avatar
                ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png?size=128`
                : null;

            showVipResult('webhook-display', createEmbed({
                variant: 'info',
                author: { name: data.name || 'Webhook', icon: avatar },
                title: data.name || 'Webhook',
                description: `Salon <strong>${data.channel_id}</strong>`,
                badge: typeNames[data.type] || 'Webhook',
                badgeType: 'info',
                thumbnail: avatar,
                fields: [
                    { name: 'Identifiant', value: data.id, inline: true },
                    { name: 'ID du salon', value: data.channel_id, inline: true },
                    { name: 'ID du serveur', value: data.guild_id || '—', inline: true },
                    { name: 'Type', value: typeNames[data.type] || 'Webhook', inline: true },
                    { name: 'Application', value: data.application_id || 'Aucune', inline: true },
                    data.user ? { name: 'Créateur', value: data.user.username, inline: true } : null,
                    { name: 'Token', value: data.token ? `${data.token.slice(0, 8)}...` : 'Masqué' }
                ],
                footer: { text: `Nexus VIP • ${new Date().toLocaleString('fr-FR')}` }
            }));

            log('✅ Informations webhook récupérées', 'success');
            showToast('Webhook analysé', data.name, 'success');
        } catch (error) {
            ui.closeModal();
            showVipResult('webhook-display', createEmbed({
                variant: 'error',
                title: 'Erreur',
                description: error.message,
                badge: 'Erreur',
                badgeType: 'error'
            }));
            log(`❌ Erreur: ${error.message}`, 'error');
        } finally {
            hideLoading();
        }
    },

    showDeleteModal() {
        ui.showModal(`
            <h2>🗑️ Supprimer Webhook</h2>
            <p>Suppression définitive d'un webhook</p>
            <input type="text" id="webhook-delete-url" placeholder="URL du webhook" />
            <button onclick="webhookModule.deleteWebhook()" class="danger-btn">Supprimer</button>
        `);
    },

    async deleteWebhook() {
        const webhookUrl = document.getElementById('webhook-delete-url').value.trim();
        const webhookRegex = /^(https?:\/\/)?(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

        if (!webhookRegex.test(webhookUrl)) {
            showToast('Webhook', 'URL de webhook invalide', 'error');
            return;
        }

        if (!confirm('⚠️ Supprimer ce webhook ?')) return;

        try {
            const response = await fetch(webhookUrl, { method: 'DELETE' });
            if (response.ok || response.status === 204) {
                log('✅ Webhook supprimé', 'success');
                showToast('Webhook supprimé', 'Suppression réussie', 'success');
                ui.closeModal();
            } else {
                log('❌ Impossible de supprimer le webhook', 'error');
                showToast('Erreur', 'Suppression impossible', 'error');
            }
        } catch (error) {
            log(`❌ Erreur: ${error.message}`, 'error');
            showToast('Erreur', error.message, 'error');
        }
    },

    showSpammerModal() {
        ui.showModal(`
            <h2>📢 Webhook Spammer</h2>
            <p>Envoi massif via webhook</p>
            <input type="text" id="webhook-spam-url" placeholder="URL du webhook" />
            <textarea id="webhook-spam-content" rows="3" placeholder="Message à envoyer"></textarea>
            <input type="number" id="webhook-spam-count" placeholder="Nombre (max 100)" min="1" max="100" value="10" />
            <button onclick="webhookModule.spamWebhook()" class="danger-btn">Lancer le spam</button>
        `);
    },

    async spamWebhook() {
        const webhookUrl = document.getElementById('webhook-spam-url').value.trim();
        const content = document.getElementById('webhook-spam-content').value.trim();
        const count = parseInt(document.getElementById('webhook-spam-count').value) || 10;

        const webhookRegex = /^(https?:\/\/)?(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

        if (!webhookRegex.test(webhookUrl)) {
            showToast('Webhook', 'URL de webhook invalide', 'error');
            return;
        }

        if (!content) {
            showToast('Spam', 'Veuillez entrer un message', 'warning');
            return;
        }

        ui.closeModal();

        try {
            log(`📢 Début du spam (${count} messages)...`, 'warning');

            for (let i = 0; i < count; i++) {
                fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content })
                }).then(() => log(`✓ Message ${i + 1}/${count} envoyé`, 'success'))
                .catch(() => log(`✗ Erreur message ${i + 1}`, 'error'));
            }

            log(`✅ Spam lancé: ${count} messages`, 'success');
        } catch (error) {
            log(`❌ Erreur: ${error.message}`, 'error');
        }
    },

    showDeleteAllModal() {
        ui.showModal(`
            <h2>🗑️ Supprimer tous les Webhooks</h2>
            <p>Suppression de tous les webhooks d'un salon</p>
            <input type="text" id="webhook-deleteall-channel" placeholder="ID du salon" />
            <button onclick="webhookModule.deleteAllWebhooks()" class="danger-btn">Supprimer tous</button>
        `);
    },

    async deleteAllWebhooks() {
        const channelId = document.getElementById('webhook-deleteall-channel').value.trim();

        if (!channelId) {
            showToast('Webhook', 'Veuillez entrer un ID de salon', 'warning');
            return;
        }

        if (!confirm('⚠️ Supprimer tous les webhooks de ce salon ?')) return;

        ui.closeModal();

        try {
            log('Récupération des webhooks...', 'info');
            const webhooks = await discordFetch(`/channels/${channelId}/webhooks`);

            log(`Suppression de ${webhooks.length} webhooks...`, 'warning');

            webhooks.forEach(webhook => {
                discordFetchNoError(`/webhooks/${webhook.id}/${webhook.token}`, { method: 'DELETE' })
                    .then(() => log(`✓ Webhook supprimé: ${webhook.name}`, 'success'));
            });

            log('✅ Suppression lancée', 'success');
        } catch (error) {
            log(`❌ Erreur: ${error.message}`, 'error');
        }
    }
};
