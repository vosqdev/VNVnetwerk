# Vastgoed Netwerk Veluwe

Bewerkbare broncode van de premium preview, met de bestaande VNV-kleuren, het logo en de oorspronkelijke fotografie. De productieomgeving op netwerkveluwe.nl is niet aan deze repository gekoppeld.

## Lokaal bekijken

Start in de hoofdmap:

```sh
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000/>. Er zijn geen externe buildafhankelijkheden.

## Aanpassen

- `build.py`: inhoud en structuur van de vijf pagina’s; voer na een wijziging `python3 build.py` uit.
- `dist/style.css`: kleuren, typografie, glasstijl en responsive indeling.
- `dist/menu.js`: mobiel menu en opklapbare agenda.
- `dist/media/` en `dist/font/`: lokaal gebruikte beelden en lettertypen.

De agenda en aanmeld- en contactroutes gebruiken de bestaande VNV-diensten. Deze site verzamelt zelf geen aanmeldgegevens. De private hostingconfiguratie is niet meegekopieerd; GitHub Pages wordt niet geconfigureerd.
