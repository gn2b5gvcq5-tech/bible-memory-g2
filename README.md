# Bible Memory – Even G2

Scripture memory app for [Even Realities G2](https://www.evenrealities.com/) smart glasses. Add verses with AI suggestions (ChatGPT), generate fill-in-the-blank practice, and read/memorize on your glasses.

## Features

- **Suggest verses** – Enter a topic (peace, hope, faith) and AI suggests verse references
- **Add verses** – Enter a reference (John 3:16) and AI fetches the text
- **Practice mode** – Generate blanks for memorization; tap on G2 to reveal
- **G2 controls** – Swipe for next/prev page, double-tap to go back, tap to reveal (practice)

## Setup

1. Get a [ChatGPT API key](https://platform.openai.com/api-keys)
2. Add it in the browser settings (stored in localStorage)
3. Suggest or add verses, generate practice, then connect to G2

```bash
npm install
npm run dev
```

Opens on `http://localhost:5175`.

### Connect from G2

Generate a QR code for your dev server (for scanning from G2 or phone):

```bash
npm run qr          # Terminal QR (evenhub)
npm run qr:png      # Save qr.png (use QR_IP=192.168.x.x for LAN)
```

## ChatGPT API

Uses `/api/openai` proxy (Vite dev server) to call `api.openai.com`. For production, host a backend that proxies requests and keeps the API key server-side.

**Note:** The API key is stored in localStorage and sent from the browser. For production, use a backend proxy.

## G2 Navigation

| Screen   | Input      | Action                      |
|----------|------------|-----------------------------|
| Main     | Tap        | My Verses / Practice        |
| List     | Tap        | Select verse                |
| Verse    | Swipe      | Next/prev page              |
| Verse    | Double-tap | Back                        |
| Practice | Tap        | Toggle reveal (blanks ↔ full) |
| Practice | Swipe      | Next/prev page              |

## Tech Stack

- **AI:** ChatGPT API (gpt-4o-mini)
- **G2 SDK:** @evenrealities/even_hub_sdk
- **UI:** React + @jappyjan/even-realities-ui
