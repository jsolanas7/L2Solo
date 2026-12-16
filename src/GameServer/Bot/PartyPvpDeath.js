const RETURN_DELAY_MS = 1 * 60 * 1000;

function matches(death, partyId) {
    return !!death && partyId != null && String(death.partyId) === String(partyId);
}

function pending(death, partyId) {
    return matches(death, partyId) && death.released !== true;
}

function noteDeath(session, pvp) {
    const partyId = !session?.partyCompanion && session?.hotBackgroundPartyId;
    session.partyPvpDeath = pvp && partyId ? { partyId, released: false } : null;
}

function townRecoveryAllowed(session, members) {
    const partyId = !session?.partyCompanion && session?.hotBackgroundPartyId;
    if (members.some(member => matches(member.partyPvpDeath, partyId))
        && members.every(member => member.actor.isDead?.() || member.actor.state?.fetchDead?.())) {
        for (const member of members) {
            member.partyPvpDeath = { partyId, released: true };
        }
    }
    return matches(session?.partyPvpDeath, partyId) ? session.partyPvpDeath.released === true : null;
}

function releaseColdWipe(members, partyId) {
    if (!members?.some(member => matches(member.stats?.partyPvpDeath, partyId))
        || members.some(member => Number(member.vitals?.hp) > 0)) return members;
    return members.map(member => ({ ...member, stats: { ...member.stats, partyPvpDeath: { partyId, released: true } } }));
}

module.exports = { RETURN_DELAY_MS, matches, pending, noteDeath, townRecoveryAllowed, releaseColdWipe };
