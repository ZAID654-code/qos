// QOS Liquid Glass KWin effect (fork of KWin 5.27 blur, GPL-2.0-or-later)
#include "blur.h"

namespace KWin
{
KWIN_EFFECT_FACTORY_SUPPORTED_ENABLED(BlurEffect,
                                      "metadata.json",
                                      return BlurEffect::supported();
                                      ,
                                      return false;)
} // namespace KWin

#include "main.moc"
