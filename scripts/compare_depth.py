"""Compare independent depth models on a static --audit-depth capture, offline."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DAP_HASH = '247f33754976cae1f76cb9a3b9737f336575e8cbd121c382ab1bff18387bc7d3'


def load_dap(home):
    import torch
    import yaml

    checkpoint = home / 'model.pth'
    digest = hashlib.sha256()
    with checkpoint.open('rb') as source:
        for chunk in iter(lambda: source.read(1 << 20), b''):
            digest.update(chunk)
    if digest.hexdigest() != DAP_HASH:
        raise ValueError('Unexpected DAP checkpoint SHA-256')
    # Upstream resolves its bundled DINOv3 repository from the working directory.
    os.chdir(home / 'DAP')
    sys.path.insert(0, str(Path.cwd()))
    from networks.models import make
    config = yaml.safe_load(Path('config/infer.yaml').read_text())
    model = make(config['model'])
    state = torch.load(checkpoint, weights_only=True, map_location='cpu')
    state.pop("epoch", None)  # Training metadata in the official checkpoint.
    model.load_state_dict({k.removeprefix('module.'): v for k, v in state.items()})
    model.eval().cuda()
    def preprocess(image):
        rgb = np.asarray(image.resize((1024, 512), Image.Resampling.BICUBIC), dtype=np.float32)
        return torch.from_numpy(rgb / 255).permute(2, 0, 1).unsqueeze(0).cuda()

    @torch.inference_mode()
    def predict(tensor):
        out = model(tensor)
        # Upstream datasets normalize metric targets by 100. Exclude sky.
        depth = out['pred_depth'] * 100
        return depth.masked_fill(~(out['pred_mask'] < .5), float('nan'))[0, 0].cpu().numpy()
    return preprocess, predict


def load_da360(image):
    path = ROOT / 'config/calibration/da360-v1/depth_calibration.json'
    os.environ.update(DA360_DEPTH_CALIB_PATH=str(path), DA360_DEPTH_MODE='da360-metric',
                      DA360_RESAMPLE='bicubic')
    from da360_server import DA360Runner
    runner = DA360Runner(os.getenv('DA360_MODEL_PATH_HOST', str(ROOT / 'models/da360/DA360_large.pth')),
                         input_scale=.46)
    projection = json.loads(path.read_text())['projection']
    return lambda: runner.infer_metric(image, projection)


def score(depth, rays):
    h, w = depth.shape
    hits, errors, near = 0, [], []
    for ray in rays:
        distance = ray['distance']
        if not ray['completed'] or not distance or not 0 < distance <= 20:
            continue
        hits += 1
        col = int((.5 - ray['angle'] / 360) * w) % w
        pred = float(depth[h // 2, col])
        if np.isfinite(pred) and pred > 0:
            errors.append(abs(pred - distance) / distance)
            if distance <= 10:
                near.append(abs(pred - distance))
    return dict(hits=hits, valid=len(errors), near_valid=len(near),
                median_abs_rel=float(np.median(errors)) if errors else None,
                near_p90_m=float(np.percentile(near, 90)) if near else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('capture', type=Path, help='Directory containing depth-audit.png and .json')
    parser.add_argument('--model', choices=['da360', 'dap', 'both'], default='da360')
    parser.add_argument('--runs', type=int, default=10)
    args = parser.parse_args()
    if args.runs < 1:
        parser.error('Use at least one timed iteration')
    folder = args.capture.resolve()
    if args.model == 'both':
        # Both upstream packages use a top-level module named networks.
        for model in ('da360', 'dap'):
            subprocess.run([sys.executable, __file__, str(folder), '--model', model,
                            '--runs', str(args.runs)], check=True)
        return
    source = folder / 'depth-audit.png'
    if not source.exists():
        source = folder / 'depth-audit.jpg'
    image = Image.open(source).convert('RGB')
    if image.size != (134, 67):
        parser.error('Expected the 134 x 67 flight upload profile')
    home = Path(os.getenv('DAP_HOME', Path.home() / '.local/share/diff-worldfly/dap')).resolve()
    if args.model == 'da360':
        predict = load_da360(image)
    else:
        preprocess, infer = load_dap(home)
        predict = lambda: infer(preprocess(image))
    for _ in range(3):
        predict()
    durations = []
    for _ in range(args.runs):
        start = time.perf_counter()
        depth = predict()
        durations.append((time.perf_counter() - start) * 1000)
    np.save(folder / (args.model + '.npy'), depth)
    rays = json.loads((folder / 'depth-audit.json').read_text())['rays']
    result = dict(model=args.model, input_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
                  input_format=source.suffix, rgb_mean=float(np.asarray(image).mean()),
                  near_black=bool((np.asarray(image).max(axis=2) >= 16).mean() < .05),
                  shape=list(depth.shape), median_ms=float(np.median(durations)),
                  samples_ms=durations, **score(depth, rays))
    (folder / (args.model + '.json')).write_text(json.dumps(result, indent=2))
    print(result)


if __name__ == '__main__':
    main()
