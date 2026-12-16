// A PvP casualty belongs to its current autonomous party until resurrection
// or a full wipe. The release is retained for every casualty so restarting
// the first member cannot strand the remaining corpses behind a living ally.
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

module.exports = { matches, pending, noteDeath, townRecoveryAllowed, releaseColdWipe };
