# Installazione su Kindle

## Prima di iniziare

- verificare modello e firmware;
- installare un jailbreak compatibile e l'Universal Hotfix aggiornato;
- verificare che gli scriptlet `.sh` compaiano nella Libreria;
- creare un backup dei dati importanti.

## Installazione

1. Scaricare `jackverse-kindle-2.0.3.zip` dalla GitHub Release.
2. Verificare il checksum SHA-256 pubblicato.
3. Collegare il Kindle tramite USB.
4. Estrarre lo ZIP nella radice del Kindle.
5. Controllare la presenza di:

   ```text
   documents/JackVerse.sh
   documents/JackVerse.sh.sdr/cover.jpg
   extensions/JackVerse/
   ```

6. Espellere il Kindle in modo sicuro.
7. Attendere l'aggiornamento della Libreria e aprire **JackVerse**.

L'apertura può richiedere alcuni secondi perché il launcher attende la chiusura
del gestore scriptlet prima di avviare Mesquite.

## Aggiornamento

Se il server contiene `updates/version.txt`, `updates/jackverse.zip` e
`updates/jackverse.sha256`, usare il menu `⋮` e scegliere
**Aggiorna applicazione**.

In alternativa estrarre manualmente la nuova Release nella radice USB.

## Risoluzione dei problemi

### L'app non compare

- ricontrollare il percorso `documents/JackVerse.sh`;
- reinstallare l'Universal Hotfix;
- riavviare il Kindle e attendere la scansione della Libreria.

### L'app non si apre

- attendere almeno cinque secondi dopo il tocco;
- verificare che `/mnt/us/extensions/JackVerse/` sia completo;
- evitare di eliminare l'intera cartella `/var/local/mesquite`;
- è possibile rimuovere soltanto `/var/local/mesquite/JackVerse`, che viene
  ricreata al prossimo avvio.

### Copertina vuota

La copertina persistente deve trovarsi in:

```text
/mnt/us/documents/JackVerse.sh.sdr/cover.jpg
```

Aprire JackVerse una volta: il gestore copertine aggiorna nuovamente il
database della Libreria.
