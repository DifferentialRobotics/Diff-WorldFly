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


@pytest.mark.parametrize("launcher", ["start-local.sh", "scripts/launch-chrome-gpu.sh"])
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


@pytest.mark.parametrize("port", [5688, 8080])
def test_occupied_port_stops_before_loading_models(monkeypatch, port):
    import errno
    import socket

    monkeypatch.setenv("WORLDFLY_PYTHON", sys.executable)
    with socket.socket() as listener:
        listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            listener.bind(("127.0.0.1", port))
            listener.listen()
        except OSError as exc:
            if exc.errno != errno.EADDRINUSE:
                raise
            pytest.skip("Run without live servers to exercise individual ports")
        result = subprocess.run([str(ROOT / "start-local.sh")], capture_output=True,
                                text=True, timeout=5)
        assert result.returncode != 0
        assert f"Cannot start on 127.0.0.1:{port}" in result.stderr
        assert "loading DA360" not in result.stdout
