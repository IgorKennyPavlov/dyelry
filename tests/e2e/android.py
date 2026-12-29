"""Offline Android checks for a disposable, explicitly selected Fold7 AVD."""
import argparse
import datetime as dt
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
FLOWS = ("copy", "fresh", "cancel", "search", "bodyweight", "draft", "progress", "details", "assignment")
SOURCE = "Alpha"
COPY = "Alpha(copy)"


def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)


def bounds(node):
    return tuple(map(int, re.findall(r"-?\d+", node["bounds"])))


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


def completed_fixture(assisted=False):
    entries = fixture()
    entries["templates"] = []
    start = dt.datetime.now(dt.timezone.utc) - dt.timedelta(seconds=60)
    entry = dict(id="trial", reps=8, start=start.isoformat(timespec="milliseconds"),
                 end=(start + dt.timedelta(seconds=30)).isoformat(timespec="milliseconds"))
    if assisted:
        entry["bodyLoad"] = dict(kind="assisted", body=80, amount=55)
        entries["exerciseData"]["Bench"]["bodyWeightRate"] = 65
    else:
        entry["weight"] = 60
    entries["sessions"][0]["exercises"][0]["sets"] = [entry]
    return entries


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

    def reset(self, width, flow):
        self.step = "reset QA fixtures"
        require(self.shell("pm", "clear", PACKAGE) == "Success", "Could not reset QA package")
        self.shell("wm", "size", "1080x2520" if width == "cover" else "840x1600")
        self.shell("wm", "density", "420")
        self.shell("settings", "put", "system", "font_scale", "1" if width == "cover" else "1.3")
        self.shell("cmd", "uimode", "night", "yes" if width == "cover" else "no")
        assisted = flow in ("bodyweight", "progress")
        seed = completed_fixture(assisted) if assisted or flow in ("details", "assignment") else fixture()
        if flow == "assignment":
            seed["exerciseData"] = {}
        for name, entries in seed.items():
            key = name if name == "users" else name + "-QA"
            directory = f"files/dyelry/{key}"
            payload = json.dumps({"version": 0 if name == "users" else (3 if assisted else 2), "state": {name: entries}})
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

    def wait(self, label, field=False, selected=False, checked=None, exact=False, scroll_down=False):
        def matches(value):
            if exact:
                return value.casefold() == label.casefold()
            return value == label or value.startswith((label + " ", label + ","))

        self.step = f"expected {'selected ' if selected else ''}{label}"
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            nodes = self.nodes()
            self.last = [("selected " if n.get("selected") == "true" else "") +
                         (n["content-desc"] or n["text"]) for n in nodes if n["text"] or n["content-desc"]]
            clipped_bottom = None
            for n in nodes:
                if field and not n["class"].endswith("EditText"):
                    continue
                if selected and n.get("selected") != "true":
                    continue
                if checked is not None and n.get("checked") != str(checked).lower():
                    continue
                if matches(n["text"]) or matches(n["content-desc"]):
                    left, top, right, bottom = bounds(n)
                    if right > left and bottom > top:
                        return n
                    # Foldable accessibility trees may expose clipped children with inverted
                    # bounds. A tap at their midpoint can hit the fixed footer instead.
                    clipped_bottom = bottom
                    break
            # Android can also omit offscreen rows entirely. Search down only when requested.
            if scroll_down or clipped_bottom is not None:
                scroll = next((v for v in nodes if v["class"].endswith("ScrollView") and v["scrollable"] == "true"), None)
                if scroll:
                    x, y, end, base = bounds(scroll)
                    center = str((x + end) // 2)
                    start, finish = str(base - (base-y)//5), str(y + (base-y)//5)
                    if clipped_bottom is not None and clipped_bottom <= y:
                        start, finish = finish, start
                    self.shell("input", "swipe", center, start, center, finish, "350")
        raise RuntimeError(f"{self.step}, found {self.last}")

    def tap(self, label, field=False, exact=False, scroll_down=False):
        node = self.wait(label, field, exact=exact, scroll_down=scroll_down)
        x, y, right, bottom = bounds(node)
        self.shell("input", "tap", str((x+right)//2), str((y+bottom)//2))

    def type(self, label, text):
        self.tap(label, True)
        self.shell("input", "keyevent", "KEYCODE_MOVE_END")
        self.shell("input", "text", text)
        # A hardware keyboard may suppress the IME.
        if "mInputShown=true" in self.shell("dumpsys", "input_method"):
            self.shell("input", "keyevent", "BACK")

    def bodyweight(self):
        self.tap("Review negative load")
        self.wait("Check these sets")
        self.tap("80 × 65% - 55 = -3 kg")
        self.wait("Body weight (kg)")
        self.tap("Decrease Assistance (kg)")
        self.tap("Decrease Assistance (kg)")
        self.wait("Effective load (65%) · 2 kg")
        self.tap("Save set")
        # The live rest timer keeps UI Automator from reaching idle. Wait for the write itself.
        self.step = "wait for the corrected measurement to persist"
        deadline = time.monotonic() + 10
        while self.read("sessions")[0]["exercises"][0]["sets"][0]["bodyLoad"]["amount"] != 50:
            require(time.monotonic() < deadline, self.step)
            time.sleep(0.2)
        self.shell("am", "force-stop", PACKAGE)
        self.launch()
        saved = self.read("sessions")[0]["exercises"][0]["sets"][0]
        require(saved["bodyLoad"] == dict(kind="assisted", body=80, amount=50) and "weight" not in saved,
                "Expected measured inputs without derived weight")
        require("Review negative load" not in self.last, "Warning persisted after correction")
        self.tap("Library")
        self.tap("Exercises")
        self.tap("Bench, Reps")
        self.wait("Bodyweight exercise", checked=True)
        self.tap("Bodyweight exercise")
        self.wait("Bodyweight exercise", checked=False)
        self.tap("Save")
        self.wait("Convert to weight?")
        self.tap("Cancel")
        require("bodyLoad" in self.read("sessions")[0]["exercises"][0]["sets"][0],
                "Cancel converted the measurement")
        self.tap("Save")
        self.tap("Convert to weight")
        self.wait("Exercise or muscle")
        self.shell("am", "force-stop", PACKAGE)
        self.launch()
        converted = self.read("sessions")[0]["exercises"][0]["sets"][0]
        require(converted.get("weight") == 2 and "bodyLoad" not in converted,
                "Expected exactly one ordinary weight after confirmation")
        require("bodyWeightRate" not in self.read("exerciseData")["Bench"], "Stale percentage")

    def draft(self):
        self.tap("Edit Alpha,")
        self.type(SOURCE, "Draft")
        self.wait("AlphaDraft", field=True)
        self.tap("Progress")
        self.wait("Muscles")
        self.shell("input", "keyevent", "BACK")
        self.wait("AlphaDraft", field=True)
        self.shell("input", "keyevent", "BACK")
        self.wait("Discard unsaved changes?")
        self.tap("Cancel", exact=True)
        self.wait("AlphaDraft", field=True)
        self.shell("input", "keyevent", "BACK")
        self.tap("Discard", exact=True)
        self.wait("Edit Alpha,")
        require(self.read("sessions") == fixture()["sessions"], "Discard changed the saved Session")

    def progress(self):
        self.tap("Progress")
        self.wait("Muscles")
        self.tap("Volume")
        self.tap("Incomplete weight results.")
        self.tap("80 × 65% - 55 = -3 kg")
        self.wait("Body weight (kg)")
        self.shell("input", "keyevent", "BACK")
        self.wait("Volume", selected=True)
        self.tap("Exercises")
        self.tap("Bench")
        self.wait("Max weight")
        self.shell("input", "keyevent", "BACK")
        self.wait("Exercises", selected=True)
        self.shell("input", "keyevent", "BACK")
        self.wait("Edit Alpha,")

    def details(self):
        self.tap("Progress")
        self.tap("Reporting period")
        self.tap("Last 30 days", exact=True)
        self.tap("Pecs")
        self.wait("Back", exact=True)
        self.wait("Sets", selected=True)
        require("Muscles" not in self.last, "Overview controls are accessible behind muscle detail")
        self.tap("Volume", exact=True)
        self.tap("Reporting period")
        self.tap("Last 90 days", exact=True)
        self.wait("Volume", selected=True)
        self.tap("Back", exact=True)
        self.wait("Muscles", selected=True)
        self.wait("Reporting period, Last 90 days")
        self.wait("Volume", selected=True)
        self.wait("Pecs", selected=True)

        self.tap("Exercises", exact=True)
        self.type("Search", "Ben")
        self.tap("Bench")
        self.wait("Max weight", selected=True)
        require("Muscles" not in self.last, "Overview controls are accessible behind exercise detail")
        self.tap("Previous period")
        self.wait("No sets in this period")
        self.wait("Bench", exact=True)
        self.tap("Next period")
        self.wait("Max weight", selected=True)
        self.shell("input", "keyevent", "BACK")
        self.wait("Exercises", selected=True)
        self.wait("Ben", field=True)
        self.wait("Bench", selected=True)

    def assignment(self):
        self.tap("Progress")
        self.tap("Exercises", exact=True)
        self.tap("Review unassigned")
        self.tap("Bench")
        self.wait("Max weight", selected=True)
        self.tap("Bench, Unassigned", scroll_down=True)
        self.wait("Exercise Data", exact=True)
        self.shell("input", "keyevent", "BACK")
        self.tap("Bench, Unassigned", scroll_down=True)
        self.tap("Add muscle group", scroll_down=True)
        self.tap("+ Pecs", scroll_down=True)
        self.tap("Save", exact=True)
        self.wait("Exercises", selected=True)
        self.wait("Muscle data for 1 of 1 sets")
        require("Review unassigned" not in self.last, "Last assignment left the missing list open")

    def run(self, flow):
        if flow == "assignment":
            self.assignment()
            return
        if flow == "details":
            self.details()
            return
        if flow == "draft":
            self.draft()
            return
        if flow == "progress":
            self.progress()
            return
        if flow == "bodyweight":
            self.bodyweight()
            return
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
        plan = copies[0]["exercises"][0]["sets"]
        require(len(plan) == 1 and set(plan[0]) == {"id"}, "Template retained a measurement")
        self.tap("Create session, " + COPY)
        self.wait("AlphaDraft", field=True)
        sessions = self.read("sessions")
        require(len(sessions) == 2 and sessions[0]["title"] == SOURCE and sessions[1]["title"] == COPY,
                "Expected the saved source and exactly one copy")
        ex = sessions[1]["exercises"][0]
        require(ex["title"] == "Bench" and len(ex["sets"]) == 1 and ex["sets"][0]["planned"],
                "The new Session must contain one planned Bench set")
        require(set(ex["sets"][0]) == {"id", "planned"}, "Planned set retained a measurement")

    def evidence(self, context, error):
        dest = Path(tempfile.mkdtemp(prefix="dyelry-e2e-"))
        context.update(step=self.step, observed=self.last, error=str(error))
        (dest / "failure.json").write_text(json.dumps(context, indent=2))
        print(f"Failure evidence in {dest}", flush=True)
        for name, cmd in [("screen.png", ["screencap", "-p"]), ("tree.xml", ["uiautomator", "dump", "/dev/tty"]),
                          ("app.log", ["logcat", "-d", "-t", "300", "ReactNativeJS:I", "AndroidRuntime:E", "*:S"])]:
            try:
                data = self.adb("exec-out", *cmd, binary=True)
                if name == "screen.png" and b"\x89PNG" in data:
                    data = data[data.index(b"\x89PNG"):]
                if name == "tree.xml" and b"</hierarchy>" in data:
                    data = data[data.index(b"<?xml"):data.index(b"</hierarchy>")+12]
                (dest / name).write_bytes(data)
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
                device.reset(width, flow)
                device.run(flow)
                print("PASS", flush=True)
            except Exception as error:
                device.evidence(context, error)
                raise


if __name__ == "__main__":
    main()
