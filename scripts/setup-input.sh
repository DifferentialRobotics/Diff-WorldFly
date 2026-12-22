#!/usr/bin/env bash
# Check or configure Linux input permissions for RC transmitters (RadioMaster T8L / WebHID / Gamepad).
set -Eeuo pipefail

SCRIPT_PATH="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/$(basename -- "${BASH_SOURCE[0]}")"
RULE_FILE="/etc/udev/rules.d/99-google-tiles-flight-input.rules"

usage() {
    cat <<'EOF'
Usage:
  ./scripts/setup-input.sh --status    Print T8L serial/HID/gamepad status (default)
  ./scripts/setup-input.sh --install   Install Linux udev rules for T8L/WebHID access
  ./scripts/setup-input.sh -h, --help  Show this help
EOF
}

die() {
    echo "ERROR: $*" >&2
    exit 1
}

js_device_name() {
    local js_base="${1##*/}"
    [[ -r /proc/bus/input/devices ]] || return 0
    awk -v target="$js_base" '
        BEGIN { RS=""; FS="\n" }
        $0 ~ ("Handlers=.*" target) {
            for (i = 1; i <= NF; i++) {
                if ($i ~ /^N: Name=/) {
                    name = $i
                    sub(/^N: Name="/, "", name)
                    sub(/"$/, "", name)
                    print name
                    exit
                }
            }
        }
    ' /proc/bus/input/devices
}

print_input_status() {
    local js_devices=()
    local hid_devices=()
    local blocked_hid=()
    local t8l_devices=()
    local blocked_t8l=()
    local dev

    shopt -s nullglob
    js_devices=(/dev/input/js*)
    hid_devices=(/dev/hidraw*)
    t8l_devices=(/dev/serial/by-id/*RADIOMASTER*)
    shopt -u nullglob

    echo "Input devices:"

    if ((${#js_devices[@]} > 0)); then
        echo "  Gamepad API: found ${#js_devices[@]} joystick device(s)."
        for dev in "${js_devices[@]}"; do
            local name
            name="$(js_device_name "$dev" || true)"
            if [[ -n "$name" ]]; then
                echo "    - $dev ($name)"
            else
                echo "    - $dev"
            fi
        done
    else
        echo "  Gamepad API: no /dev/input/js* joystick detected."
    fi

    if ((${#hid_devices[@]} > 0)); then
        for dev in "${hid_devices[@]}"; do
            [[ -r "$dev" && -w "$dev" ]] || blocked_hid+=("$dev")
        done
        if ((${#blocked_hid[@]} > 0)); then
            echo "  WebHID: ${#blocked_hid[@]} hidraw device(s) need permission."
            echo "          Run: ./scripts/setup-input.sh --install"
        else
            echo "  WebHID: hidraw permissions look usable."
        fi
    else
        echo "  WebHID: no hidraw device detected yet."
    fi

    if ((${#t8l_devices[@]} > 0)); then
        for dev in "${t8l_devices[@]}"; do
            local target
            target="$(readlink -f "$dev" 2>/dev/null || true)"
            if [[ -r "$dev" && -w "$dev" ]]; then
                echo "  T8L Web Serial: $dev -> ${target:-unknown} (ready)"
            else
                blocked_t8l+=("$dev")
                echo "  T8L Web Serial: $dev -> ${target:-unknown} (permission required)"
            fi
        done
        if ((${#blocked_t8l[@]} > 0)); then
            echo "                  Run: ./scripts/setup-input.sh --install"
        fi
    else
        echo "  T8L Web Serial: RadioMaster serial device not detected."
    fi

    if ((${#js_devices[@]} == 0 && ${#hid_devices[@]} == 0 && ${#t8l_devices[@]} == 0)); then
        echo "  No controller is connected. Keyboard control is available."
        echo "  Plug in T8L/gamepad, or use Settings -> Connect T8L / Connect HID."
    fi
}

install_input_rules() {
    local target_user="${TARGET_USER:-${SUDO_USER:-${USER:-}}}"

    if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
        command -v sudo >/dev/null 2>&1 || die "sudo is required to install udev rules."
        [[ -n "$target_user" ]] || target_user="$(id -un)"
        echo "Installing input permission rules with sudo..."
        exec sudo env TARGET_USER="$target_user" "$SCRIPT_PATH" --install
    fi

    if ! getent group plugdev >/dev/null 2>&1; then
        groupadd plugdev 2>/dev/null || true
    fi

    local tmp
    tmp="$(mktemp)"
    cat > "$tmp" <<'EOF'
# Diff-WorldFly input access.
# Allows Chrome Gamepad API, WebHID, and Web Serial to read RC transmitters.
ACTION=="add|change", SUBSYSTEM=="input", ENV{ID_INPUT_JOYSTICK}=="1", TAG+="uaccess", MODE="0660"

# RadioMaster T8L processed-channel VCP (VID:PID 19f5:5740).
ACTION=="add|change", SUBSYSTEM=="tty", ATTRS{idVendor}=="19f5", ATTRS{idProduct}=="5740", TAG+="uaccess", GROUP="dialout", MODE="0660"

# RadioMaster / OpenTX / EdgeTX / common STM32 HID devices.
ACTION=="add|change", SUBSYSTEM=="hidraw", ATTRS{idVendor}=="1209", TAG+="uaccess", MODE="0660"
ACTION=="add|change", SUBSYSTEM=="hidraw", ATTRS{idVendor}=="0483", TAG+="uaccess", MODE="0660"

# FrSky and Jumper-style USB HID.
ACTION=="add|change", SUBSYSTEM=="hidraw", ATTRS{idVendor}=="2341", TAG+="uaccess", MODE="0660"

# Fallback for systems that rely on the plugdev group.
ACTION=="add|change", SUBSYSTEM=="hidraw", GROUP="plugdev", MODE="0660"
EOF
    install -m 0644 "$tmp" "$RULE_FILE"
    rm -f "$tmp"

    if [[ -n "$target_user" ]] && id "$target_user" >/dev/null 2>&1 && getent group plugdev >/dev/null 2>&1; then
        usermod -aG plugdev "$target_user" || true
    fi
    if [[ -n "$target_user" ]] && id "$target_user" >/dev/null 2>&1 && getent group dialout >/dev/null 2>&1; then
        usermod -aG dialout "$target_user" || true
    fi

    if command -v udevadm >/dev/null 2>&1; then
        udevadm control --reload-rules || true
        udevadm trigger || true
    fi

    echo "Installed: $RULE_FILE"
    if [[ -n "$target_user" ]]; then
        echo "User $target_user is in plugdev/dialout if those groups exist."
    fi
    echo "Reconnect the RC transmitter/gamepad. If group membership changed, log out and back in."
}

case "${1:---status}" in
    --status|--input-status)
        print_input_status
        ;;
    --install|--setup-input)
        install_input_rules
        ;;
    -h|--help)
        usage
        ;;
    *)
        usage >&2
        die "Unknown option: $1"
        ;;
esac
