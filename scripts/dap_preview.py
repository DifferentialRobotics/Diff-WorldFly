"""Local-only DAP visualisation. No calibration or planning endpoint."""
import io
import os
from pathlib import Path

import numpy as np
from flask import Flask, abort, request, Response
from PIL import Image

if __package__:
    from .compare_depth import load_dap
else:
    from compare_depth import load_dap


def create_app(preprocess, infer):
    app = Flask(__name__)
    app.config['MAX_CONTENT_LENGTH'] = 512 * 1024

    @app.after_request
    def local_only(response):
        origin = request.headers.get('Origin')
        if origin in ('http://127.0.0.1:8080', 'http://localhost:8080'):
            response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Cache-Control'] = 'no-store'
        return response

    @app.get('/health')
    def health():
        return {'preview': 'dap', 'planning': False, 'session': os.environ.get('MINDCLOUD_SERVICE_SESSION_ID')}

    @app.post('/preview')
    def preview():
        if request.headers.get('Origin') not in ('http://127.0.0.1:8080', 'http://localhost:8080'):
            abort(403)
        if request.mimetype != 'text/plain':
            abort(415)
        try:
            image = Image.open(io.BytesIO(request.get_data()), formats=("JPEG",))
            if image.size != (134, 67) or image.format != 'JPEG':
                abort(400)
            rgb = image.convert('RGB')
        except (ValueError, OSError, Image.DecompressionBombError):
            abort(400)
        depth = infer(preprocess(rgb))
        valid = np.isfinite(depth) & (depth > 0)
        intensity = np.where(valid, 255 - 245 * np.clip(depth / 20, 0, 1), 0)
        buffer = io.BytesIO()
        Image.fromarray(intensity.astype(np.uint8)).save(buffer, format='PNG')
        return Response(buffer.getvalue(), mimetype='image/png')

    return app


if __name__ == '__main__':
    home = Path(os.getenv('DAP_HOME', Path.home() / '.local/share/diff-worldfly/dap')).resolve()
    transform, model = load_dap(home)
    model(transform(Image.new('RGB', (134, 67))))
    import logging
    logging.getLogger('werkzeug').setLevel(logging.WARNING)
    create_app(transform, model).run(host='127.0.0.1', port=5689, threaded=False)
