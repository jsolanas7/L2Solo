async function goToBot(session, name) {
    const actor = session.actor;
    if (!actor) return;
    const request = session.goToBotRequest = (session.goToBotRequest || 0) + 1;
    const current = () => session.actor === actor && session.goToBotRequest === request && actor.fetchIsOnline?.() !== false;
    const tell = message => session.dataSendToMe(invoke('GameServer/Network/Response/SystemMessage').text(message));
    if (!name || /\s/.test(name)) return tell('Usage: .gotobot <name>');
    if (actor.isDead()) return tell('You cannot teleport while dead.');

    try {
        const bots = invoke('GameServer/Bot/BotManager');
        let target = bots.findSessionByName(name);
        if (!target) {
            const population = invoke('GameServer/Bot/Population/PopulationService');
            const result = await population.requestActivation(name, 'manual');
            if (!current()) return;
            // Group activation can return the leader instead of the requested member.
            target = bots.findSessionByName(name);
            if (!target) return tell(result.reason === 'missing_state'
                ? 'Bot not found.' : 'This bot is currently unavailable.');
        }
        const bot = target.actor;
        const coords = { locX: bot.fetchLocX(), locY: bot.fetchLocY(), locZ: bot.fetchLocZ(), head: actor.fetchHead() };
        if (![coords.locX, coords.locY, coords.locZ].every(Number.isFinite)
            || !invoke(path.actor).teleportTo(session, actor, coords)) {
            tell('Cannot teleport to this bot right now.');
        }
    } catch (error) {
        utils.infoWarn('GoToBot', 'Teleport failed: %s', error.message);
        if (current()) tell('Cannot teleport to this bot right now.');
    }
}

module.exports = goToBot;
