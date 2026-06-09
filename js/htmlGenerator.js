const htmlGenerator = {
    generateDiscordHTML(messages, channel) {
        const channelName = channel.name || 'Conversation privée';
        const serverName = channel.guild_id ? 'Serveur Discord' : 'Messages privés';

        return `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${channelName} — Nexus VIP Export</title>
    <style>${this.getDiscordCSS()}</style>
</head>
<body>
    <div class="export-container">
        <header class="export-header">
            <div class="export-brand">
                <svg class="export-logo" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="gold" x1="10" y1="8" x2="110" y2="112">
                            <stop stop-color="#F0E2B8"/><stop offset="0.45" stop-color="#C9A962"/><stop offset="1" stop-color="#8A6F32"/>
                        </linearGradient>
                    </defs>
                    <rect x="4" y="4" width="112" height="112" rx="30" fill="#0f0f14" stroke="url(#gold)" stroke-width="2.5"/>
                    <path d="M42 34 L42 86 M42 34 L78 86 M78 34 L78 86" stroke="url(#gold)" stroke-width="7" stroke-linecap="round"/>
                </svg>
                <div>
                    <h1># ${channelName}</h1>
                    <p>${serverName} • ${messages.length} messages</p>
                </div>
            </div>
            <div class="export-meta">Exporté par Nexus VIP • ${new Date().toLocaleString('fr-FR')}</div>
        </header>
        <main class="messages-container">
            ${messages.map(msg => this.generateMessageHTML(msg)).join('')}
        </main>
    </div>
</body>
</html>`;
    },

    generateMessageHTML(message) {
        const avatar = message.author.avatar
            ? `https://cdn.discordapp.com/avatars/${message.author.id}/${message.author.avatar}.png?size=64`
            : `https://cdn.discordapp.com/embed/avatars/${(message.author.discriminator || 0) % 5}.png`;

        const displayName = message.author.global_name || message.author.username;
        const username = message.author.username;
        const timestamp = this.formatTimestamp(message.timestamp);
        const content = this.formatMessageContent(message.content);
        const attachments = this.formatAttachments(message.attachments);
        const embeds = this.formatEmbeds(message.embeds);

        return `
        <article class="message">
            <img class="message-avatar" src="${avatar}" alt="${displayName}">
            <div class="message-content">
                <header class="message-header">
                    <span class="message-author">${displayName}</span>
                    <span class="message-username">@${username}</span>
                    <time class="message-timestamp">${timestamp}</time>
                </header>
                ${content ? `<div class="message-text">${content}</div>` : ''}
                ${attachments}
                ${embeds}
            </div>
        </article>`;
    },

    formatMessageContent(content) {
        if (!content) return '';

        return content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/__(.*?)__/g, '<u>$1</u>')
            .replace(/~~(.*?)~~/g, '<del>$1</del>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
            .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
            .replace(/\n/g, '<br>');
    },

    formatAttachments(attachments) {
        if (!attachments || attachments.length === 0) return '';

        return `<div class="attachments">
            ${attachments.map(attachment => {
                const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(attachment.url);
                if (isImage) {
                    return `<figure class="attachment-image">
                        <img src="${attachment.url}" alt="${attachment.filename}" onclick="window.open('${attachment.url}', '_blank')">
                    </figure>`;
                }
                return `<div class="attachment-file">
                    <a href="${attachment.url}" target="_blank" rel="noopener">📎 ${attachment.filename}</a>
                </div>`;
            }).join('')}
        </div>`;
    },

    formatEmbeds(embeds) {
        if (!embeds || embeds.length === 0) return '';

        return embeds.map(embed => {
            const color = embed.color ? `#${embed.color.toString(16).padStart(6, '0')}` : '#c9a962';
            const fields = embed.fields?.length
                ? `<div class="embed-fields">${embed.fields.map(field =>
                    `<div class="embed-field${field.inline ? ' inline' : ''}">
                        <div class="embed-field-name">${field.name}</div>
                        <div class="embed-field-value">${this.formatMessageContent(field.value)}</div>
                    </div>`
                ).join('')}</div>`
                : '';

            return `<div class="embed">
                <div class="embed-accent" style="background:linear-gradient(180deg,${color},${color}66)"></div>
                <div class="embed-inner">
                    ${embed.author ? `<div class="embed-top">
                        <div class="embed-author">
                            ${embed.author.icon_url ? `<img src="${embed.author.icon_url}" alt="">` : ''}
                            <span>${embed.author.name}</span>
                        </div>
                        ${embed.thumbnail ? `<div class="embed-thumbnail"><img src="${embed.thumbnail.url}" alt=""></div>` : ''}
                    </div>` : embed.thumbnail ? `<div class="embed-top"><div class="embed-thumbnail"><img src="${embed.thumbnail.url}" alt=""></div></div>` : ''}
                    <div class="embed-body">
                        ${embed.title ? `<div class="embed-title">${embed.url ? `<a href="${embed.url}" target="_blank" rel="noopener">${embed.title}</a>` : embed.title}</div>` : ''}
                        ${embed.description ? `<div class="embed-description">${this.formatMessageContent(embed.description)}</div>` : ''}
                        ${fields}
                        ${embed.image ? `<div class="embed-image"><img src="${embed.image.url}" alt="" onclick="window.open('${embed.image.url}','_blank')"></div>` : ''}
                    </div>
                    ${embed.footer ? `<div class="embed-footer">
                        ${embed.footer.icon_url ? `<img src="${embed.footer.icon_url}" alt="">` : ''}
                        <span>${embed.footer.text}</span>
                    </div>` : ''}
                </div>
            </div>`;
        }).join('');
    },

    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();

        if (isToday) {
            return `Aujourd'hui à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
        }
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    },

    getDiscordCSS() {
        return `* { margin: 0; padding: 0; box-sizing: border-box; }
body {
    font-family: 'Segoe UI', system-ui, sans-serif;
    background: radial-gradient(ellipse at 20% 0%, rgba(201,169,98,0.06) 0%, transparent 50%), #08080c;
    color: #f5f3ef;
    line-height: 1.5;
}
.export-container { max-width: 960px; margin: 0 auto; padding: 24px 20px 48px; }
.export-header {
    background: rgba(22,22,30,0.9);
    border: 1px solid rgba(201,169,98,0.2);
    border-radius: 20px;
    padding: 24px 28px;
    margin-bottom: 28px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
}
.export-brand { display: flex; align-items: center; gap: 18px; margin-bottom: 12px; }
.export-logo { width: 52px; height: 52px; flex-shrink: 0; filter: drop-shadow(0 4px 12px rgba(201,169,98,0.3)); }
.export-header h1 { font-size: 1.5rem; font-weight: 700; color: #e8d5a3; margin-bottom: 4px; }
.export-header p { font-size: 0.88rem; color: #a8a5a0; }
.export-meta { font-size: 0.75rem; color: #6b6860; letter-spacing: 0.5px; }
.messages-container { display: flex; flex-direction: column; gap: 6px; }
.message {
    display: flex; gap: 16px; padding: 14px 18px;
    border-radius: 14px; transition: background 0.2s;
}
.message:hover { background: rgba(201,169,98,0.04); }
.message-avatar {
    width: 42px; height: 42px; border-radius: 50%;
    border: 2px solid rgba(201,169,98,0.35); object-fit: cover; flex-shrink: 0;
}
.message-content { flex: 1; min-width: 0; }
.message-header { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
.message-author { font-weight: 600; color: #f5f3ef; }
.message-username { font-size: 0.78rem; color: #6b6860; }
.message-timestamp { font-size: 0.72rem; color: #6b6860; margin-left: auto; }
.message-text { color: #d4d0c8; word-wrap: break-word; line-height: 1.55; }
.message-text strong { color: #fff; }
.message-text code { background: #16161e; padding: 2px 6px; border-radius: 4px; font-size: 0.88em; border: 1px solid rgba(201,169,98,0.15); }
.message-text pre { background: #16161e; border: 1px solid rgba(201,169,98,0.15); border-radius: 8px; padding: 12px; margin: 8px 0; overflow-x: auto; }
.message-text pre code { background: none; border: none; padding: 0; }
.message-text a { color: #c9a962; text-decoration: none; }
.message-text a:hover { text-decoration: underline; }
.attachments { margin-top: 10px; }
.attachment-image img {
    max-width: 420px; max-height: 320px; border-radius: 12px;
    border: 1px solid rgba(201,169,98,0.2); cursor: pointer;
}
.attachment-file {
    display: inline-block; background: #16161e;
    border: 1px solid rgba(201,169,98,0.15); border-radius: 10px;
    padding: 10px 14px; margin: 4px 0;
}
.attachment-file a { color: #c9a962; text-decoration: none; }

/* Embeds VIP Export */
.embed {
    display: flex; background: rgba(22,22,30,0.85);
    border: 1px solid rgba(201,169,98,0.18); border-radius: 16px;
    margin: 12px 0; max-width: 560px; overflow: hidden;
    box-shadow: 0 4px 20px rgba(0,0,0,0.35);
}
.embed-accent { width: 4px; flex-shrink: 0; background: linear-gradient(180deg,#c9a962,#a68b4b); }
.embed-inner { flex: 1; padding: 16px 18px; min-width: 0; }
.embed-top {
    display: flex; align-items: flex-start; gap: 12px;
    margin-bottom: 12px; padding-bottom: 12px;
    border-bottom: 1px solid rgba(201,169,98,0.12);
}
.embed-author { display: flex; align-items: center; gap: 10px; flex: 1; font-size: 0.82rem; font-weight: 600; }
.embed-author img { width: 28px; height: 28px; border-radius: 50%; border: 2px solid rgba(201,169,98,0.4); }
.embed-thumbnail { margin-left: auto; flex-shrink: 0; }
.embed-thumbnail img { width: 68px; height: 68px; border-radius: 10px; object-fit: cover; border: 1px solid rgba(201,169,98,0.2); }
.embed-title { font-size: 1rem; font-weight: 700; color: #e8d5a3; margin-bottom: 8px; }
.embed-title a { color: #e8d5a3; text-decoration: none; }
.embed-title a:hover { text-decoration: underline; }
.embed-description { font-size: 0.86rem; color: #a8a5a0; line-height: 1.6; margin-bottom: 12px; }
.embed-fields {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 1px; background: rgba(201,169,98,0.1);
    border: 1px solid rgba(201,169,98,0.12); border-radius: 10px;
    overflow: hidden; margin-bottom: 10px;
}
.embed-field { background: #0f0f14; padding: 10px 12px; }
.embed-field.inline { grid-column: span 1; }
.embed-field-name {
    font-size: 0.62rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.8px; color: #c9a962; margin-bottom: 4px;
}
.embed-field-value { font-size: 0.82rem; color: #d4d0c8; line-height: 1.4; word-break: break-word; }
.embed-image { border-radius: 10px; overflow: hidden; border: 1px solid rgba(201,169,98,0.15); margin-top: 4px; }
.embed-image img { display: block; max-width: 100%; max-height: 280px; width: 100%; object-fit: cover; cursor: pointer; }
.embed-footer {
    display: flex; align-items: center; gap: 8px;
    margin-top: 12px; padding-top: 12px;
    border-top: 1px solid rgba(201,169,98,0.12);
    font-size: 0.72rem; color: #6b6860;
}
.embed-footer img { width: 16px; height: 16px; border-radius: 50%; }

@media (max-width: 768px) {
    .export-container { padding: 16px 12px 32px; }
    .export-header { padding: 18px 20px; }
    .message { padding: 12px 14px; }
    .embed-fields { grid-template-columns: 1fr; }
    .attachment-image img { max-width: 100%; }
}`;
    }
};
