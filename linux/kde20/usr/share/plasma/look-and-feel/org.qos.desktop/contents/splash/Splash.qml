import QtQuick 2.5
// QOS splash: logo on the night wallpaper with a thin progress line
Rectangle {
    id: root
    color: "#060b1c"
    property int stage
    onStageChanged: bar.width = Math.min(1, stage / 6) * 220
    Image { anchors.fill: parent; source: "file:///usr/share/backgrounds/qos/qos-night.jpg"; fillMode: Image.PreserveAspectCrop; opacity: 0.55 }
    Image { id: logo; source: "images/logo.png"; width: 96; height: 96; anchors.centerIn: parent; anchors.verticalCenterOffset: -24; smooth: true
        SequentialAnimation on scale { running: true; loops: Animation.Infinite
            NumberAnimation { from: 0.96; to: 1.04; duration: 900; easing.type: Easing.InOutSine }
            NumberAnimation { from: 1.04; to: 0.96; duration: 900; easing.type: Easing.InOutSine } } }
    Rectangle { anchors.horizontalCenter: parent.horizontalCenter; anchors.top: logo.bottom; anchors.topMargin: 40; width: 220; height: 4; radius: 2; color: "#2affffff"
        Rectangle { id: bar; width: 0; height: 4; radius: 2; color: "#ffffff"; Behavior on width { NumberAnimation { duration: 400; easing.type: Easing.OutCubic } } } }
}
