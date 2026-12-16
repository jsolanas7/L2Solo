const assert = require('node:assert/strict');
require('../src/Global');
const Speak = invoke('GameServer/Network/Request/Speak');
const bots = invoke('GameServer/Bot/BotManager');
const population = invoke('GameServer/Bot/Population/PopulationService');
const generics = invoke(path.actor);
const messages = [], moves = [];
const session = { actor: { isDead: () => false, fetchHead: () => 42 }, dataSendToMe: packet => messages.push(packet) };
const send = text => Speak.consume(session, { kind: 0, text });
const settle = () => new Promise(resolve => setImmediate(resolve));
const bot = (name, x) => ({ actor: { fetchName: () => name, fetchLocX: () => x, fetchLocY: () => 2, fetchLocZ: () => -3 } });

async function run() {
    bots.sessions = [bot('Alice', 1)];
    generics.teleportTo = (s, actor, coords) => moves.push(coords);
    population.requestActivation = async name => {
        if (name === 'Bob') {
            bots.sessions.push(bot('Bob', 5));
            return { ok: true, session: bots.sessions[0] };
        }
        return { ok: false, reason: 'missing_state' };
    };
    send('.GoToBot alice');
    assert.deepEqual(moves, [{ locX: 1, locY: 2, locZ: -3, head: 42 }]);
    send('.gotobot Bob');
    await settle();
    assert.equal(moves[1].locX, 5);
    send('.gotobot');
    send('.gotobot Missing');
    await settle();
    assert.equal(messages.length, 2);
    assert.equal(moves.length, 2);
    bots.sessions.pop();
    send('.gotobot Bob');
    send('.gotobot Alice');
    await settle();
    assert.equal(moves.length, 3);
    assert.equal(moves[2].locX, 1);
    console.log('GoToBot chat checks passed');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
