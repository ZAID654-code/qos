// QOS Mac: glass top bar with global menu; the dock is Latte.
panels().forEach(function (p) { p.remove() })
var panel = new Panel
panel.location = "top"
panel.height = 2 * Math.floor(gridUnit * 1.7 / 2)
var k = panel.addWidget("org.kde.plasma.icon")
k.currentConfigGroup = ["General"]
k.writeConfig("url", "file:///usr/share/applications/qos-launchpad.desktop")
panel.addWidget("org.kde.plasma.appmenu")
panel.addWidget("org.kde.plasma.panelspacer")
var tray = panel.addWidget("org.kde.plasma.systemtray")
try { var tc = desktopById(tray.readConfig("SystrayContainmentId")); tc.currentConfigGroup = ["General"]; tc.writeConfig("hiddenItems", ["org.kde.plasma.keyboardlayout","org.kde.plasma.keyboardindicator","org.kde.plasma.devicenotifier","org.kde.kdeconnect","org.kde.plasma.clipboard","org.kde.plasma.manage-inputmethod","org.kde.kscreen","org.kde.plasma.printmanager"]) } catch (e) {}
var clock = panel.addWidget("org.kde.plasma.digitalclock")
clock.currentConfigGroup = ["Appearance"]
clock.writeConfig("showDate", "true")
clock.writeConfig("dateFormat", "custom")
clock.writeConfig("customDateFormat", "ddd MMM d")
clock.writeConfig("dateDisplayFormat", "BesideTime")
