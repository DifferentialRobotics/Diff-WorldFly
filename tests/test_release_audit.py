from scripts.audit_public_tree import CONTENT_RULES, FORBIDDEN_PATHS


def test_release_excludes_private_artifacts():
    for path in ('local/.env.production', 'runs/A-flight-log-001.meta',
                 'flight-log-001.json', 'run/depth-audit.png', 'run/depth-audit.json',
                 'backup/model.PTH', 'ckpt/model.safetensors', 'models/test.bin'):
        assert any(rule.search(path) for rule in FORBIDDEN_PATHS), path
    assert not any(rule.search('src/flight-logger.js') for rule in FORBIDDEN_PATHS)


def test_release_detects_google_key_pattern():
    assert dict(CONTENT_RULES)['google-api-key'].search('AIza' + 'x' * 35)
