# JackVerse

JackVerse è un'applicazione per Kindle jailbroken che permette di consultare,
installare, aggiornare e rimuovere applicazioni direttamente dal dispositivo.
L'interfaccia è progettata per gli schermi e-ink e include il ripristino
automatico delle copertine nella Libreria Kindle.

> [!WARNING]
> JackVerse non è affiliato con Amazon. È destinato esclusivamente a Kindle
> jailbroken con hotfix e supporto agli scriptlet correttamente installati.
> Modificare un Kindle comporta dei rischi: creare sempre un backup.

## Funzioni

- catalogo ottimizzato per schermi e-ink;
- installazione, aggiornamento e rimozione delle applicazioni;
- aggiornamento del catalogo direttamente dall'app;
- aggiornamento automatico di JackVerse;
- supporto alle architetture hard-float e soft-float;
- ripristino persistente delle copertine nella Libreria Kindle;
- catalogo locale di emergenza quando il server non è raggiungibile.

## Requisiti

- Kindle jailbroken;
- Universal Hotfix aggiornato;
- supporto agli scriptlet `.sh` e Mesquite;
- connessione Wi-Fi;
- spazio libero in `/mnt/us` e `/var/local`.

La versione 2.0.3 è stata verificata su Kindle Paperwhite 5. Altri modelli o
firmware possono richiedere adattamenti.

## Installazione

1. Aprire la pagina [Releases](https://github.com/1devilman1/JackVerse/releases).
2. Scaricare `jackverse-kindle-2.0.3.zip`.
3. Estrarre lo ZIP nella radice USB del Kindle.
4. Verificare che siano presenti:

   ```text
   documents/JackVerse.sh
   documents/JackVerse.sh.sdr/cover.jpg
   extensions/JackVerse/
   ```

5. Espellere il Kindle in modo sicuro e aprire **JackVerse** dalla Libreria.

La procedura completa e la risoluzione dei problemi sono disponibili in
[docs/INSTALL.md](docs/INSTALL.md).

## Struttura dell'app

```text
kindle-package/
├── documents/JackVerse.sh
├── documents/JackVerse.sh.sdr/cover.jpg
└── extensions/JackVerse/
```

Questo repository contiene esclusivamente l'applicazione Kindle e la relativa
documentazione pubblica. Il sito, il pannello amministrativo, il catalogo dei
prodotti e gli strumenti interni non sono inclusi.

## Screenshot

![Catalogo JackVerse su Kindle](docs/images/catalog-kindle.png)

![Copertina JackVerse](docs/images/jackverse-cover.jpg)

## Sicurezza

JackVerse esegue operazioni sul filesystem del Kindle. Installare soltanto
pacchetti provenienti da un catalogo controllato e verificati tramite SHA-256.
Non pubblicare password, token o credenziali nelle segnalazioni.

## Licenza

JackVerse è distribuito sotto licenza
[GNU General Public License v3.0](LICENSE). I componenti di terze parti restano
soggetti alle rispettive licenze: vedere
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
