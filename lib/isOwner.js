const settings = require('../settings');
const { isSudo } = require('./index');

// "1234:5@s.whatsapp.net" -> "1234"
const numberOf = (jid) => (jid || '').split('@')[0].split(':')[0];

async function isOwnerOrSudo(senderId, sock = null, chatId = null) {
    const ownerNumber = numberOf(settings.ownerNumber);
    const isLid = senderId.endsWith('@lid');
    const senderNumber = numberOf(senderId);

    // Exact phone number match
    if (!isLid && ownerNumber && senderNumber === ownerNumber) {
        return true;
    }

    // In groups WhatsApp may identify the sender by LID instead of phone number
    if (isLid && sock && chatId && chatId.endsWith('@g.us')) {
        // Owner uses the same account as the bot
        if (senderNumber && senderNumber === numberOf(sock.user?.lid)) {
            return true;
        }

        try {
            const metadata = await sock.groupMetadata(chatId);
            // Find the SENDER's own entry, never just any entry matching the owner
            const sender = (metadata.participants || []).find(p =>
                [p.id, p.lid].some(j => j && j.endsWith('@lid') && numberOf(j) === senderNumber)
            );
            const phoneJids = sender ? [sender.phoneNumber, sender.id] : [];
            if (ownerNumber && phoneJids.some(j => j && !j.endsWith('@lid') && numberOf(j) === ownerNumber)) {
                return true;
            }
        } catch (e) {
            console.error('❌ [isOwner] Error checking participant data:', e);
        }
    }

    // Check sudo status
    try {
        return await isSudo(senderId);
    } catch (e) {
        console.error('❌ [isOwner] Error checking sudo:', e);
        return false;
    }
}

module.exports = isOwnerOrSudo;