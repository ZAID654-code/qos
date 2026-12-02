// QOS Night (LunariaOS-style): one floating glass dock at the bottom with Start, apps, tray, clock. No top bar.
panels().forEach(function (p) { p.remove() })
var dock = new Panel
dock.location = "bottom"
dock.height = 2 * Math.floor(gridUnit * 3.4 / 2)
dock.alignment = "center"
dock.minimumLength = gridUnit * 62
dock.maximumLength = gridUnit * 62
dock.hiding = "none"
try { dock.floating = true } catch (e) {}
var start = dock.addWidget("org.kde.plasma.icon")
start.currentConfigGroup = ["General"]
start.writeConfig("url", "file:///usr/share/applications/qos-launchpad.desktop")
dock.addWidget("org.kde.plasma.marginsseparator")
var tasks = dock.addWidget("org.kde.plasma.icontasks")
tasks.currentConfigGroup = ["General"]
tasks.writeConfig("launchers", ["applications:org.kde.dolphin.desktop","applications:org.gnome.Epiphany.desktop","applications:org.kde.konsole.desktop","applications:qos-notes.desktop","applications:qos-store.desktop","applications:qos-weather.desktop","applications:qos-calendar.desktop","applications:qos-photos.desktop","applications:qos-music.desktop","applications:qos-monitor.desktop","applications:qos-control.desktop","applications:systemsettings.desktop"])
tasks.writeConfig("iconSpacing", 1)
tasks.writeConfig("maxStripes", 1)
tasks.writeConfig("indicateAudioStreams", true)
dock.addWidget("org.kde.plasma.marginsseparator")
var tray = dock.addWidget("org.kde.plasma.systemtray")
try { var tc = desktopById(tray.readConfig("SystrayContainmentId")); tc.currentConfigGroup = ["General"]; tc.writeConfig("hiddenItems", ["org.kde.plasma.keyboardlayout","org.kde.plasma.keyboardindicator","org.kde.plasma.devicenotifier","org.kde.kdeconnect","org.kde.plasma.clipboard","org.kde.plasma.manage-inputmethod","org.kde.kscreen","org.kde.plasma.printmanager"]) } catch (e) {}
var clock = dock.addWidget("org.kde.plasma.digitalclock")
clock.currentConfigGroup = ["Appearance"]
clock.writeConfig("showDate", "true")
clock.writeConfig("dateFormat", "custom")
clock.writeConfig("customDateFormat", "ddd d MMM")
dock.addWidget("org.kde.plasma.trash")
var ds = desktopsForActivity(currentActivity());
for (var j = 0; j < ds.length; j++) {
    ds[j].wallpaperPlugin = "org.kde.image";
    ds[j].currentConfigGroup = ["Wallpaper", "org.kde.image", "General"];
    ds[j].writeConfig("Image", "file:///usr/share/backgrounds/qos/" + (new Date().getHours() >= 7 && new Date().getHours() < 19 ? "qos-aurora.jpg" : "qos-night.jpg"));
}
