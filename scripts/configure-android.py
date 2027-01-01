#!/usr/bin/env python3
"""Configura o projeto Android gerado pelo Capacitor (ícone, orientação retrato e tema escuro)."""

import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ANDROID_RES = ROOT / "android" / "app" / "src" / "main" / "res"
MANIFEST = ROOT / "android" / "app" / "src" / "main" / "AndroidManifest.xml"
BUILD_GRADLE = ROOT / "android" / "app" / "build.gradle"
ICON_SRC = ROOT / "assets" / "icon.png"

MIPMAP_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def apply_icons():
    if not ICON_SRC.exists() or not ANDROID_RES.exists():
        print("Icon source or Android res directory not found; skipping icon setup.")
        return
    try:
        from PIL import Image
    except ImportError:
        print("Pillow not installed; skipping icon resize.")
        return

    with Image.open(ICON_SRC).convert("RGBA") as src:
        for folder, px in MIPMAP_SIZES.items():
            target_dir = ANDROID_RES / folder
            target_dir.mkdir(parents=True, exist_ok=True)
            resized = src.resize((px, px), Image.LANCZOS)
            resized.save(target_dir / "ic_launcher.png")
            resized.save(target_dir / "ic_launcher_round.png")
            resized.save(target_dir / "ic_launcher_foreground.png")
    print("Android launcher icons updated.")


def apply_portrait_orientation():
    if not MANIFEST.exists():
        return
    text = MANIFEST.read_text(encoding="utf-8")
    if "android:screenOrientation" not in text:
        text = re.sub(
            r'(<activity\b[^>]*android:name="\.MainActivity")',
            r'\1\n            android:screenOrientation="portrait"',
            text,
            count=1,
        )
    ble_perms = [
        '<uses-permission android:name="android.permission.INTERNET" />',
        '<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />',
        '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
        '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />',
        '<uses-permission android:name="android.permission.USE_EXACT_ALARM" />',
        '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
        '<uses-permission android:name="android.permission.health.READ_HEART_RATE" />',
        '<uses-permission android:name="android.permission.health.READ_ACTIVE_CALORIES_BURNED" />',
        '<uses-permission android:name="android.permission.health.READ_DISTANCE" />',
        '<uses-permission android:name="android.permission.health.READ_STEPS" />',
        '<uses-permission android:name="android.permission.VIBRATE" />',
        '<uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />',
        '<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />',
        '<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />',
        '<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />',
        '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />',
        # Sem limite de versão: o GPS da corrida na rua também precisa dela no Android 12+
        '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />',
    ]
    missing = [p for p in ble_perms if p.split('"')[1] not in text]
    if missing:
        block = "\n    ".join(missing)
        text = text.replace("<application", f"    {block}\n\n    <application", 1)
    MANIFEST.write_text(text, encoding="utf-8")
    print("Portrait orientation and BLE permissions configured in AndroidManifest.xml.")


def apply_dark_styles():
    values_dir = ANDROID_RES / "values"
    if not values_dir.exists():
        return
    colors_xml = values_dir / "colors.xml"
    colors_xml.write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="colorPrimary">#050508</color>\n'
        '    <color name="colorPrimaryDark">#050508</color>\n'
        '    <color name="colorAccent">#ef4444</color>\n'
        "</resources>\n",
        encoding="utf-8",
    )
    bg_xml = values_dir / "ic_launcher_background.xml"
    bg_xml.write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="ic_launcher_background">#07070c</color>\n'
        "</resources>\n",
        encoding="utf-8",
    )
    print("Dark Android colors.xml and ic_launcher_background.xml configured.")


def apply_version_code():
    if not BUILD_GRADLE.exists():
        return
    run_num = int(os.environ.get("GITHUB_RUN_NUMBER", "1"))
    version_code = 100 + run_num
    version_name = f"4.0.{run_num}"
    text = BUILD_GRADLE.read_text(encoding="utf-8")
    text = re.sub(r"versionCode\s+\d+", f"versionCode {version_code}", text, count=1)
    text = re.sub(r'versionName\s+"[^"]*"', f'versionName "{version_name}"', text, count=1)
    if "signingConfigs" not in text:
        signing_block = (
            "    signingConfigs {\n"
            "        debug {\n"
            '            storeFile file(System.getProperty("user.home") + "/.android/debug.keystore")\n'
            '            storePassword "android"\n'
            '            keyAlias "androiddebugkey"\n'
            '            keyPassword "android"\n'
            "        }\n"
            "    }\n"
            "    buildTypes {"
        )
        text = text.replace("    buildTypes {", signing_block, 1)
    BUILD_GRADLE.write_text(text, encoding="utf-8")
    print(f"Android versionCode={version_code}, versionName={version_name} and explicit debug signingConfig configured.")


if __name__ == "__main__":
    apply_icons()
    apply_portrait_orientation()
    apply_dark_styles()
    apply_version_code()


vars_gradle = os.path.join('android', 'variables.gradle')
if os.path.exists(vars_gradle):
    vg = open(vars_gradle, encoding='utf-8').read()
    vg2 = vg.replace('minSdkVersion = 22', 'minSdkVersion = 26')
    if vg2 != vg:
        open(vars_gradle, 'w', encoding='utf-8').write(vg2)
        print('Updated minSdkVersion = 26 in variables.gradle')
