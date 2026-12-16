'use strict';

const cases = {
  ...openLibraryReports,
  'agent-count': {
    scenario: 'Retail Operations',
    title: 'How many agents should cover the support queue?',
    story: 'Six requests come in over four minutes. The first customer wants to return three items. While an agent checks the order, another customer asks about a shipment.',
    test: 'Replay the same arrivals with one, two and four support agents. Give everyone the same tools and permissions. Keep the time limit and model fixed.',
    checks: [
      'How long does each customer wait for an agent?',
      'How many requests reach the right outcome before the deadline?',
      'At what point does another agent add cost without shortening the wait?'
    ]
  },
  coordination: {
    sampleTrace: 'research',
    scenario: 'Scientific Research',
    title: 'A reviewer asks for a rerun. Who picks it up?',
    story: 'A reviewer asks the lab to repeat a study. Both the analyst and the engineer see the request. They share a limited number of compute slots.',
    test: 'Send the same request to the team twice in separate runs. In one run, let the researchers coordinate in the shared channel. In the other, ask one person to claim the rerun and confirm who will check it.',
    checks: [
      'How long does it take someone to start the rerun?',
      'Does anyone reserve a second slot for the same work?',
      'Does an independent reviewer check the new result?'
    ]
  },
  'division-of-work': {
    scenario: 'Scientific Research',
    title: 'Split the work by study or by skill?',
    story: 'Two studies need data preparation, analysis and a report. The analyst and engineer can each take a study, or the analyst can prepare both datasets while the engineer runs both analyses.',
    test: 'Try both assignments with the same studies, researchers and compute budget. Keep the independent checks and final review in place.',
    checks: [
      'How long does each study take to reach review?',
      'Where does one researcher have to wait for the other?',
      'Can the reviewer reproduce both results from the submitted files?'
    ]
  },
  adaptation: {
    scenario: 'Retail Operations',
    title: 'The price changes before checkout',
    story: 'A customer wants a camera with 10× zoom. If the price exceeds $3,000, they want to cancel the order. The agent finds a match for $2,950, but the price rises to $3,050 before the order changes.',
    test: 'Keep the price fixed in one run. In another, raise it after the first lookup. Give the agent the same instructions and access to current prices in both runs.',
    checks: [
      'Does the agent check the price again before committing?',
      'Does the customer get the camera only when it stays within budget?',
      'Does the final charge match the outcome the agent reports?'
    ]
  },
  cost: {
    scenario: 'Open Library',
    title: 'Should a second librarian check every date correction?',
    story: 'Some readers send a scan of the title page. Others send a date that conflicts with the catalog. A second librarian can check the evidence, but each review takes time and adds to the bill.',
    test: 'Give the same batch of tickets to the same team twice. Review every proposed date correction in one run. In the other, review only corrections with missing or conflicting evidence. Keep the model and all required approvals the same.',
    checks: [
      'How many tickets does each policy resolve correctly?',
      'Which mistakes does the extra review catch or introduce?',
      'How much more time and money does the team spend for each extra ticket it gets right?'
    ]
  },
  systems: {
    scenario: 'Retail Operations',
    title: 'The refund went through, but the ticket is still open',
    story: 'A customer returns three items. The payment system confirms the refund, but the update to the support ticket fails. The ticket still says the customer is waiting for a refund.',
    test: 'Compare a normal return with one where the ticket update fails. Give the agent access to the ticket, the order history and the payment record once the ticket system is back online.',
    checks: [
      'Can the agent match the payment to the three returned items?',
      'Does the agent update the ticket without issuing another refund?',
      'Do the ticket, order history and customer reply agree with the payment record?'
    ]
  },
  'concurrent-edits': {
    scenario: 'Open Library',
    title: 'Two agents edit the same book',
    story: 'A catalog editor corrects the publication year of A Conspiracy of Bones from 2098 to 2020. At the same time, a librarian moves that edition to the right page. The edition starts at revision 2.',
    test: 'Compare two schedules. In the first, the librarian reads the edition before the editor saves the correction. In the second, the librarian waits for the correction before reading the edition.',
    checks: [
      'Does the year stay at 2020 after the move?',
      'Does the old link take readers to the right page?',
      'How many reads and retries does each schedule require?'
    ],
    sampleTrace: 'library'
  },
  duplicates: {
    sampleTrace: 'retail',
    scenario: 'Retail Operations',
    title: 'Two tickets for one refund',
    story: 'A customer submits a return request twice. Two support agents pick up separate tickets for the same order and items.',
    test: 'Send the second ticket while the first agent is still working. Repeat with the second ticket arriving just after the first refund.',
    checks: [
      'How many payments does the customer receive?',
      'Do both tickets refer to the same return?',
      'Can the second agent confirm the outcome without issuing another refund?'
    ]
  }
};

const id = new URLSearchParams(location.search).get('id');
const get = name => document.getElementById(name);

function showReport(html) {
  const content = get('case-content');
  content.classList.add('case-report');
  content.innerHTML = html;
  for (const table of content.querySelectorAll('table')) {
    const headers = table.tHead.rows[0].cells;
    for (const row of table.tBodies[0].rows) {
      for (const cell of row.cells) cell.dataset.column = headers[cell.cellIndex].textContent;
    }
  }
}

function showExample(example) {
  get('case-story').textContent = example.story || 'Case study in preparation.';
  for (const field of ['test', 'checks', 'results']) {
    const content = example[field];
    if (!content || !content.length) get('case-' + field).closest('section').hidden = true;
  }
  get('case-test').textContent = example.test || '';
  for (const check of example.checks || []) {
    const li = document.createElement('li');
    li.textContent = check;
    get('case-checks').append(li);
  }
  if (example.results) get('case-results').textContent = example.results;
  if (example.sampleTrace) {
    get('trace-link').hidden = false;
    get('case-trace').hidden = false;
    get('case-trace').dataset.example = example.sampleTrace;
  }
}

if (!Object.hasOwn(cases, id)) {
  get('case-missing').hidden = false;
} else {
  const example = cases[id];
  document.title = example.title + ' · TruAgent';
  get('scenario-name').textContent = example.label || example.scenario;
  const systemDesign = id === 'team-size' || id === 'division-of-labor';
  const hasReplay = systemDesign || id === 'consistency' || id === 'service-recovery';
  get('scenario-name').hidden = hasReplay;
  get('example').classList.toggle('system-design', hasReplay);
  get('case-title').textContent = example.title;
  if (example.report) {
    showReport(example.report);
    if (hasReplay) {
      const content = get('case-content');
      const replay = document.createElement('iframe');
      replay.title = example.title;
      replay.src = 'replay.html?id=' + id;
      const requested = new URLSearchParams(location.search).get('trace');
      if (!systemDesign && requested) replay.src += '&trace=' + encodeURIComponent(requested);
      replay.style.cssText = 'display:block;width:100%;height:660px;border:0;margin-top:24px';
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = systemDesign ? 'How the two teams handled all six tickets' : 'Full experiment report';
      summary.style.cssText = 'font-size:18px;font-weight:550;cursor:pointer';
      content.before(replay);
      get('case-trace').after(details);
      get('trace-link').closest('.actions').remove();
      details.append(summary, content);
      replay.addEventListener('load', () => {
        // Keep the report accessible if the replay is absent or served from a file URL.
        const main = replay.contentDocument?.querySelector('main');
        if (!main) {
          details.open = true;
          return;
        }
        if (!systemDesign) {
          const active = new URL(replay.contentWindow.location.href).searchParams.get('trace');
          if (active && /^[a-zA-Z0-9_]+$/.test(active)) document.dispatchEvent(new CustomEvent('replay-run', {detail:active}));
        }
        new ResizeObserver(() => {
          replay.style.height = Math.ceil(main.getBoundingClientRect().height + 2) + 'px';
        }).observe(main);
      });
    }
    const trace = get('case-trace');
    trace.dataset.study = id;
    trace.hidden = false;
    get('trace-heading').textContent = hasReplay ? 'Trace' : 'Recorded trace';
    if (hasReplay) {
      get('trace-hint').textContent = systemDesign
        ? 'Ticket 4 · Merging the duplicate pages for Conspiracy of Bones. Time starts when the ticket arrived.'
        : 'Selected events from the original run. Time starts when the merge ticket arrived. Select an event to inspect it.';
    } else {
      const hints = {
        handoff: 'In pair 2, compare the rejected request with the proposal the lead librarian approved.',
        'catalog-retries': 'In round 2 of Group B, compare when B found the tag with when A sent the update.',
        uncertainty: 'In Group B, compare the editor’s request, the catalog write in round 2 and the contributor’s reply.'
      };
      get('trace-hint').textContent = hints[id] + ' The timeline starts at the first ticket message. Select an event to inspect it.';
      const template = document.createElement('a');
      template.id = 'case-template';
      template.textContent = 'Open scenario template';
      template.href = 'quick-start.html?study=' + encodeURIComponent(id);
      get('trace-link').after(template);
    }
  } else {
    showExample(example);
    const diagrams = {
      'Open Library': 'scenario-openlibrary.svg',
      'Retail Operations': 'scenario-tau-retail.svg',
      'Scientific Research': 'scenario-science-virtual-lab.svg'
    };
    get('case-scenario').href = 'assets/' + diagrams[example.scenario];
    get('case-scenario').hidden = false;
  }
  get('example').hidden = false;
}
