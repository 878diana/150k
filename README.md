# Summer 150 Tracker – iPad PWA

## Auf dem iPad nutzen

### Am einfachsten über einen kleinen Host
Eine PWA braucht normalerweise `https://` oder einen lokalen Webserver, damit Offline-Modus und „Zum Home-Bildschirm“ sauber funktionieren.

Kostenlose einfache Wege:

1. Ordner auf GitHub Pages, Netlify oder Vercel hochladen.
2. Link in Safari öffnen.
3. Teilen-Button antippen.
4. „Zum Home-Bildschirm“ auswählen.

Danach erscheint „Summer 150“ wie eine App auf dem iPad.

## Lokal testen

Auf Mac/PC im entpackten Ordner:

```bash
python3 -m http.server 8080
```

Dann im Browser öffnen:

```text
http://localhost:8080
```

Wenn dein iPad im selben WLAN ist, kannst du statt `localhost` die lokale IP deines Computers verwenden.

## Datenschutz

Alle Einträge und Screenshots werden lokal im Browser gespeichert. Es gibt keinen Server und keine Cloud-Synchronisierung.
