# Google-Schlüssel einrichten

Du brauchst zwei Schlüssel. Beide sind so eingeschränkt, dass Fremde nichts damit anfangen können.
Genutzt werden nur Dienste, die **kostenlos und unbegrenzt** sind (Maps Embed API, Street View Metadata).

## 1. Projekt und Abrechnungskonto

1. Öffne <https://console.cloud.google.com/> und melde dich mit deinem Google-Konto an.
2. Oben links **Projekt auswählen → Neues Projekt**, Name z. B. `geoguesser-lernen`, **Erstellen**.
3. Menü **Abrechnung** → Abrechnungskonto verknüpfen (Zahlungsart hinterlegen). Google verlangt das, es wird aber nichts abgebucht.
4. Empfohlen: **Abrechnung → Budgets & Benachrichtigungen → Budget erstellen**, Betrag 1 €, Benachrichtigung bei 50 %. Dann merkst du sofort, falls doch etwas kostet.

## 2. Dienste aktivieren

Menü **APIs & Dienste → Bibliothek**, nacheinander suchen und **Aktivieren**:

- **Maps Embed API**
- **Street View Static API** (darüber läuft die kostenlose Metadata-Abfrage)

## 3. Seiten-Schlüssel (steht öffentlich im Code)

1. **APIs & Dienste → Anmeldedaten → Anmeldedaten erstellen → API-Schlüssel**.
2. Schlüssel anklicken, Name: `Seite`.
3. **Anwendungseinschränkungen:** *Websites*, hinzufügen:
   `https://phioster.github.io/*`
   (nicht mit Pfad – Browser wie Brave schicken nur die Domain mit)
4. **API-Einschränkungen:** *Schlüssel einschränken* → nur **Maps Embed API**.
5. Speichern, Schlüssel kopieren und in `js/config.js` eintragen:
   ```js
   export const EMBED_KEY = "DEIN-SCHLÜSSEL";
   ```
   (Oder schick ihn Claude, dann trägt Claude ihn ein.)

## 4. Sammel-Schlüssel (geheim, nur für GitHub Actions)

1. Noch einen API-Schlüssel erstellen, Name: `Sammeln`.
2. **Anwendungseinschränkungen:** *Keine* (der Lauf kommt von GitHub-Servern).
3. **API-Einschränkungen:** nur **Street View Static API**.
4. In Termux im Projektordner:
   ```sh
   gh secret set STREETVIEW_KEY
   ```
   und den Schlüssel einfügen. Er landet nie im Code.

## 5. Orte sammeln

```sh
gh workflow run collect.yml
```

Dauert ein paar Minuten. Danach liegen die Orte in `data/locations.json` und die Seite kann gespielt werden.
