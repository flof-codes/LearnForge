// A chat with the tutor about the question on screen. Screens follow web-ui/src/pages/study.
var ICONS = {
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  text: '<path d="M4 6h16M4 12h10M4 18h13"/>'
};
function ic(n, s) {
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>';
}

var PATH = ['Medicine', 'Physiology', 'Cardiovascular', 'Heart mechanics'];
var STEM = 'Which change raises stroke volume through the Frank–Starling mechanism?';
var OPTS = ['More venous return to the heart', 'Higher afterload', 'Lower end-diastolic volume', 'Stronger vagal stimulation'];
var Q1 = 'What does preload have to do with this?';
var A1 = 'Preload is how far filling stretches the ventricle before it contracts. The Frank–Starling mechanism turns more stretch into more force. Look for the option that changes the filling.';
var Q2 = 'So is it A?';
var A2 = 'I can’t confirm an option before you answer. Ask yourself which of the four changes how full the ventricle is at the end of diastole.';
var RATES = [['Again', '#da3633'], ['Hard', '#d29922'], ['Good', '#2ea043'], ['Easy', '#58a6ff']];

/* ---- pieces of the study screen ---- */
function menu(open) {
  return '<div class="lf-mwrap"><span class="lf-ibtn' + (open ? ' lf-on' : '') + '">' + ic('more', 20) + '</span>' + (open
    ? '<div class="lf-menu"><div>' + PATH.join(' › ') + '<i>Card 4 · 14 left</i></div>' +
      '<span>Difficulty <i>Desk</i></span><span>Original card</span><span>Card details</span>' +
      '<hr><span class="lf-new">Ask the tutor</span><span>Feedback on question</span></div>'
    : '') + '</div>';
}
function head(c, o) {
  var folder = c.phone
    ? '<span class="lf-folder">Heart mechanics</span>'
    : '<span class="lf-folder lf-path">' + PATH.map(function (s, i) { return i === PATH.length - 1 ? '<b>' + s + '</b>' : '<span>' + s + '</span>'; }).join(ic('chev', 12)) + '</span>';
  return '<div class="lf-hrow"><div class="lf-hleft"><span class="lf-focus">' + ic('star', 12) + '2</span>' + folder + '</div>' +
    '<div class="lf-hright">' + (c.phone ? menu(o.menu) : '') + '<span class="lf-ibtn lf-endbtn">' + ic('x', c.phone ? 20 : 16) + (c.phone ? '' : '<span>End</span>') + '</span></div></div>' +
    '<div class="' + (c.phone ? 'lf-pline' : 'lf-pbar') + '"><div style="width:22%"></div></div>';
}
function card(c, o) {
  return '<div class="lf-q">' +
    (c.phone ? '' : '<div class="lf-lrow"><span class="lf-eyebrow">' + (o.label || 'Question') + '</span>' + menu(o.menu) + '</div>') +
    '<div class="lf-stem">' + (o.stem || STEM) + '</div>' + (o.body || '') + '</div>';
}
function options() {
  return '<div class="lf-opts">' + OPTS.map(function (t, i) {
    return '<div class="lf-opt"><span class="lf-letter">' + 'ABCD'[i] + '</span><span class="lf-otext">' + t + '</span></div>';
  }).join('') + '</div>';
}
function screen(c, o) {
  var main = '<div class="lf-scroll' + (o.end ? ' lf-end' : '') + '"><div class="lf-wrap">' + head(c, o) + card(c, o) + '</div></div>' +
    '<div class="lf-bbar"><div class="lf-bin">' + o.bar + '</div></div>';
  if (o.side) return '<div class="lf-screen lf-side"><div class="lf-main">' + main + '</div><aside class="lf-panel">' + o.side + '</aside></div>';
  return '<div class="lf-screen"' + (o.tall && !c.phone ? ' style="height:740px"' : '') + '>' + main + (o.sheet || '') + '</div>';
}
function row(html) { return '<div class="lf-brow">' + html + '</div>'; }
var DK = '<span class="lf-bbtn">Don’t know</span>';
var EXPLAIN = '<span class="lf-bbtn">' + ic('bulb', 16) + 'Explain question</span>';
function preBar(entry) {
  if (entry === 'B') return row(DK + '<span class="lf-bbtn">' + ic('msg', 16) + 'Ask the tutor</span>');
  if (entry === 'C') return row(DK + EXPLAIN);
  return row(DK + EXPLAIN + '<span class="lf-bbtn lf-fit">' + ic('msg', 16) + 'Ask</span>');
}
function rates(sug) {
  return '<div class="lf-rates' + (sug ? ' lf-has' : '') + '">' + RATES.map(function (r, i) {
    return '<span class="lf-rate' + (sug === i + 1 ? ' lf-sug' : '') + '" style="background:' + r[1] + '">' + r[0] + '</span>';
  }).join('') + '</div>';
}
function blk(who, html, me) { return '<div class="lf-blk' + (me ? ' lf-me' : '') + '"><div class="lf-eyebrow">' + who + '</div>' + html + '</div>'; }
function you(t) { return blk('You', '<p>' + t + '</p>', true); }
function tutor(t) { return blk('Tutor', '<p>' + t + '</p>'); }
function askRow(ph, off) {
  return row('<span class="lf-field' + (off ? ' lf-off' : '') + '">' + ph + '</span><span class="lf-bbtn lf-fit"' + (off ? ' style="opacity:.5"' : '') + '>Ask</span>');
}

/* ---- the tutorial as it is today ---- */
function tutTop() {
  var arr = '<i>→</i>';
  var node = function (t) { return '<span class="lf-node">' + t + '</span>'; };
  return '<div class="lf-tut"><p class="lf-lead">The parts of the question and how they connect. It does not pick an option.</p>' +
    '<div class="lf-cmap"><div>' + ['Venous return', 'Filling (EDV)', 'Fibre stretch', 'Force', 'Stroke volume'].map(node).join(arr) + '</div>' +
    '<div>' + node('Afterload') + '<i>→<b class="lf-dn">−</b></i>' + node('Stroke volume') + '</div></div>' +
    '<div class="lf-step"><h4><span>1</span>Stroke volume</h4><p>What one ventricle ejects per beat: the filling at the end of diastole minus what stays behind.</p>' +
    '<svg viewBox="0 0 320 128" role="img" aria-label="Of 120 ml filling, 70 ml are ejected and 50 ml remain">' +
    '<rect x="110" y="20" width="70" height="52" class="lf-fb"/><rect x="110" y="72" width="70" height="38" class="lf-fs"/>' +
    '<path d="M100 20 H94 V110 H100" fill="none" class="lf-sm"/>' +
    '<text x="86" y="60" text-anchor="end" class="lf-ts">EDV</text><text x="86" y="76" text-anchor="end" class="lf-tm">120 ml</text>' +
    '<text x="192" y="42" class="lf-ts">SV 70 ml</text><text x="192" y="58" class="lf-tm">ejected</text>' +
    '<text x="192" y="90" class="lf-ts">ESV 50 ml</text><text x="192" y="106" class="lf-tm">stays behind</text></svg></div>' +
    '<div class="lf-step"><h4><span>2</span>Filling sets the preload</h4><p>More venous return fills the ventricle further before it contracts.</p></div></div>';
}
function tutTail() {
  var lever = function (a, up, b, down, note) {
    return '<div class="lf-lever"><span class="lf-node">' + a + ' <b class="lf-up">↑</b></span><i>→</i><span class="lf-node">' + b + ' <b class="' + (down ? 'lf-dn">↓' : 'lf-up">↑') + '</b></span><i>' + note + '</i></div>';
  };
  return '<div class="lf-tut"><div class="lf-step"><h4><span>5</span>Other levers on stroke volume</h4><p>Not every change works through filling.</p>' +
    lever('Filling', 1, 'Stroke volume', 0, 'Frank–Starling') + lever('Afterload', 1, 'Stroke volume', 1, 'harder to eject') + lever('Vagus', 1, 'Heart rate', 1, 'acts on the pacemaker') +
    '</div></div>';
}
function helpInner(o) {
  var tabs = o.tabs ? '<div class="lf-tabs">' + [['tut', 'Tutorial'], ['chat', 'Chat']].map(function (t) {
    return '<button type="button"' + (o.tabKey ? ' data-tab="' + t[0] + '" data-key="' + o.tabKey + '"' : '') + ' aria-pressed="' + (o.tabs === t[0]) + '">' + t[1] + '</button>';
  }).join('') + '</div>' : '';
  return '<div class="lf-shead"><div class="lf-stitle"><div><div class="lf-eyebrow">' + o.eyebrow + '</div><h3>' + o.title + '</h3></div>' + ic('x', 20) + '</div>' + tabs + '</div>' +
    '<div class="lf-sbody' + (o.end ? ' lf-end' : '') + '">' + o.body + '</div>' + (o.foot ? '<div class="lf-sfoot">' + o.foot + '</div>' : '');
}
function sheet(o) { return '<div class="lf-scrim"><div class="lf-sheet">' + helpInner(o) + '</div></div>'; }
/* Tutorial and Chat in one place: a sheet over the question on the phone, a panel on the right on the Mac. */
function help(c, o) {
  var bar = preBar(entryOf(c));
  return c.phone ? screen(c, { body: options(), bar: bar, sheet: sheet(o) }) : screen(c, { body: options(), bar: bar, side: helpInner(o) });
}

/* ---- the chat, in the place picked in step 1 ---- */
function placeOf(c) { var p = c.pick('place'); return p === 'B' || p === 'C' ? p : 'A'; }
function entryOf(c) { var p = c.pick('entry'); return p === 'B' || p === 'C' ? p : 'A'; }
function capNote(c) {
  var p = c.pick('rating');
  if (p === 'none') return '';
  return '<p class="lf-note">Asked before answering: the suggested rating stops at ' + (p === 'good' ? 'Good' : 'Hard') + '.</p>';
}
function chat(c, place, o) {
  var ask = askRow('Ask about this question');
  if (place === 'C') return screen(c, { end: true, body: options() + o.rows, bar: ask + row(DK + EXPLAIN) + (o.note || '') });
  if (place === 'B') return screen(c, { body: options(), bar: preBar(entryOf(c)), sheet: sheet({ eyebrow: 'Explain the question', title: 'What you need to answer it', end: true, body: tutTail() + '<div class="lf-divide lf-eyebrow">Your questions</div>' + o.rows, foot: ask + (o.note || '') }) });
  return help(c, { eyebrow: 'Ask the tutor', title: 'About this question', tabs: 'chat', tabKey: o.tabKey, end: !!o.end, body: o.rows, foot: ask + (o.note || '') });
}

var SPEC = '<ol class="lf-foot">' + [
  'Every written question (choice, gap, open) gets a chat with the tutor about that question.',
  'Help is one place with two tabs, Tutorial and Chat. On the phone it is a sheet from the bottom. On the Mac it is a panel docked on the right: the question stays visible and can be answered with the panel open.',
  'The Mac panel stays open from card to card until you close it, and starts empty on each card. In a window too narrow for both it falls back to the dialog. <i>(assumed)</i>',
  'One button, Ask the tutor, replaces Explain question in the bottom bar and opens Chat. The tutorial is written when its tab is first opened. After the answer the button is a link under the explanation.',
  'Selected words get Define, Tutorial and Ask. Ask quotes them into the message.',
  'The tutor knows the card, the question with its options and answer, your answer once given, and the tutorial if one was written. <i>(assumed)</i>',
  'The tutor answers anything at any time, also before you answer.',
  'Asking before the answer caps the suggested rating at Good. Opening the Tutorial tab before the answer still caps it at Hard.',
  'No starter questions: an empty chat is the field alone.',
  'Answers are plain text of up to four sentences, shown when complete, with a skeleton while the tutor writes. <i>(assumed)</i>',
  'No limit on questions per card. The thread ends with the rating and nothing is stored. Open questions: the follow-up field becomes this chat, which starts from your answer and its grade.',
  'States: empty, writing, failed (the message stays in the field, Try again), tutor paused (credits), no tutor key (no chat). The microphone shows where the session allows dictation. Unchanged: tutorial content, Define, feedback, rating buttons, tickets across two devices.'
].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>';

var REVIEW = {
  title: 'Question chat',
  key: 'learnforge.question-chat',
  state: {},
  on: {
    click: function (e, c) {
      var b = e.target.closest('[data-tab]');
      if (!b) return false;
      c.state['tab_' + b.dataset.key] = b.dataset.tab;
      return true;
    }
  },
  footer: SPEC,
  footerLabel: 'Spec in 12 lines, as decided',
  steps: [
    {
      id: 'place', label: 'Place', q: 'Where does the chat live?', frames: true, variants: true,
      pic: function (c) {
        if (c.variant === 'A' && c.state.tab_place === 'tut') {
          return help(c, { eyebrow: 'Explain the question', title: 'What you need to answer it', tabs: 'tut', tabKey: 'place', body: tutTop() });
        }
        return chat(c, c.variant, { rows: you(Q1) + tutor(A1), note: capNote(c), tabKey: 'place' });
      },
      options: [
        { id: 'A', t: 'Tab in the help sheet', rec: true, s: 'Tutorial and Chat share one place: a sheet on the phone, a panel on the right on the Mac, where the question stays usable. Try the tabs.',
          more: ['The sheet (SheetFrame) and the two-way switch (Front / Back in the card sheet) both exist already.', 'A quick question needs no tutorial first: one short model call, no tutorial call.', 'Against: one more control in the head of the sheet.'] },
        { id: 'B', t: 'Under the tutorial', s: 'Your questions continue below the last step. The chat always comes after a tutorial.',
          more: ['Every chat starts with a full tutorial call, even for a one-line question.', 'Steps, diagrams and thread share one long scroll.'] },
        { id: 'C', t: 'Under the question', s: 'The thread grows on the card, as follow-ups on open questions do today.',
          more: ['Same blocks as the follow-ups of an open card today.', 'Before the answer the bottom bar grows by a row, and on a phone the question scrolls out of view after two messages.'] }
      ]
    },
    {
      id: 'entry', label: 'Entry', q: 'How do you open it before answering?', frames: true, variants: true,
      pic: function (c) { return screen(c, { body: options(), bar: preBar(c.variant), menu: c.variant === 'C' }); },
      options: [
        { id: 'A', t: 'Ask button', rec: true, s: 'Explain question stays one tap away. Ask sits beside it.',
          more: ['Open cards already carry three buttons in this bar.', 'On multi-answer cards the bar also holds Check, so Ask shrinks to its icon there.', 'After the answer both become links under the explanation.'] },
        { id: 'B', t: 'One tutor button', s: 'One door for all help. The tutorial moves one tap further, into the sheet.',
          more: ['Two buttons instead of three.', 'Changes the one-tap tutorial you said works well.'] },
        { id: 'C', t: 'Menu and tutorial', s: 'The bottom bar stays as it is. The chat is in the “…” menu and a tab of the tutorial.',
          more: ['Cleanest bar, least visible: a stuck learner has to know the menu.'] }
      ]
    },
    {
      id: 'select', label: 'Selection', q: 'Ask about selected words too?', frames: true,
      why: 'The words are quoted into your message, so “why this?” needs no retyping.',
      more: ['Both selection toolbars take a third action without a layout change; on the phone the quoted words shorten.', 'Against: three choices on every selection instead of two.'],
      pic: function (c) {
        var acts = function (tag) { return '<' + tag + '>' + (tag === 'b' && !c.phone ? ic('text', 14) : '') + 'Define</' + tag + '><' + tag + '>' + (!c.phone ? ic('book', 14) : '') + 'Tutorial</' + tag + '><' + tag + '>' + (!c.phone ? ic('msg', 14) : '') + 'Ask</' + tag + '>'; };
        var stem = 'Which change raises stroke volume through the <span class="lf-sel">Frank–Starling mechanism' + (c.phone ? '' : '<span class="lf-selpop">' + acts('b') + '</span>') + '</span>?';
        var bar = (c.phone ? '<div class="lf-selbar"><span>“Frank–Starling mechanism”</span>' + acts('b') + '</div>' : '') + preBar(entryOf(c));
        return screen(c, { stem: stem, body: options(), bar: bar });
      },
      options: [
        { id: 'yes', t: 'Add Ask', s: 'third action beside Define and Tutorial', rec: true },
        { id: 'no', t: 'Leave two', s: 'Define and Tutorial only' }
      ]
    },
    {
      id: 'before', label: 'Before the answer', q: 'What may the tutor say before you answer?', frames: true,
      why: 'A chat that confirms an option turns every card into a lookup.',
      more: ['The tutorial follows this rule today: it explains the parts and picks no option.', 'It is a rule in the prompt, so a model can still slip. The cap on the rating covers that case.', 'Locked is the safest, but then a term you do not know stops you before you can even try.'],
      pic: function (c) { return chat(c, placeOf(c), { rows: you(Q1) + tutor(A1) + you(Q2) + tutor(A2), note: capNote(c), end: true }); },
      options: [
        { id: 'hints', t: 'Hints, no answer', s: 'explains and nudges, never names or confirms an option', rec: true },
        { id: 'any', t: 'Anything', s: 'it may give the answer away' },
        { id: 'locked', t: 'Nothing', s: 'the chat opens only after the answer' }
      ]
    },
    {
      id: 'rating', label: 'Rating', q: 'Does asking before the answer cap the rating?',
      why: 'With help before the answer, the recall was not yours alone.',
      more: ['Today a term caps the suggestion at Good and a tutorial at Hard.', 'It is only the suggestion: all four buttons stay tappable.', 'Against Hard: one clarifying question then weighs as much as a whole tutorial.'],
      pic: function () {
        var rung = function (t, r, when, isNew) { return '<div' + (isNew ? ' class="lf-new"' : '') + '><span>' + t + '</span><span class="lf-pill" style="background:' + RATES[r][1] + '">' + RATES[r][0] + '</span><i>' + when + '</i></div>'; };
        return '<div class="lf-frag"><div class="lf-cap">Help before the answer · highest suggested rating</div><div class="lf-ladder">' +
          rung('Tapped or defined a term', 2, 'today') + rung('Asked the tutor', 1, 'new', true) + rung('Opened a tutorial', 1, 'today') + '</div></div>' +
          '<div class="lf-frag"><div class="lf-cap">Answered right, after asking</div>' + rates(2) + '<p class="lf-note">Asked before answering: the suggested rating stops at Hard.</p></div>';
      },
      options: [
        { id: 'hard', t: 'Cap at Hard', s: 'like a tutorial', rec: true },
        { id: 'good', t: 'Cap at Good', s: 'like a term lookup' },
        { id: 'none', t: 'No cap', s: 'you tap the rating yourself anyway' }
      ]
    },
    {
      id: 'starters', label: 'Starters', q: 'Starter questions in an empty chat?', frames: true, variants: true,
      pic: function (c) {
        var lead = c.pick('before') === 'any' ? '' : '<p class="lf-lead">Before you answer, the tutor gives hints, not the answer.</p>';
        var chips = '<div class="lf-chips">' + ['Give me a hint', 'Explain it simpler', 'Give an example'].map(function (t) { return '<span class="lf-chip">' + t + '</span>'; }).join('') + '</div>';
        return chat(c, placeOf(c), { rows: '<div class="lf-empty">' + lead + (c.variant === 'A' ? chips : '') + '</div>', note: capNote(c) });
      },
      options: [
        { id: 'A', t: 'Three chips', rec: true, s: 'One tap sends the question. After the answer they change to “Why is B wrong?”, “Explain it simpler”, “How do I remember this?”.',
          more: ['A tap-only session never opens the keyboard today; chips keep it that way.', 'Against: ready-made questions can crowd out your own.'] },
        { id: 'B', t: 'Field only', s: 'Nothing to read, but every question is typed or dictated.' }
      ]
    },
    {
      id: 'open', label: 'Open questions', q: 'Open questions: this chat, or today’s follow-ups?', frames: true, variants: true,
      pic: function (c) {
        var one = c.variant === 'A';
        var body = blk('Your answer', '<p>More volume fills the ventricle further. The fibres stretch and contract harder.</p>', true) +
          blk('Tutor', '<p class="lf-verdict">Mostly right<span>85 %</span></p><p>You name filling and stretch. The step before them is missing.</p>' +
            '<ul class="lf-points"><li><span class="lf-ok">' + ic('check', 16) + '</span>More filling stretches the fibres</li><li><span class="lf-ok">' + ic('check', 16) + '</span>Stretched fibres contract harder</li><li><span class="lf-no">' + ic('x', 16) + '</span>The saline raises venous return first</li></ul>' +
            '<span class="lf-pillbtn">Show model answer</span>') +
          '<div class="lf-links"><span class="lf-link">' + ic('bulb', 16) + 'Explain question</span>' + (one ? '<span class="lf-link">' + ic('msg', 16) + 'Ask the tutor</span>' : '') + '</div>';
        return screen(c, { tall: true, label: 'Open question', stem: 'A patient gets 1 L of saline IV, and stroke volume rises within minutes. Explain why.', body: body, bar: (one ? '' : askRow('Ask a follow-up')) + rates(3) });
      },
      options: [
        { id: 'A', t: 'One chat', rec: true, s: 'The follow-up field goes. Ask the tutor opens the chat, which starts from your answer and its grade.',
          more: ['One prompt, one limit and one component instead of two.', 'Choice and gap cards get the same link after the answer.', 'Against: a follow-up on an open card costs one tap more than today.'] },
        { id: 'B', t: 'Keep follow-ups', s: 'Open cards keep the field above the rating. The other cards get the chat.' }
      ]
    },
    {
      id: 'limit', label: 'Limit', q: 'How many questions per card?',
      why: 'Each one is a model call on your key. Open cards allow 5 follow-ups today.',
      more: ['The server enforces the limit from the length of the thread.', 'The whole thread travels with every question, so late questions cost more than early ones.', 'Answers stay at four sentences either way.'],
      pic: function () {
        var dots = function (n, of) { var h = ''; for (var i = 0; i < of; i++) h += '<span' + (i < n ? '' : ' class="lf-free"') + '></span>'; return '<div class="lf-dots">' + h + '<b>' + (of - n) + ' of ' + of + ' left</b></div>'; };
        return '<div class="lf-two"><div class="lf-frag"><div class="lf-cap">From the 8th question</div>' + dots(8, 10) + askRow('Ask about this question') + '</div>' +
          '<div class="lf-frag"><div class="lf-cap">After the 10th</div>' + dots(10, 10) + askRow('Ask about this question', true) + '<p class="lf-note">10 questions asked on this card. Rate it to go on.</p></div></div>';
      },
      options: [
        { id: 'ten', t: '10', s: 'the counter shows when 3 are left', rec: true },
        { id: 'five', t: '5', s: 'as follow-ups today' },
        { id: 'none', t: 'No limit', s: 'and no counter' }
      ]
    },
    {
      id: 'keep', label: 'After the rating', q: 'What happens to the chat after the rating?',
      why: 'Follow-ups live only in the browser today. Keeping them means a new table.',
      more: ['Today the browser sends the whole thread with each question and the server saves nothing.', 'Kept would be a table like the stored tutorials, cleared when the card changes and shared by both devices.', 'Against Gone: a good explanation is lost. Saving single answers to the card could come later.'],
      pic: function () {
        var tick = function (b, t) { return '<div class="lf-tick"><b>' + b + '</b>' + t + '</div>'; };
        return '<div class="lf-frag"><div class="lf-time">' + tick('Question', 'shown') + tick('Answer', 'checked') + tick('Rating', 'next card') + tick('Next visit', 'days later') +
          '<div class="lf-span" style="grid-column:1 / 3">Gone: chat open</div>' +
          '<div class="lf-span lf-alt" style="grid-column:1 / 5">Kept: chat open, then readable again</div></div></div>';
      },
      options: [
        { id: 'gone', t: 'Gone', s: 'the thread ends with the card', rec: true },
        { id: 'kept', t: 'Kept with the card', s: 'the next visit shows the earlier chat until the card changes' }
      ]
    }
  ]
};
