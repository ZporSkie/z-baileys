# NOTICE

## @zporskie/z-baileys

Maintained and published by **ZporSkie** — https://github.com/zporskie

This project is an independent build of a Baileys-based WhatsApp Web API
library, with custom extensions by ZporSkie (Sticker engine, CallPlayer,
TikDl, Custom Pairing, Newsletter helpers, Group helpers, Chat helpers,
Rich Message builders, View Once helpers, and more).

## Third-party work

This library includes and depends on open-source third-party work:

- Baileys core (WhatsApp Web multi-device API implementation) by the
  WhiskeySockets project — https://github.com/WhiskeySockets/Baileys (MIT)
- Community Baileys fork additions compiled into this build (newsletter
  media upload fixes, interactive messages, albums, extended message
  types, rich message support) (MIT)
- @itsliaaa/starforge — utility toolkit (Apache-2.0)
- whatsapp-rust-bridge — native crypto bridge (MIT)

All third-party code remains under its original license. Full license
texts are available in the respective upstream repositories.

## Privacy

- This library connects only to official WhatsApp servers
  (web.whatsapp.com and related WhatsApp endpoints).
- Sessions and credentials are stored locally (default: `auth_info/`
  folder). Nothing is sent anywhere else.
- The TikDl feature only contacts snaptik.fi / tikwm.com when explicitly
  called by your own code, and only to download the requested media.
