// Screenshot staging: ?shot=cover|drawer|lamp|win drops the game straight
// into a state real play reaches, so a screenshot shows the game as it
// genuinely looks — same scene, same rules, just further along the night.
// Every shot shows the inventory strip holding its two objects, a dialogue
// line (except the win shot, which shows the ending), and the glowing
// hotspots. The main loop sets window.__shotReady once two frames are drawn.

export function stageShot(name, story, ui) {
  const s = story.state;
  if (name === 'drawer') {
    s.talked = true;
    s.keyFound = true;
    s.drawerOpen = true;
    s.oilTaken = true;
    s.catAwake = true;
    ui.showDialogue([
      { speaker: 'Narrator', text: 'You take the oil can. It\u2019s heavy, and it sloshes — still half full. Just enough.' },
    ]);
    return;
  }
  if (name === 'lamp') {
    s.talked = true;
    s.keyFound = true;
    s.drawerOpen = true;
    s.oilTaken = true;
    s.lampLit = true;
    s.catAwake = true;
    s.selectedItem = 'oil';
    ui.showDialogue([
      { speaker: 'Narrator', text: 'You pour the oil in, strike the flint, and — the flame catches! Gold light floods the room.' },
    ]);
    return;
  }
  if (name === 'win') {
    s.talked = true;
    s.keyFound = true;
    s.drawerOpen = true;
    s.oilTaken = true;
    s.lampLit = true;
    s.won = true;
    s.catAwake = true;
    // A real play-through takes a few minutes and a handful of clicks; the
    // staged ending should read like one, not like a fresh load.
    s.clicks = 9;
    s.startedAt = Date.now() - 247000;
    ui.hideDialogue();
    ui.showEnding();
    return;
  }
  // Default: the cover — mid-game, both objects in the satchel, Wren urging
  // you on, every hotspot glowing.
  s.talked = true;
  s.keyFound = true;
  s.oilTaken = true;
  s.catAwake = true;
  ui.showDialogue([
    { speaker: 'Wren', text: 'The oil can! Quickly — light the lamp before the Meridian reaches the rocks!' },
  ]);
}
