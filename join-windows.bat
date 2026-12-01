@echo off
rem Joins the parts into QOS-Linux.iso (QOS Linux 1.4).
cd /d "%~dp0"
copy /b QOS-Linux.iso.part00+QOS-Linux.iso.part01+QOS-Linux.iso.part02+QOS-Linux.iso.part03+QOS-Linux.iso.part04+QOS-Linux.iso.part05+QOS-Linux.iso.part06+QOS-Linux.iso.part07+QOS-Linux.iso.part08+QOS-Linux.iso.part09+QOS-Linux.iso.part10+QOS-Linux.iso.part11+QOS-Linux.iso.part12+QOS-Linux.iso.part13+QOS-Linux.iso.part14+QOS-Linux.iso.part15+QOS-Linux.iso.part16+QOS-Linux.iso.part17+QOS-Linux.iso.part18+QOS-Linux.iso.part19+QOS-Linux.iso.part20+QOS-Linux.iso.part21+QOS-Linux.iso.part22+QOS-Linux.iso.part23+QOS-Linux.iso.part24+QOS-Linux.iso.part25 QOS-Linux.iso
echo Done: QOS-Linux.iso
pause
