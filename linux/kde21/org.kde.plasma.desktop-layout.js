// QOS menu bar (dock is Latte)
var panel = new Panel
panel.location = "top"
panel.height = 2 * Math.floor(gridUnit * 1.7 / 2)
var kickoff = panel.addWidget("org.kde.plasma.kickerdash")
kickoff.currentConfigGroup = ["General"]
kickoff.writeConfig("icon", "start-here")
kickoff.currentConfigGroup = ["Shortcuts"]
kickoff.writeConfig("global", "Meta+F1")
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

