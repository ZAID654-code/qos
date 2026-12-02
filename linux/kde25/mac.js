// QOS Mac: glass top bar with global menu; the dock is Latte.
panels().forEach(function (p) { p.remove() })
var panel = new Panel
panel.location = "top"
panel.height = 2 * Math.floor(gridUnit * 1.7 / 2)
var k = panel.addWidget("org.kde.plasma.kickerdash")
k.currentConfigGroup = ["General"]
k.writeConfig("icon", "start-here")
k.currentConfigGroup = ["Shortcuts"]
k.writeConfig("global", "Meta+F1")
panel.addWidget("org.kde.plasma.appmenu")
panel.addWidget("org.kde.plasma.panelspacer")
panel.addWidget("org.kde.plasma.systemtray")
var clock = panel.addWidget("org.kde.plasma.digitalclock")
clock.currentConfigGroup = ["Appearance"]
clock.writeConfig("showDate", "true")
clock.writeConfig("dateFormat", "custom")
clock.writeConfig("customDateFormat", "ddd MMM d")
clock.writeConfig("dateDisplayFormat", "BesideTime")
