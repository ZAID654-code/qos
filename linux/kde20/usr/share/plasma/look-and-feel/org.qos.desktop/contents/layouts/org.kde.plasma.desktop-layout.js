// QOS 2: one floating glass dock at the bottom (start button, apps, tray, clock). No top bar.
var dock = new Panel
dock.location = "bottom"
dock.height = 2 * Math.floor(gridUnit * 3.4 / 2)
dock.alignment = "center"
dock.minimumLength = gridUnit * 54
dock.maximumLength = gridUnit * 54
dock.hiding = "none"
try { dock.floating = true } catch (e) {}
var start = dock.addWidget("org.kde.plasma.kickoff")
start.currentConfigGroup = ["General"]
start.writeConfig("icon", "/usr/share/pixmaps/qos-start.svg")
start.writeConfig("favoritesDisplay", 0)
start.writeConfig("applicationsDisplay", 0)
start.writeConfig("showActionButtonCaptions", false)
start.writeConfig("primaryActions", 0)
start.writeConfig("favorites", ["applications:org.kde.dolphin.desktop","applications:chromium.desktop","applications:org.kde.konsole.desktop","applications:org.kde.kate.desktop","applications:org.kde.discover.desktop","applications:qos-weather.desktop","applications:qos-apps.desktop","applications:org.kde.okular.desktop","applications:org.kde.gwenview.desktop","applications:org.kde.kcalc.desktop","applications:org.kde.spectacle.desktop","applications:systemsettings.desktop"])
start.currentConfigGroup = ["Shortcuts"]
start.writeConfig("global", "Meta+F1")
dock.addWidget("org.kde.plasma.marginsseparator")
var tasks = dock.addWidget("org.kde.plasma.icontasks")
tasks.currentConfigGroup = ["General"]
tasks.writeConfig("launchers", ["applications:org.kde.dolphin.desktop","applications:chromium.desktop","applications:org.kde.konsole.desktop","applications:org.kde.discover.desktop","applications:qos-weather.desktop","applications:qos-apps.desktop","applications:systemsettings.desktop"])
tasks.writeConfig("iconSpacing", 1)
tasks.writeConfig("maxStripes", 1)
tasks.writeConfig("indicateAudioStreams", true)
dock.addWidget("org.kde.plasma.panelspacer")
dock.addWidget("org.kde.plasma.systemtray")
var clock = dock.addWidget("org.kde.plasma.digitalclock")
clock.currentConfigGroup = ["Appearance"]
clock.writeConfig("showDate", "true")
clock.writeConfig("dateFormat", "custom")
clock.writeConfig("customDateFormat", "ddd d MMM")
dock.addWidget("org.kde.plasma.trash")
var desktopsArray = desktopsForActivity(currentActivity());
for (var j = 0; j < desktopsArray.length; j++) {
    desktopsArray[j].wallpaperPlugin = "org.kde.image";
    desktopsArray[j].currentConfigGroup = ["Wallpaper", "org.kde.image", "General"];
    desktopsArray[j].writeConfig("Image", "file:///usr/share/backgrounds/qos/qos-night.jpg");
}
