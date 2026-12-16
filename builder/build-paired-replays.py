"""Refresh featured comparisons from the same recorded excerpts used by Trace."""
import csv
import json
from datetime import datetime
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root / 'viewer/examples/openlibrary'
index = json.loads((source / 'index.json').read_text())
data = {}
for study in ['handoff', 'catalog-retries', 'uncertainty']:
    with (root / 'assets/openlibrary' / study / 'runs.csv').open() as f:
        rows = [row for row in csv.DictReader(f) if row['round'] == '2']
    rows.sort(key=lambda row: row['condition'])
    assert [r['condition'] for r in rows] == list('ABC' if study == 'catalog-retries' else 'AB')
    runs = []
    for row in rows:
        key = row['run_id']
        assert any(r['id'] == key for r in index[study])
        trace = json.loads((source / (key + '.json')).read_text())
        assert trace['synthetic'] is False
        view = trace['presentation']
        agents = view['agents']
        steps, details = [], []
        for event in trace['events']:
            stamp = datetime.fromisoformat(event['occurred_at'])
            if not steps:
                start = stamp
            actor = agents.index(event['agent_id']) if event['agent_id'] else -1
            note = view['notes'][event['event_id']]
            steps.append([round((stamp - start).total_seconds(), 6), actor, note['title']])
            details.append([note['text'], event['data'].get('op') or event['type']])
        assert steps == sorted(steps, key=lambda step: step[0])
        runs.append(dict(id=key, agents=agents, events=steps, details=details))
    if study == 'handoff':
        metrics = {'Edition moves': 'moves', 'Repeat attempts': 'repeat_move_attempts', 'Redirects': 'redirects'}
    elif study == 'catalog-retries':
        metrics = {'Catalog saves': 'saves', 'Service calls': 'world_calls', 'Full-run tokens': 'full_run_tokens'}
    else:
        metrics = {'Conspiracy of Bones': 'conspiracy_year', 'Deep Deception': 'deep_deception_year', 'Ticket': 'task'}
    results = {label: [r[field] for r in rows] for label, field in metrics.items()}
    data[study] = dict(runs=runs, results=results)

page = root / 'replay.html'
before, rest = page.read_text().split('// START PAIRED DATA\n')
_, after = rest.split('// END PAIRED DATA', 1)
payload = json.dumps(data, indent=2, ensure_ascii=False).replace('<', r'\u003c')
page.write_text(before + '// START PAIRED DATA\nconst comparisons = ' + payload + ';\n// END PAIRED DATA' + after)
