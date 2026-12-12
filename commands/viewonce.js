const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

// .vv saves a view-once photo or video to the linked account's "Message yourself" chat.
// The chat it came from is always told, before the copy is saved.
async function viewonceCommand(sock, chatId, message) {
    // Only the linked account can save, because the copy goes to its private chat
    if (!message.key.fromMe) {
        await sock.sendMessage(chatId, { text: '❌ Only the owner can use .vv' }, { quoted: message });
        return;
    }

    const context = message.message?.extendedTextMessage?.contextInfo;
    const quoted = context?.quotedMessage;
    const type = quoted?.imageMessage?.viewOnce ? 'image' : quoted?.videoMessage?.viewOnce ? 'video' : null;

    if (!type) {
        await sock.sendMessage(chatId, { text: '❌ Please reply to a view-once image or video.' }, { quoted: message });
        return;
    }

    const media = quoted[`${type}Message`];
    let buffer;
    try {
        const stream = await downloadContentFromMessage(media, type);
        const chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        buffer = Buffer.concat(chunks);
    } catch (error) {
        console.error('.vv download failed:', error);
        await sock.sendMessage(chatId, { text: `❌ Could not download this view-once: ${error.message}` }, { quoted: message });
        return;
    }

    // Tell the sender. If this fails, the error stops the save.
    const sender = context.participant;
    const isGroup = chatId.endsWith('@g.us');
    const label = type === 'image' ? 'photo' : 'video';
    await sock.sendMessage(chatId, {
        text: `👀 ${isGroup && sender ? `@${sender.split('@')[0]} ` : ''}I am saving a copy of your view-once ${label}.`,
        mentions: isGroup && sender ? [sender] : []
    }, { quoted: message });

    const self = sock.user.id.split(':')[0].split('@')[0] + '@s.whatsapp.net';
    await sock.sendMessage(self, { [type]: buffer, caption: media.caption || '' });
}

module.exports = viewonceCommand;
