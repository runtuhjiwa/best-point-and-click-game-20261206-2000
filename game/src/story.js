// The story: one stormy night in the lighthouse keeper's cottage. Wren's
// great lamp has gone out and the ship Meridian is coming in blind. The
// puzzle is a short chain told by the story, not by combining everything
// with everything: talk to Wren, find the key under the sleeping cat, unlock
// the desk, take the oil can, light the lamp. Wren remembers what you did —
// her lines change as the night goes on.

export const PHASES = {
  INTRO: 'intro',
  KEY: 'key',
  DRAWER: 'drawer',
  OIL: 'oil',
  LIT: 'lit',
  WON: 'won',
};

// Hotspots, in canvas coordinates (the room is drawn 1280x720). The glow
// rings in scene.js use these same shapes, so what glows is what clicks.
export const HOTSPOTS = [
  { id: 'wren', shape: 'ellipse', x: 330, y: 465, rx: 58, ry: 92, pulse: 0.0 },
  { id: 'fireplace', shape: 'ellipse', x: 164, y: 430, rx: 132, ry: 100, pulse: 1.3 },
  { id: 'rug', shape: 'ellipse', x: 590, y: 540, rx: 185, ry: 42, pulse: 2.1 },
  { id: 'lamp', shape: 'circle', x: 812, y: 408, r: 58, pulse: 3.0 },
  { id: 'teapot', shape: 'circle', x: 948, y: 424, r: 46, pulse: 4.2 },
  { id: 'drawer', shape: 'ellipse', x: 1145, y: 500, rx: 96, ry: 46, pulse: 5.1 },
  { id: 'window', shape: 'circle', x: 1100, y: 205, r: 104, pulse: 6.0 },
];

export function createStory() {
  const state = {
    talked: false,
    keyFound: false,
    drawerOpen: false,
    oilTaken: false,
    lampLit: false,
    won: false,
    catAwake: false,
    clicks: 0,
    startedAt: Date.now(),
    selectedItem: null, // 'key' | 'oil' | null
  };

  function phase() {
    if (state.won || state.lampLit) return PHASES.LIT;
    if (state.oilTaken) return PHASES.OIL;
    if (state.drawerOpen) return PHASES.DRAWER;
    if (state.keyFound) return PHASES.KEY;
    return PHASES.INTRO;
  }

  function objective() {
    switch (phase()) {
      case PHASES.KEY: return 'Unlock the desk drawer with the brass key.';
      case PHASES.DRAWER: return 'Take the oil can from the open drawer.';
      case PHASES.OIL: return 'Light the lamp on the table.';
      case PHASES.LIT: return 'The light is back!';
      default: return 'Relight the great lamp before the ship reaches the rocks.';
    }
  }

  function hotspotLabel(id) {
    switch (id) {
      case 'wren': return 'Talk to Wren';
      case 'fireplace': return 'The fireplace';
      case 'rug': return state.keyFound ? 'The rug' : 'Ember on the rug';
      case 'lamp': return 'The oil lamp';
      case 'teapot': return 'The teapot';
      case 'drawer': return state.drawerOpen ? 'Take the oil can' : 'The desk drawer';
      case 'window': return 'The round window';
      default: return id;
    }
  }

  // Every click returns what the game should show: dialogue lines, a short
  // toast, and whether the lamp just lit (for the win sequence).
  function click(id) {
    state.clicks += 1;
    const lines = [];
    let toast = null;
    let litLamp = false;
    const say = (speaker, text) => lines.push({ speaker, text });

    if (id === 'wren') {
      state.talked = true;
      if (state.lampLit || state.won) {
        say('Wren', 'Look at it burn! The Meridian is turning away. You did that, you know.');
      } else if (state.oilTaken) {
        say('Wren', 'Light the lamp! The Meridian is nearly on the rocks — pour the oil in and strike the flint!');
      } else if (state.drawerOpen) {
        say('Wren', 'The oil can! Take it from the drawer, and light the lamp on the table.');
      } else if (state.keyFound) {
        say('Wren', 'You found it! Ember has been sitting on that key all evening. Now — the desk drawer, quick!');
      } else {
        say('Wren', 'Oh, thank the tides — you\u2019re awake! The storm blew the great lamp out, and the Meridian is coming in blind.');
        say('Wren', 'The oil can is locked in my desk, and I hid the key somewhere warm\u2026 I think. I was in a hurry. Start by looking around — and mind Ember, she naps on the rug.');
      }
    } else if (id === 'rug') {
      if (!state.keyFound) {
        state.keyFound = true;
        state.catAwake = true;
        say('Narrator', 'Ember stretches, yawns enormously, and pads aside — a small brass key was hiding under her all along!');
        toast = 'Picked up: Brass Key';
      } else {
        say('Narrator', 'Ember watches you with one lazy eye. The rug is just a rug now — warm, braided, and key-free.');
      }
    } else if (id === 'drawer') {
      if (state.oilTaken) {
        say('Narrator', 'The drawer hangs open, empty now. Just Wren\u2019s old letters and a dried-out inkwell.');
      } else if (state.drawerOpen) {
        state.oilTaken = true;
        say('Narrator', 'You take the oil can. It\u2019s heavy, and it sloshes — still half full. Just enough.');
        toast = 'Picked up: Oil Can';
      } else if (state.keyFound) {
        state.drawerOpen = true;
        say('Narrator', 'The key turns with a satisfying click. Inside the drawer: the oil can, right where Wren left it.');
        toast = 'The drawer is unlocked!';
      } else {
        say('Narrator', 'Locked tight. The keyhole is small and brass — a small brass key would fit.');
      }
    } else if (id === 'lamp') {
      if (state.lampLit || state.won) {
        say('Narrator', 'The lamp burns steady and gold, its beam sweeping the storm. Beautiful.');
      } else if (state.oilTaken) {
        state.lampLit = true;
        litLamp = true;
        say('Narrator', 'You pour the oil in, strike the flint, and — the flame catches! Gold light floods the room.');
      } else {
        say('Narrator', 'The lamp is dry as a bone. It needs oil — and Wren\u2019s oil can is locked in the desk.');
      }
    } else if (id === 'fireplace') {
      say('Narrator', 'The fire crackles, warm and steady. Somewhere above it, the kettle hangs — long gone cold.');
    } else if (id === 'teapot') {
      say('Narrator', 'Still warm. Wren\u2019s third cup tonight, by the look of it. She brews it strong when the sea gets loud.');
    } else if (id === 'window') {
      if (state.lampLit || state.won) {
        say('Narrator', 'The beam sweeps the sea, and the Meridian is turning away from the rocks. Safe.');
      } else {
        say('Narrator', 'Rain hammers the glass. Out on the black water, the Meridian\u2019s running lights creep closer to the rocks. Hurry.');
      }
    }
    return { lines, toast, litLamp };
  }

  /** Using a selected inventory item on a hotspot. */
  function useItemOn(item, hotspotId) {
    const lines = [];
    let toast = null;
    let litLamp = false;
    const say = (speaker, text) => lines.push({ speaker, text });
    if (item === 'key' && hotspotId === 'drawer' && !state.drawerOpen && !state.oilTaken) {
      return click('drawer');
    }
    if (item === 'oil' && hotspotId === 'lamp' && !state.lampLit) {
      return click('lamp');
    }
    if (item === 'key' && hotspotId === 'drawer') {
      say('Narrator', 'The drawer is already open — the key did its job.');
    } else if (item === 'oil' && hotspotId === 'lamp') {
      say('Narrator', 'The lamp is already burning. No more oil needed.');
    } else {
      say('Narrator', 'That doesn\u2019t fit here.');
    }
    return { lines, toast, litLamp };
  }

  function win() {
    state.won = true;
  }

  function elapsedSeconds() {
    return Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  }

  return { state, phase, objective, hotspotLabel, click, useItemOn, win, elapsedSeconds };
}
