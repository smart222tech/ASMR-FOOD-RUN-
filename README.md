# ASMR FOOD RUN

Ein 3D-Runner im Hochformat, gebaut mit Three.js. Die Spielfigur sammelt Zutaten, stapelt sie auf dem Kopf, weicht Kisten aus und wählt an Gates zwischen positiven und negativen Effekten. Am Ziel bewertet ein Teller die Qualität des Stapels.

Alle Grafiken sind prozedural erzeugt und alle Sounds synthetisiert. Es gibt keine kostenpflichtigen oder externen Assets.

## Im Browser testen

Öffne den Ordner in einem Terminal und starte einen lokalen Server. Direktes Öffnen über `file://` funktioniert nicht, weil ES-Module einen Server brauchen.

```bash
cd asmr-food-run
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen. Vom Handy aus geht dasselbe über die IP des Rechners im gleichen WLAN, z. B. `http://192.168.1.20:8000`. Three.js wird beim ersten Start von jsDelivr geladen, dafür braucht es Internet.

## Steuerung

- **Wischen** links/rechts auf dem Bildschirm zum Spurwechsel
- **Pfeiltasten** oder **A/D** am Desktop
- **Esc** oder **P** pausiert das Spiel
- Gates: Die Figur passiert das Gate in ihrer Spur, der Effekt gilt für diese Spur

## Spielprinzip

- Zutaten sammeln und stapeln (max. 14), Münzen einsammeln
- Kisten kosten einen Stapel-Eintrag, bei leerem Stapel verliert man ein Leben (3 Leben)
- Am Ziel zählen Stapelhöhe und Sortenvielfalt: 1 bis 3 Sterne
- Münzen, Sterne und ein Erstclear-Bonus werden gespeichert (localStorage)
- Charaktere kosten Münzen, Level schaltet man durch Abschluss des Vorgängers frei

## Projektstruktur

```
index.html          Canvas, HUD, alle Menü-Screens
css/style.css       Styles im Mobile-Game-Look
js/config.js        Zutaten, Themes, Level, Charaktere (hier anpassen)
js/game.js          Engine: Szene, Figur, Spawns, Kollisionen, Stapel, Gates
js/effects.js       Partikel und Floating-Texte
js/audio.js         Web-Audio-Soundeffekte und Musik
js/storage.js       Speicher für Fortschritt und Einstellungen
js/main.js          Screens, Navigation, Belohnungen
scripts/build-www.mjs   Erstellt www/ für Capacitor, bündelt Three.js lokal
capacitor.config.json   Capacitor-Konfiguration
.github/workflows/android.yml   CI-Build der Debug-APK
```

## Als Android-App (APK) bauen

Voraussetzungen: Node.js 20 und Android Studio (mit JDK 17).

```bash
npm install
npm run build:www          # erstellt www/ mit lokalem Three.js
npx cap add android        # nur beim ersten Mal, erstellt den android/-Ordner
npx cap sync android       # kopiert www/ in das Android-Projekt
cd android && ./gradlew assembleDebug
```

Die APK liegt danach unter `android/app/build/outputs/apk/debug/`.

Vor einer Play-Store-Veröffentlichung:
1. In `capacitor.config.json` die `appId` auf eine eigene Domain-Schreibweise setzen, z. B. `de.deinname.asmrfoodrun`, und danach `npx cap add android` neu ausführen.
2. Ein Release-Keystore erstellen und `assembleRelease` mit Signierung konfigurieren.
3. Das Icon und den Splash-Screen im `android/`-Projekt ersetzen.

Der GitHub-Workflow `.github/workflows/android.yml` baut die Debug-APK bei jedem Push auf `main` und legt sie als Artefakt ab. Dafür muss der `android/`-Ordner (siehe `npx cap add android`) im Repository liegen.
