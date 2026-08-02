# Receipt Builder

A simple, browser-based payment receipt builder. Fill in the payment details, add a signature, and print or save as PDF. Nothing you type is uploaded — it stays in your browser.

**Live demo:** https://iamotz.github.io/receipt-builder/

## Features

- Live receipt preview as you type
- Money formatting with amount-in-words
- Outstanding balance / settled state
- Signature pad
- Print or Save as PDF

## Run locally

Open `index.html` in a browser, or serve the folder with any static file server:

```bash
# Python
python3 -m http.server 8000

# Node (npx)
npx serve .
```

Then visit `http://localhost:8000`.

## Project structure

```
index.html      # Markup
css/styles.css  # Styles
js/app.js       # App logic
```

## Deploy

This project is published with [GitHub Pages](https://pages.github.com/) from the `main` branch root.

## License

MIT — see [LICENSE](LICENSE).
