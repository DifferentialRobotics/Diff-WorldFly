import json
from scripts.summarize_tracking import flight


def test_moving_start_uses_preflight_position(tmp_path):
    path = tmp_path / 'moving.json'
    frame = dict(x=0.1, y=20, z=1, vx=0, vy=0, vz=8)
    path.write_text(json.dumps(dict(
        frames=[frame], goal=dict(x=0, y=20, z=115), trackingMode='D',
        perf=dict(rollingPlanningHz=6, mainMedianFps=20, droppedByReason={}),
        arrived=False, duration_s=1, collisions=[], endDistanceM=114, endSpeedMps=8,
    )))
    assert flight(path)['length'] == 114
    path.with_suffix('.meta').write_text(json.dumps(
        dict(spawn=[0,20,0], overlap=4, initialSpeed=8, selected=dict(profile=dict(blocked=2,narrow=1)))
    ))
    stats = flight(path)
    assert stats['length'] == 115
    assert stats['lateralMaxM'] == 0.1
    assert stats['initialSpeed'] == 8
    assert stats['planningOverlap'] == 4
    assert stats['narrowSections'] == 1
    assert stats['blockedSections'] == 2
    assert stats['ownReferenceRmsM'] is None
    assert not stats['cleanArrival']
    data = json.loads(path.read_text())
    data['arrived'] = True
    path.write_text(json.dumps(data))
    assert flight(path)['cleanArrival']
    data['collisions'] = [dict(position=dict(x=0,y=20,z=z), speedMps=12) for z in [12,13,22]]
    path.write_text(json.dumps(data))
    stats = flight(path)
    assert not stats['cleanArrival']
    assert stats['firstImpactM'] == 12
    assert stats['repeatsWithin5m'] == 1
