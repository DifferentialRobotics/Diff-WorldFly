"""Offline coordinate and response probe for the bundled YOPO simulation bridge."""
import argparse
import csv
import json
import math
import os
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
os.environ.setdefault("YOPO_ROOT", str(ROOT / "third_party"))
os.environ.setdefault("WORLDFLY_YOPO_STRATEGY", "d70_h30_epoch30")
from verify_dependencies import MANIFEST_PATH, yopo_checkpoint
strategy = json.loads(MANIFEST_PATH.read_text())["yopo_strategies"][os.environ["WORLDFLY_YOPO_STRATEGY"]]
os.environ.setdefault("YOPO_CONFIG", strategy["config"])
from yopo_bridge import YopoRunner  # noqa: E402


def probe(runner):
    # Analytic ERP rays. The forward direction is the image centre, body
    # left is the first quarter. World +Z points north and yaw=0 faces south.
    u = (np.arange(runner.width) + 0.5) / runner.width
    v = (np.arange(runner.height) + 0.5) / runner.height
    angle = np.pi * (1 - 2*u)
    pitch = np.pi * (0.5 - v[:, None])
    for yaw in (0, 90, 180, 270):
        for target in (0, 90, 180, -90):
            relative = math.radians(target)
            world = math.radians(target - yaw)
            forward = np.array([math.sin(world), 0., -math.cos(world)])
            left = np.array([math.cos(world), 0., math.sin(world)])
            projection = np.cos(pitch)*np.cos(angle-relative)
            offset = np.cos(pitch)*np.sin(angle-relative)
            distance = 12 / np.maximum(1e-6, projection)
            for case in ('open70', 'open20', 'uniform3', 'wall', 'left', 'right'):
                depth = np.full(projection.shape, {'open70':70, 'uniform3':3}.get(case,20), np.float32)
                if case in ('wall','left','right'):
                    side = {'wall':0, 'left':1, 'right':-1}[case]
                    # Full plane or one half of it with a 1 m overlap.
                    mask = (distance < 20) & (side * offset * distance >= -1)
                    depth[mask] = distance[mask]
                result, score, duration = runner.infer(depth, np.zeros(3), np.zeros(3),
                                                       np.zeros(3), forward*105, yaw)
                point = result[::3]
                yield dict(yaw=yaw, target=target, case=case, along=round(float(point@forward),3),
                           lateral=round(float(point@left),3), score=round(score,4), horizon=duration)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--model', default=str(yopo_checkpoint(strategy, os.getenv("YOPO_MODEL_PATH_HOST"))))
    args = parser.parse_args()
    rows = list(probe(YopoRunner(args.model)))
    with args.output.open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
