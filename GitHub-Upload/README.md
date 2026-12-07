# K-Learn-Studio – GitHub Pages und iPad

Dieser Ordner ist die fertige Web-Version. Es sind keine Installation, kein npm-Build und kein Python-Server für GitHub Pages nötig.

## Hochladen und einschalten

Die Web-App ist unter [byorun22.github.io/K-Learn-Studio](https://byorun22.github.io/K-Learn-Studio/) erreichbar. GitHub Pages ist unter **Settings → Pages → Build and deployment → Source** auf **GitHub Actions** eingestellt.

1. Das verschlüsselte Upload-Paket entpacken und die Web-Dateien in den vorhandenen Ordner `GitHub-Upload/` auf `main` übernehmen. Die Startdatei muss unter `GitHub-Upload/index.html` liegen.
2. Die Ordner `Tresor`, `browser-pron` und `icons` vollständig übernehmen. Dateien wie `sw.js`, `book-assets.json`, `manifest.webmanifest` und `version.json` gehören ebenfalls in das Paket. Groß-/Kleinschreibung beibehalten. Die lokale Datei `.Web-Passwort.txt` gehört niemals in Git.
3. Die Änderungen auf `main` speichern oder pushen. Der [Pages-Workflow](../.github/workflows/static.yml) veröffentlicht den Inhalt von `GitHub-Upload/` automatisch. Unter [Actions](https://github.com/Byorun22/K-Learn-Studio/actions/workflows/static.yml) siehst du den Status und kannst die Veröffentlichung bei Bedarf mit **Run workflow** manuell starten.

Wenn die Bücher schon im Klartext in einem öffentlichen Repository lagen, verwende ein neues sauberes Repository und schalte die alte Pages-Site ab. Entferne auch den Zugriff auf das alte öffentliche Repository, soweit möglich. Bereits heruntergeladene Kopien und Forks bleiben davon unberührt.

Wegen der über 650 Buchdateien ist **GitHub Desktop oder Git** für den Upload am einfachsten. GitHubs Browser-Upload erlaubt höchstens 100 Dateien pro Vorgang. Bei Browser-Uploads daher in mehreren Gruppen arbeiten und die Ordnerstruktur erhalten. Die ZIP-Datei dient zum Transport: vor dem Upload entpacken.

## Auf PC und iPad entsperren

Öffne die HTTPS-Adresse und gib das Passwort ein. Es steht im Mac-Arbeitsordner in der versteckten Datei `.Web-Passwort.txt`. Im Finder zeigt **⌘ + Umschalt + .** versteckte Dateien an. Lege das Passwort in deinem Passwortmanager ab.

Standardmäßig bleibt die App im aktuellen Tab oder in deiner installierten Web-App bis zum Neuladen oder Schließen entsperrt. **Auf diesem Gerät merken** ist standardmäßig ausgeschaltet. Aktivierst du es, speichert die App einen Schlüssel lokal in diesem Browser oder dieser installierten Web-App. Wer dieses Browserprofil benutzen kann, kann die Inhalte dann öffnen. Unter **Web-App & Offline → App sperren** entfernst du den gemerkten Schlüssel und schließt die aktuelle Sitzung. Schließe gegebenenfalls andere bereits entsperrte Tabs und geöffnete PDF-Ansichten separat.

Das Passwort wird im Browser verwendet, um mit PBKDF2 und SHA-256 einen AES-256-GCM-Schlüssel abzuleiten. GitHub liefert die verschlüsselten Dateien aus. Das Passwort bleibt auf deinem Gerät. Nutze die zufällig erzeugte Passphrase, da heruntergeladene Dateien offline auf Passwortversuche geprüft werden können.

## Auf dem iPad einrichten

1. Die veröffentlichte HTTPS-Adresse in **Safari** öffnen.
2. **Teilen → Zum Home-Bildschirm** wählen und, falls angeboten, **Als Web-App öffnen** aktivieren.
3. Die App über das neue Symbol starten.
4. In der Navigation **Web-App & Offline** öffnen. Dort bei Bedarf **Alle Bücher offline speichern** wählen und die App während des Downloads geöffnet lassen.

Alle Übungen, Grammatikhilfe, Abschlusstests, Buchsuche, Notizen, Markierungen, Seitenlesezeichen, eigenen Buchübungen und der Schreibtrainer laufen im Browser. Die Buchansicht mit Tabs, geteiltem Bildschirm und verschiebbarer Trennlinie bleibt erhalten. Auf schmalen Bildschirmen werden die Bereiche untereinander angezeigt.

Vorlesen nutzt die auf dem Gerät verfügbare koreanische Systemstimme. Mikrofonaufnahmen und eigenes Anhören sind über HTTPS mit entsprechender Safari-Berechtigung möglich; die tatsächliche Unterstützung hängt von Gerät und Betriebssystem ab. Audio startet ausschließlich auf Klick.

## Aussprache: kostenloser Browser-Prototyp

Unter **Aussprache** gibt es einen experimentellen Lauttest, der vollständig auf dem Gerät läuft: kein eingeschalteter PC, kein Konto und kein kostenpflichtiger Bewertungsdienst. GitHub Pages liefert nur die Dateien aus; Mikrofonaufnahmen werden nicht hochgeladen.

1. **Browser-Modell laden** wählen. Beim ersten Mal werden etwa 83 MB Modell- und Laufzeitdateien von deiner Website geladen. Die App dabei geöffnet lassen.
2. Zuerst **Techniktest mit Beispielaufnahme** wählen. Er prüft die komplette Audioverarbeitung und das Lautmodell ohne Mikrofonfreigabe.
3. Einen der 123 vorbereiteten koreanischen Zieltexte wählen, **Muster anhören** und **Mich aufnehmen** wählen. Safari benötigt dafür deine Mikrofonfreigabe. Alternativ eine kurze Audiodatei auswählen.
4. Zwischen 0,4 und 8 Sekunden aufnehmen und **Auf diesem Gerät auswerten** wählen. Kurze Texte verwenden und lange Pausen vermeiden. Die Aufnahme stoppt automatisch nach ungefähr 7,5 Sekunden.
5. Bei einem Fehler **Testprotokoll speichern** und die JSON-Datei zur Fehlersuche weitergeben. Sie enthält Browserangaben, Zieltext und Testergebnis, keine Audioaufnahme.

Die Anzeige beschreibt akustische Hinweise je Wort und Lautstelle (deutlich gestützt, unsicher oder schwach). **Sie ist keine validierte Aussprache-Note und entspricht nicht der vollständigen PC-Bewertung.** Insbesondere Doppelkonsonanten, Behauchung und feine Lautunterschiede sind nur eingeschränkt beurteilbar. Der Test mit einer Muttersprachaufnahme bestätigt die Technik, nicht die fachliche Zuverlässigkeit für Lernende. Stille, starke Übersteuerung und nicht ausreichend passende Aufnahmen werden zurückgewiesen; Fehlurteile sind trotzdem möglich.

Das Modell läuft mit ONNX Runtime Web in einem einzelnen Web Worker über WebAssembly. Es setzt weder WebGPU noch einen Serverdienst voraus. Ein physisches iPad wurde hier noch nicht geprüft: Geschwindigkeit und Speicherbedarf müssen auf deinem Gerät getestet werden. Bei Problemen **Modell entladen** und erneut starten. Beim App-Wechsel werden laufende Berechnungen unterbrochen.

Nach einem vollständigen Modellstart und einmaligem Techniktest sind die benötigten Dateien im Offline-Cache verfügbar, solange Safari diesen Speicher behält. Die Funktion **Alle Bücher offline speichern** lädt das Sprachmodell nicht mit herunter. Der Modell-Download startet erst auf deinen Klick. Aufnahmen werden nur vorübergehend im Arbeitsspeicher gehalten und beim Verlassen der Ansicht verworfen; eigene Aufnahmen werden nicht im Offline-Cache gespeichert.

Den Ordner `browser-pron` vollständig mit hochladen. Das etwa 71 MB große Modell ist in vier Dateien unter 18 MB aufgeteilt, damit jede Datei unter GitHubs Browser-Upload-Grenze von 25 MiB bleibt. Die Teile nicht umbenennen oder einzeln weglassen. Modell und Laufzeit sind mit Prüfsummen und Lizenzhinweisen im Paket enthalten. Die vollständige bisherige Bewertung mit Python-Dienst bleibt in der separaten lokalen Mac-/Windows-App erhalten.

## Offline und persönliche Daten

- Nach der ersten Einrichtung wird die App für Offline-Nutzung gespeichert. Bereits gelesene Buchseiten landen automatisch im lokalen Offline-Speicher.
- Für alle Bücher, einschließlich der Original-PDFs, gibt es einen freiwilligen vollständigen Download von ungefähr 100 MB unter **Web-App & Offline**. Ein unterbrochener Download kann fortgesetzt werden.
- Offline ist nur verfügbar, was vorher erfolgreich gespeichert wurde. Der Browser kann Daten bei Speicherknappheit entfernen. **Fortschritt sichern** weiterhin regelmäßig nutzen.
- Lernstand, Notizen und Testergebnisse bleiben auf dem jeweiligen Gerät. Es gibt keine automatische Synchronisation und keine Datenbank auf GitHub.
- Die Web-Adresse ist ein neuer Speicherort gegenüber einer lokalen HTML-Datei. Einen bisherigen Lernstand bei Bedarf in der lokalen App als Backup exportieren und in der Web-App importieren.
- Safari und die installierte Web-App können getrennte lokale Speicher verwenden. Deshalb zuerst über das Homebildschirm-Symbol öffnen und dann dort lernen bzw. Bücher herunterladen.
- Ein anderer Repository-Name oder eine neue Domain kann einen neuen lokalen Speicherort erzeugen. Vor einem Adresswechsel ein Backup exportieren.

## Aktualisieren

Die aktualisierten Web-Dateien erneut unter `GitHub-Upload/` übernehmen und auf `main` pushen. Die Web-App prüft beim Öffnen auf Updates. Unter **Web-App & Offline** kann eine bereitliegende neue Version bewusst geladen werden. Eine laufende Runde wird vorher gespeichert. Bücher und Vorlese-Aufnahmen liegen in festen, verschlüsselten Tresor-Ordnern und bleiben bei einem Neubau unverändert; nur die Programmdatei ändert sich. Ersetze `GitHub-Upload/` trotzdem immer vollständig. Neu offline speichern ist nur nötig, wenn sich Bücher oder Passwort geändert haben. Das Passwort bleibt bei Neubauten gleich, solange die lokale Passwortdatei unverändert bleibt.

Im Mac-Arbeitsordner erzeugt `python3 Aktualisieren.py` sowohl die lokale App als auch diesen Web-Upload erneut. Diese Anweisung gilt für den Arbeitsordner auf dem Mac, nicht für GitHub Pages.

## Veröffentlichte Dateien

Buch-PDFs, Seitenbilder, Buchsuche, Übungen und Aussprache-Zieltexte werden verschlüsselt veröffentlicht. Der Offline-Cache speichert die verschlüsselten Dateien. Der Entsperrbildschirm, Dateinamen, Größen, App-Icons und das allgemeine Aussprachemodell sind öffentlich. Der Lernstand wird wie bisher im Browserprofil gespeichert. Speichere eigene PDF-Exporte und Lernstand-Backups an einem privaten Ort.

Die öffentliche Startseite enthält `noindex`. Der Zugriff auf die Inhalte hängt von der Stärke und Vertraulichkeit deiner Passphrase ab. Ein späterer Passwortwechsel kann bereits veröffentlichte frühere Dateien und bereits entschlüsselte Kopien nicht zurückholen.

## Geprüfte Grundlagen

- Relative Pfade für Benutzerseiten und Projektseiten (`/REPOSITORY/`).
- `index.html`, App-Manifest, Apple-Touch-Icon und Standalone-Einstellungen.
- Service Worker mit getrennten Cache-Namen je Projekt und Version.
- Automatische Seitenspeicherung sowie vollständiger Offline-Download mit Fortsetzen.
- Keine privaten Laufzeitordner, Aufnahmen, Lernstands-Backups oder PC-Startprogramme im Upload-Paket. Das öffentliche Browser-Lautmodell ist absichtlich enthalten.

PC und iPad verwenden denselben Entsperrbildschirm. Teste auf dem iPad insbesondere das Wiederöffnen über das Homebildschirm-Symbol und das Original-PDF.

Quellen: [GitHub Pages einrichten](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [Veröffentlichungsquelle auswählen](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [GitHub-Upload-Grenzen](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), [iPad-Web-App installieren](https://support.apple.com/guide/ipad/ipad8f1f7a29/ipados), [Google noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).
