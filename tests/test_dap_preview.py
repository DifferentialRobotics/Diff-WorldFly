import io

import numpy as np
from PIL import Image

from scripts.compare_depth import score
from scripts.dap_preview import create_app


def test_horizontal_reference_and_missing_depth():
    depth = np.array([[5., 8., 3., np.nan]])
    rays = [dict(completed=True, angle=a, distance=d)
            for a, d in [(90, 8), (0, 4), (-90, 2), (180, None)]]
    result = score(depth, rays)
    assert (result['hits'], result['valid'], result['near_valid']) == (3, 2, 2)
    assert result['median_abs_rel'] == .125
    assert score(depth, [])['median_abs_rel'] is None


def test_preview_only():
    app = create_app(lambda rgb: rgb.size, lambda size: np.array([[1., 20., np.nan]]))
    client = app.test_client()
    assert client.get('/health').json['planning'] is False
    assert client.post('/preview').status_code == 403
    assert client.post('/plan').status_code == 404
    options = dict(headers={'Origin': 'http://127.0.0.1:8080'}, content_type='text/plain')
    assert client.post('/preview', data=b'bad', **options).status_code == 400
    rgb = io.BytesIO()
    Image.new('RGB', (134, 67)).save(rgb, format='JPEG')
    result = client.post('/preview', data=rgb.getvalue(), **options)
    assert result.mimetype == 'image/png'
    near, far, masked = np.array(Image.open(io.BytesIO(result.data)))[0]
    assert near > far > masked == 0
