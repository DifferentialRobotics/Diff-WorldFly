"""Local console contracts without loading checkpoints or launching a browser."""

from http import HTTPStatus
from pathlib import Path
import subprocess
import sys
from unittest.mock import Mock

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from serve import Handler  # noqa: E402


@pytest.mark.parametrize("launcher", ["start-local.sh", "launch-chrome-gpu.sh"])
def test_verbose_help_does_not_start_services(launcher):
    result = subprocess.run([str(ROOT / launcher), "--help"], capture_output=True,
                            text=True, check=True, timeout=5)
    assert "--verbose" in result.stdout


@pytest.mark.parametrize("mode", ["compact", "verbose"])
@pytest.mark.parametrize("code", [HTTPStatus.OK, HTTPStatus.NOT_MODIFIED, 404, 500])
def test_web_request_logging(monkeypatch, mode, code):
    monkeypatch.setenv("WORLDFLY_LOG_MODE", mode)
    handler = Mock(command="GET", path="/src/main.js?probe=discardThis")
    Handler.log_request(handler, code)
    if mode == "compact" and code < 400:
        handler.log_message.assert_not_called()
    else:
        fmt, *values = handler.log_message.call_args.args
        assert fmt % tuple(values) == f"GET /src/main.js {int(code)}"
