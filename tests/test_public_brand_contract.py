"""Public Diff-WorldFly branding and legacy runtime compatibility contract."""

from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def read(relative: str) -> str:
    return (ROOT / relative).read_text(encoding="utf-8")


def test_public_surfaces_use_diff_worldfly_brand():
    expected = {
        "README.md": "# Diff-WorldFly",
        "docs/USER_GUIDE.zh-CN.md": "# Diff-WorldFly 中文使用指南",
        "docs/ARCHITECTURE.zh-CN.md": "# Diff-WorldFly 系统架构",
        ".github/CONTRIBUTING.md": "感谢参与 Diff-WorldFly",
        "NOTICE": "Diff-WorldFly\n",
        "index.html": "<title>Diff-WorldFly</title>",
    }
    for relative, marker in expected.items():
        assert marker in read(relative), f"{relative} is missing the public Diff-WorldFly brand"

    html = read("index.html")
    main = read("src/main.js")
    assert "Start Simulation" in html
    assert "diff-white.png" in html and "diff-color.png" in read("README.md")
    assert "Google 3D Tiles Flight</title>" not in html
    assert "Start Google 3D Tiles Flight" not in html
    assert "Start Google 3D Tiles Flight" not in main
    assert "Diff-WorldFly running at" in read("scripts/serve.py")
    assert "Diff-WorldFly container server listening" in read("scripts/server.js")


def test_public_assets_and_repository_links_use_new_slug():
    new_assets = (
        "docs/assets/demo/diff-worldfly-demo-overview.gif",
        "docs/assets/architecture/diff-worldfly-architecture.png",
        "docs/assets/architecture/diff-worldfly-system-architecture.svg",
        "docs/assets/architecture/diff-worldfly-system-architecture.png",
        "docs/assets/architecture/diff-worldfly-system-architecture.pdf",
        "docs/assets/architecture/diff-worldfly-system-architecture.html",
        "docs/assets/architecture/diff-worldfly-system-architecture.QA.md",
    )
    old_assets = (
        "docs/assets/demo/fastlab-world-fly-demo-overview.gif",
        "docs/assets/architecture/fastlab-world-fly-closed-loop-architecture-20260818.jpg",
        "docs/assets/demo/mindcloud-demo-overview.gif",
        "docs/assets/architecture/mindcloud-system-architecture.svg",
        "docs/assets/architecture/mindcloud-system-architecture.png",
        "docs/assets/architecture/mindcloud-system-architecture.pdf",
        "docs/assets/architecture/mindcloud-system-architecture.html",
        "docs/assets/architecture/mindcloud-system-architecture.QA.md",
    )
    assert all((ROOT / relative).is_file() for relative in new_assets)
    assert all(not (ROOT / relative).exists() for relative in old_assets)

    readme = read("README.md")
    assert "github.com/DifferentialRobotics/Diff-WorldFly" in readme
    assert "docs/ARCHITECTURE.zh-CN.md" in readme
    assert "docs/SETUP.zh-CN.md" in readme
    assert "docs/assets/demo/diff-worldfly-demo-overview.gif" in readme
    assert "fastlab-world-fly-" not in readme
    assert "github.com/superboySB/MindCloud_World_Fly" in readme

    issue_config = read(".github/ISSUE_TEMPLATE/config.yml")
    assert "github.com/DifferentialRobotics/Diff-WorldFly/security/advisories/new" in issue_config
    assert "github.com/cn-ryw/MindCloud_World_Fly" not in issue_config

    architecture_svg = read(
        "docs/assets/architecture/diff-worldfly-system-architecture.svg"
    )
    assert 'xmlns="urn:diff-worldfly:architecture-diagram:1"' in architecture_svg
    assert "mindcloud.example" not in architecture_svg

    architecture_guide = read("docs/ARCHITECTURE.zh-CN.md")
    assert (
        "assets/architecture/diff-worldfly-architecture.png"
        in architecture_guide
    )


def test_internal_legacy_identifiers_remain_compatible():
    assert "MINDCLOUD_WEB_HOST" in read("scripts/start-all.sh")
    assert "mindcloud_cesium_ion_token" in read("src/cesium-token.js")
    assert "application/x-mindcloud-rgba8" in read("src/panorama-sensor.js")
    assert "application/x-mindcloud-rgba8" in read("scripts/da360_server.py")
    assert "/opt/mindcloud-da360" in read("docker/Dockerfile.da360")


def test_google_tiles_attribution_is_explicitly_on_screen():
    world = read("src/cesium-world.js")
    html = read("index.html")
    assert "showCreditsOnScreen: true" in world
    assert "above the bottom-edge Cesium/Google credits" in html
    assert "bottom: 48px" in html
