function log(message, type = 'info') {
    const output = document.getElementById('output');
    if (!output) return;

    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ', tool: '⚙' };
    const time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const logEntry = document.createElement('div');
    logEntry.className = `log-entry log-entry-${type}`;
    logEntry.innerHTML = `
        <div class="log-entry-icon">${icons[type] || 'ℹ'}</div>
        <div class="log-entry-body">
            <div class="log-entry-message">${message}</div>
            <div class="log-entry-time">${time}</div>
        </div>
    `;

    const empty = output.querySelector('.output-empty');
    if (empty) empty.remove();

    output.appendChild(logEntry);
    output.scrollTop = output.scrollHeight;
    output.closest('.output-section')?.classList.add('has-logs');

    if (typeof vip !== 'undefined') {
        vip.addActivity(message, type === 'error' ? 'error' : type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'tool');
        if (type === 'success') vip.addXP(2);
    }
}

function showToast(title, message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ'}</span>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function showLoading(text = 'Chargement...') {
    const overlay = document.getElementById('loading-overlay');
    if (!overlay) return;
    overlay.querySelector('.loading-text').textContent = text;
    overlay.classList.add('active');
}

function hideLoading() {
    document.getElementById('loading-overlay')?.classList.remove('active');
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function clearOutput() {
    const output = document.getElementById('output');
    if (output) {
        output.innerHTML = '<div class="output-empty">Aucune activité pour le moment</div>';
    }
    document.querySelector('.output-section')?.classList.remove('has-logs');
}

function showVipResult(containerId, element) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    container.appendChild(element);
    container.classList.add('has-result');
}

function renderVipResult(options = {}) {
    const card = document.createElement('div');
    card.className = `vip-result-card vip-result-${options.variant || 'info'}`;

    const header = document.createElement('div');
    header.className = 'vip-result-header';

    if (options.avatar) {
        const img = document.createElement('img');
        img.className = 'vip-result-avatar';
        img.src = options.avatar;
        img.alt = '';
        header.appendChild(img);
    } else if (options.icon) {
        const iconEl = document.createElement('div');
        iconEl.className = 'vip-result-icon';
        iconEl.textContent = options.icon;
        header.appendChild(iconEl);
    }

    const meta = document.createElement('div');
    meta.className = 'vip-result-meta';
    if (options.title) {
        const title = document.createElement('h3');
        title.className = 'vip-result-title';
        title.textContent = options.title;
        meta.appendChild(title);
    }
    if (options.subtitle) {
        const subtitle = document.createElement('p');
        subtitle.className = 'vip-result-subtitle';
        subtitle.textContent = options.subtitle;
        meta.appendChild(subtitle);
    }
    header.appendChild(meta);

    if (options.badge) {
        const badge = document.createElement('span');
        badge.className = `vip-result-badge vip-badge-${options.badgeType || 'default'}`;
        badge.textContent = options.badge;
        header.appendChild(badge);
    }

    card.appendChild(header);

    if (options.fields && options.fields.length) {
        const grid = document.createElement('div');
        grid.className = 'vip-result-grid';
        options.fields.filter(f => f).forEach(field => {
            const fieldEl = document.createElement('div');
            fieldEl.className = 'vip-result-field';
            fieldEl.innerHTML = `
                <span class="vip-field-label">${field.name}</span>
                <span class="vip-field-value">${field.value}</span>
            `;
            grid.appendChild(fieldEl);
        });
        card.appendChild(grid);
    }

    if (options.footer) {
        const footer = document.createElement('div');
        footer.className = 'vip-result-footer';
        footer.textContent = options.footer;
        card.appendChild(footer);
    }

    return card;
}

function renderVipError(containerId, message, title = 'Erreur') {
    showVipResult(containerId, renderVipResult({
        variant: 'error',
        icon: '✕',
        title,
        subtitle: message,
        badge: 'Échec',
        badgeType: 'error'
    }));
    showToast(title, message, 'error');
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId)?.classList.add('active');
}

function getAvatarUrl(user, size = 128) {
    if (user.avatar) {
        const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
        return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
    }
    const index = user.discriminator ? parseInt(user.discriminator) % 5 : 0;
    return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleString('fr-FR');
}

function getSnowflakeDate(id) {
    return new Date(parseInt(id) / 4194304 + 1420070400000);
}

const EMBED_VARIANTS = {
    default: '#c9a962',
    success: '#4ade80',
    error: '#f87171',
    warning: '#fbbf24',
    info: '#60a5fa'
};

function createEmbed(options = {}) {
    const variant = options.variant || 'default';
    const accentColor = options.color || EMBED_VARIANTS[variant] || EMBED_VARIANTS.default;

    const embed = document.createElement('div');
    embed.className = `embed embed-vip embed-${variant}`;

    const accent = document.createElement('div');
    accent.className = 'embed-accent';
    accent.style.background = `linear-gradient(180deg, ${accentColor}, ${accentColor}88)`;
    embed.appendChild(accent);

    const inner = document.createElement('div');
    inner.className = 'embed-inner';

    const hasTop = options.author || options.thumbnail || options.badge;
    if (hasTop) {
        const top = document.createElement('div');
        top.className = 'embed-top';

        if (options.author) {
            const author = document.createElement('div');
            author.className = 'embed-author';
            if (options.author.icon) {
                const icon = document.createElement('img');
                icon.src = options.author.icon;
                icon.alt = '';
                author.appendChild(icon);
            }
            const name = document.createElement('span');
            name.className = 'embed-author-name';
            name.textContent = options.author.name;
            author.appendChild(name);
            top.appendChild(author);
        }

        if (options.badge) {
            const badge = document.createElement('span');
            badge.className = `embed-badge embed-badge-${options.badgeType || variant}`;
            badge.textContent = options.badge;
            top.appendChild(badge);
        }

        if (options.thumbnail) {
            const thumb = document.createElement('div');
            thumb.className = 'embed-thumbnail';
            const img = document.createElement('img');
            img.src = options.thumbnail;
            img.alt = '';
            thumb.appendChild(img);
            top.appendChild(thumb);
        }

        inner.appendChild(top);
    }

    const body = document.createElement('div');
    body.className = 'embed-body';

    if (options.title) {
        const title = document.createElement('div');
        title.className = 'embed-title';
        if (options.url) {
            const link = document.createElement('a');
            link.href = options.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = options.title;
            title.appendChild(link);
        } else {
            title.textContent = options.title;
        }
        body.appendChild(title);
    }

    if (options.description) {
        const desc = document.createElement('div');
        desc.className = 'embed-description';
        desc.innerHTML = options.description;
        body.appendChild(desc);
    }

    if (options.fields?.length) {
        const fieldsGrid = document.createElement('div');
        fieldsGrid.className = 'embed-fields-grid';
        options.fields.filter(f => f).forEach(field => {
            const fieldDiv = document.createElement('div');
            fieldDiv.className = `embed-field${field.inline ? ' embed-field-inline' : ''}`;

            const fieldName = document.createElement('div');
            fieldName.className = 'embed-field-name';
            fieldName.textContent = field.name;
            fieldDiv.appendChild(fieldName);

            const fieldValue = document.createElement('div');
            fieldValue.className = 'embed-field-value';
            fieldValue.innerHTML = field.value;
            fieldDiv.appendChild(fieldValue);

            fieldsGrid.appendChild(fieldDiv);
        });
        body.appendChild(fieldsGrid);
    }

    if (options.image) {
        const imageWrap = document.createElement('div');
        imageWrap.className = 'embed-image';
        const img = document.createElement('img');
        img.src = options.image;
        img.alt = '';
        img.loading = 'lazy';
        imageWrap.appendChild(img);
        body.appendChild(imageWrap);
    }

    inner.appendChild(body);

    if (options.footer) {
        const footer = document.createElement('div');
        footer.className = 'embed-footer';
        if (options.footer.icon) {
            const icon = document.createElement('img');
            icon.src = options.footer.icon;
            icon.alt = '';
            footer.appendChild(icon);
        }
        const text = document.createElement('span');
        text.className = 'embed-footer-text';
        text.textContent = options.footer.text;
        footer.appendChild(text);
        inner.appendChild(footer);
    }

    embed.appendChild(inner);
    return embed;
}
