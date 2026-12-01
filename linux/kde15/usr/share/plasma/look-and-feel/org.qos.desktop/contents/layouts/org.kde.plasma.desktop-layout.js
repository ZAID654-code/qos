// QOS menu bar (dock is Latte)
var panel = new Panel
panel.location = "top"
panel.height = 2 * Math.floor(gridUnit * 1.7 / 2)
var kickoff = panel.addWidget("org.kde.plasma.kickoff")
kickoff.currentConfigGroup = ["General"]
kickoff.writeConfig("icon", "start-here")
kickoff.currentConfigGroup = ["Shortcuts"]
kickoff.writeConfig("global", "Alt+F1")
panel.addWidget("org.kde.plasma.appmenu")
panel.addWidget("org.kde.plasma.panelspacer")
panel.addWidget("org.kde.plasma.systemtray")
var clock = panel.addWidget("org.kde.plasma.digitalclock")
clock.currentConfigGroup = ["Appearance"]
clock.writeConfig("showDate", "true")
clock.writeConfig("dateFormat", "custom")
clock.writeConfig("customDateFormat", "ddd MMM d")
clock.writeConfig("dateDisplayFormat", "BesideTime")
var desktopsArray = desktopsForActivity(currentActivity());
for (var j = 0; j < desktopsArray.length; j++) {
    desktopsArray[j].wallpaperPlugin = "org.kde.image";
    desktopsArray[j].currentConfigGroup = ["Wallpaper", "org.kde.image", "General"];
    desktopsArray[j].writeConfig("Image", "file:///usr/share/backgrounds/qos/qos-aurora.jpg");
}

// QOS dock: floating glass shelf at the bottom, fits its icons, gets out of the way of windows
var dock = new Panel
dock.location = "bottom"
dock.height = 2 * Math.floor(gridUnit * 3.6 / 2)
dock.minimumLength = gridUnit * 36
dock.maximumLength = gridUnit * 36
dock.alignment = "center"
dock.hiding = "dodgewindows"
try { dock.floating = true } catch (e) {}
var tasks = dock.addWidget("org.kde.plasma.icontasks")
tasks.currentConfigGroup = ["General"]
tasks.writeConfig("launchers", ["applications:org.kde.dolphin.desktop","applications:chromium.desktop","applications:org.kde.konsole.desktop","applications:org.kde.kate.desktop","applications:org.kde.discover.desktop","applications:qos-apps.desktop","applications:org.kde.okular.desktop","applications:systemsettings.desktop"])
tasks.writeConfig("iconSpacing", 1)
tasks.writeConfig("indicateAudioStreams", true)
tasks.writeConfig("maxStripes", 1)
dock.addWidget("org.kde.plasma.marginsseparator")
dock.addWidget("org.kde.plasma.trash")
