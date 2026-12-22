#!/usr/bin/env bash
# Native CUDA inference and loopback web server. Ctrl+C stops both.
set -euo pipefail
usage() { echo 'Usage: ./start-local.sh [--verbose] [--with-dap]'; }
export WORLDFLY_LOG_MODE=compact WORLDFLY_DAP=0
for arg in "$@"; do
    case "$arg" in
        --verbose) export WORLDFLY_LOG_MODE=verbose ;;
        --with-dap) export WORLDFLY_DAP=1 ;;
        -h|--help) usage; exit 0 ;;
        *) usage >&2; exit 2 ;;
    esac
done
cd "$(dirname "$0")"
root="$PWD"
python_bin="${WORLDFLY_PYTHON:-$root/.venv/bin/python}"
[[ -x "$python_bin" ]] || { echo 'Set up .venv first or set WORLDFLY_PYTHON.' >&2; exit 1; }
export DA360_ROOT="$root/third_party/DA360" YOPO_ROOT="$root/third_party"
export DA360_MODEL_PATH="${DA360_MODEL_PATH_HOST:-$root/models/da360/DA360_large.pth}"
if [[ -z "${DA360_MODEL_PATH_HOST:-}" && ! -s "$DA360_MODEL_PATH" ]]; then
    DA360_MODEL_PATH="$DA360_ROOT/checkpoints/DA360_large.pth"
fi
export WORLDFLY_YOPO_STRATEGY="${WORLDFLY_YOPO_STRATEGY:-${MINDCLOUD_YOPO_STRATEGY:-d70_h30_epoch30}}"
resolved=$("$python_bin" scripts/verify_dependencies.py --resolve-yopo --yopo-strategy "$WORLDFLY_YOPO_STRATEGY")
IFS=$'\t' read -r default_model YOPO_CONFIG <<<"$resolved"
export YOPO_CONFIG YOPO_MODEL_PATH="${YOPO_MODEL_PATH_HOST:-$default_model}"
export DA360_DEPTH_CALIB_PATH="${DA360_DEPTH_CALIB_PATH_HOST:-$root/config/calibration/da360-v1/depth_calibration.json}"
export DA360_DEPTH_MODE=da360-metric DA360_INPUT_SCALE=0.46 DA360_RESAMPLE=bicubic
export DA360_ALLOWED_ORIGINS=http://127.0.0.1:8080,http://localhost:8080
[[ -s "$DA360_DEPTH_CALIB_PATH" ]] || { echo 'Missing depth calibration' >&2; exit 1; }
"$python_bin" - <<'PYPORT'
import os, socket
for port in ([5688, 8080, 5689] if os.environ["WORLDFLY_DAP"] == "1" else [5688, 8080]):
    with socket.socket() as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("127.0.0.1", port))
        except OSError as exc:
            raise SystemExit(f"Cannot start on 127.0.0.1:{port} ({exc}). Check existing services.")
PYPORT
MINDCLOUD_SERVICE_SESSION_ID=$("$python_bin" -c 'import uuid; print(uuid.uuid4())')
export MINDCLOUD_SERVICE_SESSION_ID
"$python_bin" scripts/verify_dependencies.py --da360-model "$DA360_MODEL_PATH" --yopo-model "$YOPO_MODEL_PATH" --yopo-strategy "$WORLDFLY_YOPO_STRATEGY"
"$python_bin" -u scripts/combined_server.py --host 127.0.0.1 --port 5688 &
api=$!
web=''
dap=''
cleanup() {
    kill "$api" ${dap:+"$dap"} ${web:+"$web"} 2>/dev/null || true
    wait || true
}
trap cleanup EXIT
trap 'exit 130' INT TERM
if [[ "$WORLDFLY_DAP" == 1 ]]; then
    "$python_bin" -u scripts/dap_preview.py &
    dap=$!
fi
for ((i=0;i<180;i++)); do
    kill -0 "$api" || exit 1
    if [[ -n "$dap" ]]; then
        kill -0 "$dap" || exit 1
        if ! curl --noproxy 127.0.0.1 -fs --max-time 2 http://127.0.0.1:5689/health |
            grep -Fq "$MINDCLOUD_SERVICE_SESSION_ID"; then
            sleep 1
            continue
        fi
    fi
    if curl --noproxy 127.0.0.1 -fs --max-time 2 http://127.0.0.1:5688/health >/dev/null &&
       curl --noproxy 127.0.0.1 -fs --max-time 2 http://127.0.0.1:5688/yopo/health |
       "$python_bin" -c '
import json, os, sys
try:
    health = json.load(sys.stdin)
except ValueError:
    sys.exit(1)
sys.exit(0 if isinstance(health, dict) and health.get("ok") is True and
         health.get("service_session_id") == os.environ["MINDCLOUD_SERVICE_SESSION_ID"] else 1)
'; then
        "$python_bin" -u scripts/serve.py 8080 &
        web=$!
        wait -n "$web" "$api" ${dap:+"$dap"}
        exit $?
    fi
    sleep 1
done
echo "Inference startup timed out" >&2
exit 1
