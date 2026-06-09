const infoModule = {
    _setActiveFilter(type) {
        document.querySelectorAll('#tab-info .filter-chip').forEach(chip => chip.classList.remove('active'));
        const map = { user: 0, server: 1, invite: 2 };
        const chips = document.querySelectorAll('#tab-info .filter-chip');
        if (chips[map[type]]) chips[map[type]].classList.add('active');
    },

    _showResult(embed) {
        const container = document.getElementById('info-display');
        if (!container) return;
        container.innerHTML = '';
        container.appendChild(embed);
        container.classList.add('has-result');
    },

    async getUserInfo() {
        const userId = document.getElementById('info-search-id').value.trim();
        if (!userId) {
            showToast('Recherche', 'Veuillez entrer un ID d\'utilisateur', 'warning');
            return;
        }

        this._setActiveFilter('user');
        showLoading('Recherche de l\'utilisateur...');

        try {
            const user = await discordFetch(`/users/${userId}`);
            const createdAt = getSnowflakeDate(user.id);
            const daysSinceCreation = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

            this._showResult(createEmbed({
                variant: 'default',
                author: {
                    name: `${user.username}${user.discriminator !== '0' ? '#' + user.discriminator : ''}`,
                    icon: getAvatarUrl(user, 96)
                },
                title: user.global_name || user.username,
                badge: user.bot ? 'Bot' : 'Utilisateur',
                badgeType: user.bot ? 'warning' : 'success',
                thumbnail: getAvatarUrl(user, 128),
                fields: [
                    { name: 'Nom d\'utilisateur', value: user.username },
                    user.global_name ? { name: 'Nom d\'affichage', value: user.global_name } : null,
                    { name: 'Identifiant', value: user.id, inline: true },
                    { name: 'Type de compte', value: user.bot ? '🤖 Bot' : '👤 Utilisateur', inline: true },
                    { name: 'Création du compte', value: createdAt.toLocaleString('fr-FR') },
                    { name: 'Ancienneté', value: `${daysSinceCreation} jours`, inline: true },
                    { name: 'Avatar', value: user.avatar ? '✅ Oui' : '❌ Non', inline: true },
                    { name: 'Bannière', value: user.banner ? '✅ Oui' : '❌ Non', inline: true }
                ],
                footer: { text: `Nexus VIP • ${new Date().toLocaleString('fr-FR')}` }
            }));

            showToast('Utilisateur trouvé', user.username, 'success');
            if (typeof vip !== 'undefined') { vip.addXP(5); vip.unlockBadge('explorer'); }
        } catch (error) {
            this._showResult(createEmbed({
                variant: 'error',
                title: 'Utilisateur introuvable',
                description: error.message,
                badge: 'Erreur',
                badgeType: 'error'
            }));
            showToast('Erreur', error.message, 'error');
        } finally {
            hideLoading();
        }
    },

    async getServerInfo() {
        const serverId = document.getElementById('info-search-id').value.trim();
        if (!serverId) {
            showToast('Recherche', 'Veuillez entrer un ID de serveur', 'warning');
            return;
        }

        this._setActiveFilter('server');
        showLoading('Recherche du serveur...');

        try {
            const guild = await discordFetch(`/guilds/${serverId}?with_counts=true`);
            const createdAt = getSnowflakeDate(guild.id);
            const daysSinceCreation = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
            const iconUrl = guild.icon
                ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`
                : null;
            const boostLevels = ['Aucun', 'Niveau 1', 'Niveau 2', 'Niveau 3'];

            this._showResult(createEmbed({
                variant: 'default',
                author: { name: guild.name, icon: iconUrl },
                title: guild.name,
                description: guild.description || null,
                badge: boostLevels[guild.premium_tier] || 'Serveur',
                badgeType: guild.premium_tier > 0 ? 'success' : 'default',
                thumbnail: iconUrl,
                fields: [
                    { name: 'Identifiant', value: guild.id, inline: true },
                    { name: 'Propriétaire', value: guild.owner_id, inline: true },
                    { name: 'Membres', value: (guild.approximate_member_count || 0).toLocaleString(), inline: true },
                    { name: 'En ligne', value: (guild.approximate_presence_count || 0).toLocaleString(), inline: true },
                    { name: 'Boosts', value: (guild.premium_subscription_count || 0).toString(), inline: true },
                    { name: 'Création', value: createdAt.toLocaleString('fr-FR') },
                    { name: 'Ancienneté', value: `${daysSinceCreation} jours`, inline: true },
                    guild.vanity_url_code ? { name: 'URL personnalisée', value: `discord.gg/${guild.vanity_url_code}` } : null
                ],
                footer: { text: `Nexus VIP • Serveur analysé` }
            }));

            showToast('Serveur trouvé', guild.name, 'success');
            if (typeof vip !== 'undefined') { vip.addXP(5); vip.unlockBadge('explorer'); }
        } catch (error) {
            this._showResult(createEmbed({
                variant: 'error',
                title: 'Serveur introuvable',
                description: error.message,
                badge: 'Erreur',
                badgeType: 'error'
            }));
            showToast('Erreur', error.message, 'error');
        } finally {
            hideLoading();
        }
    },

    async getInviteInfo() {
        const inviteCode = document.getElementById('info-search-id').value.trim().split('/').pop();
        if (!inviteCode) {
            showToast('Recherche', 'Veuillez entrer un code d\'invitation', 'warning');
            return;
        }

        this._setActiveFilter('invite');
        showLoading('Analyse de l\'invitation...');

        try {
            const invite = await discordFetch(`/invites/${inviteCode}?with_counts=true&with_expiration=true`);
            const iconUrl = invite.guild?.icon
                ? `https://cdn.discordapp.com/icons/${invite.guild.id}/${invite.guild.icon}.png?size=128`
                : null;
            const channelTypes = {
                0: 'Salon textuel', 1: 'DM', 2: 'Salon vocal', 3: 'Groupe',
                4: 'Catégorie', 5: 'Annonce', 13: 'Conférence', 15: 'Forum'
            };

            this._showResult(createEmbed({
                variant: 'info',
                author: { name: invite.guild?.name || 'Invitation', icon: iconUrl },
                title: `Invitation — ${invite.code}`,
                description: `Lien : <strong>discord.gg/${invite.code}</strong>`,
                badge: 'Invitation',
                badgeType: 'info',
                thumbnail: iconUrl,
                fields: [
                    invite.guild ? { name: 'Serveur', value: invite.guild.name, inline: true } : null,
                    invite.guild ? { name: 'ID serveur', value: invite.guild.id, inline: true } : null,
                    { name: 'Salon', value: `#${invite.channel.name}`, inline: true },
                    { name: 'Type', value: channelTypes[invite.channel.type] || 'Inconnu', inline: true },
                    invite.inviter ? { name: 'Créé par', value: invite.inviter.username, inline: true } : null,
                    { name: 'Membres', value: (invite.approximate_member_count || 0).toLocaleString(), inline: true },
                    { name: 'En ligne', value: (invite.approximate_presence_count || 0).toLocaleString(), inline: true },
                    { name: 'Expiration', value: invite.expires_at ? new Date(invite.expires_at).toLocaleString('fr-FR') : 'Jamais' },
                    invite.guild?.vanity_url_code ? { name: 'URL personnalisée', value: `discord.gg/${invite.guild.vanity_url_code}` } : null
                ],
                footer: { text: `Nexus VIP • Code ${invite.code}` }
            }));

            showToast('Invitation trouvée', invite.guild?.name || invite.code, 'success');
            if (typeof vip !== 'undefined') { vip.addXP(5); vip.unlockBadge('explorer'); }
        } catch (error) {
            this._showResult(createEmbed({
                variant: 'error',
                title: 'Invitation invalide',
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
