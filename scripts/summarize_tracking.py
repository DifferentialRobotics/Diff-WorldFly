"""Summarize benchmark-tracking.mjs output and optional city flight JSON logs."""
import argparse
import csv
import json
import math
from pathlib import Path
from statistics import mean
import sys


def benchmark(rows):
    for hz, mode in sorted({(row['hz'], row['mode']) for row in rows}):
        group = [r for r in rows if (r['hz'], r['mode']) == (hz, mode)]
        yield dict(hz=hz, mode=mode, cases=len(group),
                   rejected=sum(r['rejected'] for r in group),
                   **{key: round(mean(r[key] for r in group), 4) for key in
                      ('positionRmse', 'velocityRmse', 'jerkRms', 'stepP95Ms')})


def flight(path):
    data = json.loads(path.read_text())
    frames = data['frames']
    goal = data['goal']
    perf = data['perf']
    meta = path.with_suffix('.meta')
    scenario = json.loads(meta.read_text()) if meta.exists() else {}
    profile = scenario.get('selected', {}).get('profile', {})
    # A moving start can travel before the first rendered frame is logged.
    origin = dict(zip('xyz', scenario['spawn'])) if 'spawn' in scenario else frames[0]
    delta = [goal[k] - origin[k] for k in 'xyz']
    length = math.hypot(*delta)
    if length == 0:
        raise ValueError(f'{path}: zero-length goal')
    projected = [sum(f['v'+k]*v for k, v in zip('xyz', delta))/length for f in frames]
    # Compare world motion, not errors relative to different resettable references.
    lateral = [abs((f['x']-origin['x'])*delta[2] - (f['z']-origin['z'])*delta[0])
               / math.hypot(delta[0], delta[2]) for f in frames] if any(delta[::2]) else []
    controls = [f['control'] for f in frames if (f.get('control') or {}).get('source') == 'yopo']
    # Each controller can change its own reference. These display-frame
    # diagnostics are not comparable to the common-path 200 Hz benchmark.
    errors = []
    for frame in frames:
        control = frame.get('control') or {}
        ref = control.get('referencePosition')
        if control.get('source') == 'yopo' and ref and all(isinstance(ref.get(k), (int,float)) for k in 'xyz'):
            errors.append(sum((frame[k] - ref[k])**2 for k in 'xyz'))
    impacts = data['collisions']
    first = impacts[0] if impacts else {}
    first_position = first.get('position')
    first_distance = math.dist([origin[k] for k in 'xyz'], [first_position[k] for k in 'xyz']) if first_position else None
    nearby = sum(math.dist([first_position[k] for k in 'xyz'], [impact['position'][k] for k in 'xyz']) <= 5
                 for impact in impacts[1:] if impact.get('position')) if first_position else None
    splices = {c['planningFrameId']: c.get('referenceSplice') for c in controls}
    return dict(mode=data['trackingMode'], length=round(length, 2), arrived=data['arrived'],
                planningOverlap=scenario.get('overlap'),
                ownReferenceRmsM=round(math.sqrt(mean(errors)), 3) if errors else None,
                altitudeM=frames[0]['y'], initialSpeed=scenario.get('initialSpeed'),
                peakHorizontalMps=round(max(math.hypot(f['vx'], f['vz']) for f in frames), 2),
                narrowSections=profile.get('narrow'), blockedSections=profile.get('blocked'),
                collisions=len(impacts), cleanArrival=bool(data['arrived'] and not impacts),
                firstImpactM=round(first_distance, 2) if first_distance is not None else None,
                heightEdgeEvents=sum(e.get('source') == 'height-edge' for e in impacts),
                maxHeightPenetrationM=max((e['penetrationM'] for e in impacts
                                           if e.get('source') == 'height' and e.get('penetrationM') is not None), default=None),
                maxUpStepM=round(max((b['y']-a['y'] for a,b in zip(frames,frames[1:])),default=0), 3),
                firstImpactMps=first.get('speedMps'), repeatsWithin5m=nearby,
                replanDrops=perf['droppedByReason'].get('controller-replan', 0),
                seconds=data['duration_s'],
                endM=data['endDistanceM'], endMps=data['endSpeedMps'],
                reverseMps=round(max(0, -min(projected)), 2),
                lateralMaxM=round(max(lateral), 2) if lateral else None,
                rollingHz=perf['rollingPlanningHz'], fps=perf['mainMedianFps'],
                ageP95Ms=perf.get('frameAgeP95Ms'), intervalP95Ms=perf.get('planningIntervalP95Ms'),
                collisionP50Ms=perf.get('collisionQueryP50Ms'),
                collisionP95Ms=perf.get('collisionQueryP95Ms'), serverP95Ms=perf.get('serverP95Ms'),
                radarExpired=perf.get('radarDraws', {}).get('expired'),
                radarFading=perf.get('radarDraws', {}).get('fading'),
                stale=perf['droppedByReason'].get('planning-frame-too-old', 0),
                referenceFrames=sum(v is True for v in splices.values()),
                observedFrames=len(splices), file=path.name)


def table(rows):
    rows = list(rows)
    if rows:
        writer = csv.DictWriter(sys.stdout, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('benchmark', type=Path)
    parser.add_argument('flights', nargs='*', type=Path)
    args = parser.parse_args()
    table(benchmark(json.loads(args.benchmark.read_text())))
    table(flight(path) for path in args.flights)
