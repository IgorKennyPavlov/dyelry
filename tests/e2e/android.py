"""Offline Android checks for a disposable, explicitly selected Fold7 AVD."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile
import time
from xml.etree import ElementTree

PACKAGE = "com.ipdev.dyelry.e2e"
AVD = "Fold7_DYELry_E2E"
FLOWS = ("copy", "fresh", "cancel", "search")
SOURCE = "Alpha"
COPY = "Alpha(copy)"


def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)


def fixture():
    # Undated Sessions stay in the current list at every local day boundary.
    exercise = dict(id="press", title="Bench", sets=[dict(id="set", weight=60, reps=8)])
    return {
        "users": {"QA": True},
        "sessions": [dict(id="source", title=SOURCE, exercises=[exercise])],
        "templates": [dict(id=str(i), title=f"Plan{i:02}", exercises=[
            dict(id=f"item{i}", title=f"Movement{i}", sets=[])]) for i in range(12)],
        "exerciseData": {"Bench": dict(trackingMode="Reps", tensionPercentage=75, loadingDistribution={"Pecs": 80})},
    }


class Device:
    def __init__(self, serial):
        require(re.fullmatch(r"emulator-\d+", serial), "Pass one explicit Android emulator serial")
        self.serial = serial
        self.step = "verify target"
        self.last = []

    def adb(self, *args, data=None, binary=False):
        out = subprocess.run(["adb", "-s", self.serial, *args], input=data,
                             capture_output=True, timeout=25, check=True).stdout
        return out if binary else out.decode().strip()

    def shell(self, *args):
        return self.adb("shell", *args)

    def verify(self, apk):
        require(self.adb("get-state") == "device", "Emulator offline")
        require(self.adb("emu", "avd", "name").splitlines()[0] == AVD, f"Expected {AVD}")
        require(self.shell("getprop", "ro.kernel.qemu") == "1", "Expected an emulator")
        require(self.shell("getprop", "sys.boot_completed") == "1", "Boot incomplete")
        require(self.shell("getprop", "persist.sys.locale").startswith("en") or
                (not self.shell("getprop", "persist.sys.locale") and
                 self.shell("getprop", "ro.product.locale").startswith("en")), "Use an English AVD")
        installed = self.shell("pm", "path", PACKAGE)
        require(installed.startswith("package:") and "\n" not in installed, "Expected one installed QA package")
        digest = hashlib.sha256(apk.read_bytes()).hexdigest()
        require(self.shell("sha256sum", installed[8:]).split()[0] == digest, "Installed APK differs from --apk")
        require(self.shell("run-as", PACKAGE, "pwd").endswith("/" + PACKAGE), "Expected a debuggable QA build")
        return digest

    def launch(self):
        self.shell("am", "start", "-W", "-n", PACKAGE + "/.MainActivity")
        self.wait("Edit Alpha,")

    def reset(self, width):
        self.step = "reset QA fixtures"
        require(self.shell("pm", "clear", PACKAGE) == "Success", "Could not reset QA package")
        self.shell("wm", "size", "1080x2520" if width == "cover" else "840x1600")
        self.shell("wm", "density", "420")
        self.shell("settings", "put", "system", "font_scale", "1" if width == "cover" else "1.3")
        self.shell("cmd", "uimode", "night", "yes" if width == "cover" else "no")
        for name, entries in fixture().items():
            key = name if name == "users" else name + "-QA"
            directory = f"files/dyelry/{key}"
            payload = json.dumps({"version": 0 if name == "users" else 2, "state": {name: entries}})
            self.shell("run-as", PACKAGE, "mkdir", "-p", directory)
            self.adb("shell", "-T", "run-as", PACKAGE, "sh", "-c",
                     f"'cat > {directory}/{key}.json'", data=payload.encode())
        self.launch()

    def read(self, name):
        key = name + "-QA"
        return json.loads(self.shell("run-as", PACKAGE, "cat", f"files/dyelry/{key}/{key}.json"))["state"][name]

    def nodes(self):
        xml = self.adb("exec-out", "uiautomator", "dump", "/dev/tty")
        if "</hierarchy>" not in xml:
            return []
        tree = ElementTree.fromstring(xml[xml.index("<?xml"):xml.index("</hierarchy>")+12])
        return [node.attrib for node in tree.iter("node") if node.get("package") == PACKAGE]

    def wait(self, label, field=False, selected=False):
        self.step = f"expected {'selected ' if selected else ''}{label}"
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            nodes = self.nodes()
            self.last = [("selected " if n.get("selected") == "true" else "") +
                         (n["content-desc"] or n["text"]) for n in nodes if n["text"] or n["content-desc"]]
            for n in nodes:
                if field and not n["class"].endswith("EditText"):
                    continue
                if selected and n.get("selected") != "true":
                    continue
                if any(s == label or s.startswith(label + " ") or s.startswith(label + ",")
                       for s in (n["text"], n["content-desc"])):
                    return n
        raise RuntimeError(f"{self.step}, found {self.last}")

    def tap(self, label, field=False):
        node = self.wait(label, field)
        x, y, right, bottom = map(int, re.findall(r"\d+", node["bounds"]))
        self.shell("input", "tap", str((x+right)//2), str((y+bottom)//2))

    def type(self, label, text):
        self.tap(label, True)
        self.shell("input", "keyevent", "KEYCODE_MOVE_END")
        self.shell("input", "text", text)
        # A hardware keyboard may suppress the IME.
        if "mInputShown=true" in self.shell("dumpsys", "input_method"):
            self.shell("input", "keyevent", "BACK")

    def run(self, flow):
        if flow == "search":
            self.tap("Library")
            self.type("Template or movement", "Plan11")
            self.tap("Plan11, Exercises")
            self.wait("Movement11")
            self.shell("input", "keyevent", "BACK")
            self.wait("Edit, Plan11")
            return
        if flow == "copy":
            self.tap("Library")
            self.tap("Exercises")
            self.wait("Exercise or muscle")
            self.tap("Sessions")
        self.tap("Edit Alpha,")
        if flow == "cancel":
            self.tap("Delete session")
            self.tap("Cancel")
            self.wait("To templates")
            self.shell("am", "force-stop", PACKAGE)
            self.launch()
            require(self.read("sessions") == fixture()["sessions"], "Cancel changed the original")
            return
        self.type(SOURCE, "Draft")
        self.wait("AlphaDraft", field=True)
        self.tap("To templates")
        self.wait("Templates", selected=True)
        self.type("Template or movement", "Alpha")
        self.wait("Create session, " + COPY)
        copies = [row for row in self.read("templates") if row.get("title") == COPY]
        require(len(copies) == 1, f"Expected one saved Template, got {len(copies)}")
        self.tap("Create session, " + COPY)
        self.wait("AlphaDraft", field=True)
        sessions = self.read("sessions")
        require(len(sessions) == 2 and sessions[0]["title"] == SOURCE and sessions[1]["title"] == COPY,
                "Expected the saved source and exactly one copy")
        ex = sessions[1]["exercises"][0]
        require(ex["title"] == "Bench" and len(ex["sets"]) == 1 and ex["sets"][0]["planned"],
                "The new Session must contain one planned Bench set")

    def evidence(self, context, error):
        dest = Path(tempfile.mkdtemp(prefix="dyelry-e2e-"))
        context.update(step=self.step, observed=self.last, error=str(error))
        (dest / "failure.json").write_text(json.dumps(context, indent=2))
        print(f"Failure evidence in {dest}", flush=True)
        for name, cmd in [("screen.png", ["screencap", "-p"]), ("tree.xml", ["uiautomator", "dump", "/dev/tty"]),
                          ("app.log", ["logcat", "-d", "-t", "300", "ReactNativeJS:I", "AndroidRuntime:E", "*:S"])]:
            try:
                (dest / name).write_bytes(self.adb("exec-out", *cmd, binary=True))
            except subprocess.SubprocessError:
                pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--serial", required=True)
    parser.add_argument("--apk", required=True, type=Path)
    parser.add_argument("--revision", required=True)
    parser.add_argument("--flow", choices=FLOWS)
    parser.add_argument("--width", choices=("cover", "narrow"))
    args = parser.parse_args()
    device = Device(args.serial)
    digest = device.verify(args.apk)
    for width in [args.width] if args.width else ("cover", "narrow"):
        for flow in [args.flow] if args.flow else FLOWS:
            context = dict(serial=args.serial, avd=AVD, width=width, flow=flow, revision=args.revision, sha256=digest)
            print(f"{width} / {flow}", flush=True)
            try:
                device.reset(width)
                device.run(flow)
                print("PASS", flush=True)
            except Exception as error:
                device.evidence(context, error)
                raise


if __name__ == "__main__":
    main()
