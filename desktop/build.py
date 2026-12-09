#!/usr/bin/env python3
"""Builds the Qasid desktop apps into desktop/dist:

  Qasid-<version>-windows.exe    Windows (needs csc.exe from .NET Framework 4, so build on Windows)
  qasid_<version>_all.deb         Debian / Ubuntu / Mint
  Qasid-<version>-linux.tar.gz    any Linux (install.sh, no root needed)
  Qasid-<version>-macos.zip       macOS (Qasid.app)

Each one opens https://qasid.thevellora.co.in in its own app window using the Chrome/Edge already installed,
so Google sign-in works (Google refuses sign-in inside embedded browsers such as Electron's).
Version: package.json. Needs Python 3 with Pillow.   Run: python desktop/build.py
"""
import gzip, io, json, os, re, shutil, subprocess, tarfile, tempfile, time, zipfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DIST = os.path.join(HERE, "dist")
VERSION = json.load(open(os.path.join(ROOT, "package.json"), encoding="utf8"))["version"]
ICON = Image.open(os.path.join(ROOT, "client", "public", "icons", "icon-512.png")).convert("RGBA")
NOW = int(time.time())
read = lambda *p: open(os.path.join(HERE, *p), "rb").read()


def windows():
    csc = os.path.expandvars(r"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe")
    if not os.path.exists(csc):
        print("skip Windows: csc.exe not found (build on Windows)"); return
    with tempfile.TemporaryDirectory() as t:
        ico = os.path.join(t, "qasid.ico")
        ICON.save(ico, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
        src = read("windows", "Qasid.cs").decode("utf8")
        src = re.sub(r'Version\("[\d.]+"\)', f'Version("{VERSION}.0")', src)
        cs = os.path.join(t, "Qasid.cs"); open(cs, "w", encoding="utf8").write(src)
        out = os.path.join(DIST, f"Qasid-{VERSION}-windows.exe")
        subprocess.run([csc, "/nologo", "/optimize+", "/target:winexe", f"/win32icon:{ico}", f"/out:{out}", cs], check=True)
    print("built", out)


def tar_add(tar, name, data, mode=0o644):
    info = tarfile.TarInfo(name); info.size = len(data); info.mode = mode; info.mtime = NOW
    info.uname = info.gname = "root"
    tar.addfile(info, io.BytesIO(data))


def tar_dir(tar, name):
    info = tarfile.TarInfo(name); info.type = tarfile.DIRTYPE; info.mode = 0o755; info.mtime = NOW
    info.uname = info.gname = "root"
    tar.addfile(info)


def png(size):
    b = io.BytesIO(); ICON.resize((size, size), Image.LANCZOS).save(b, "PNG"); return b.getvalue()


def lf(data):  # scripts must have Unix line endings
    return data.replace(b"\r\n", b"\n")


def linux_tar():
    out = os.path.join(DIST, f"Qasid-{VERSION}-linux.tar.gz")
    d = f"qasid-{VERSION}/"
    with tarfile.open(out, "w:gz") as tar:
        tar_dir(tar, d)
        tar_add(tar, d + "qasid", lf(read("linux", "qasid")), 0o755)
        tar_add(tar, d + "install.sh", lf(read("linux", "install.sh")), 0o755)
        tar_add(tar, d + "qasid.desktop", lf(read("linux", "qasid.desktop")))
        tar_add(tar, d + "qasid.png", png(512))
    print("built", out)


def linux_deb():
    data = io.BytesIO()
    with tarfile.open(fileobj=data, mode="w:gz") as tar:
        for p in ["./", "./usr/", "./usr/bin/", "./usr/share/", "./usr/share/applications/", "./usr/share/icons/",
                  "./usr/share/icons/hicolor/"]:
            tar_dir(tar, p)
        tar_add(tar, "./usr/bin/qasid", lf(read("linux", "qasid")), 0o755)
        tar_add(tar, "./usr/share/applications/qasid.desktop", lf(read("linux", "qasid.desktop")))
        for s in (48, 128, 256, 512):
            base = f"./usr/share/icons/hicolor/{s}x{s}/"
            tar_dir(tar, base); tar_dir(tar, base + "apps/")
            tar_add(tar, base + "apps/qasid.png", png(s))
    control = (f"Package: qasid\nVersion: {VERSION}\nArchitecture: all\nMaintainer: shahnavazpathan <109022452+shahnavazpathan@users.noreply.github.com>\n"
               "Section: web\nPriority: optional\nRecommends: chromium | google-chrome-stable | microsoft-edge-stable\n"
               "Homepage: https://qasid.thevellora.co.in\n"
               "Description: Qasid: live IPO GMP, subscription, planner and allotment results\n"
               " Opens Qasid in its own app window using Chrome, Chromium, Edge or Brave.\n").encode()
    ctrl = io.BytesIO()
    with tarfile.open(fileobj=ctrl, mode="w:gz") as tar:
        tar_dir(tar, "./")
        tar_add(tar, "./control", control)
    out = os.path.join(DIST, f"qasid_{VERSION}_all.deb")
    with open(out, "wb") as f:  # a .deb is an "ar" archive of these three members, in this order
        f.write(b"!<arch>\n")
        for name, body in (("debian-binary", b"2.0\n"), ("control.tar.gz", ctrl.getvalue()), ("data.tar.gz", data.getvalue())):
            f.write(f"{name:<16}{NOW:<12}{0:<6}{0:<6}{'100644':<8}{len(body):<10}`\n".encode())
            f.write(body)
            if len(body) % 2: f.write(b"\n")
    print("built", out)


def macos():
    out = os.path.join(DIST, f"Qasid-{VERSION}-macos.zip")
    icns = io.BytesIO(); ICON.save(icns, "ICNS")
    plist = read("macos", "Info.plist").replace(b"@VERSION@", VERSION.encode())

    def add(z, name, data, mode):
        info = zipfile.ZipInfo(name, time.localtime(NOW)[:6])
        info.create_system = 3  # Unix, so the permission bits below are honoured
        info.external_attr = mode << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, data)

    with zipfile.ZipFile(out, "w") as z:
        for d in ("Qasid.app/", "Qasid.app/Contents/", "Qasid.app/Contents/MacOS/", "Qasid.app/Contents/Resources/"):
            add(z, d, b"", 0o40755)
        add(z, "Qasid.app/Contents/Info.plist", lf(plist), 0o100644)
        add(z, "Qasid.app/Contents/MacOS/qasid", lf(read("macos", "qasid")), 0o100755)
        add(z, "Qasid.app/Contents/Resources/qasid.icns", icns.getvalue(), 0o100644)
    print("built", out)


if __name__ == "__main__":
    shutil.rmtree(DIST, ignore_errors=True); os.makedirs(DIST)
    print("Qasid desktop", VERSION)
    windows(); linux_deb(); linux_tar(); macos()
