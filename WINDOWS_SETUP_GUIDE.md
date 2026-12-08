# ISTRUTTIONI: Configurare OpenSSH Server su Windows 10/11

Per far funzionare il tuo Terminal PWA, il tuo Windows PC deve accettare connessioni SSH.

## Opzione A: Attivare OpenSSH Server (metodo più semplice)

### Passo 1: Apri Impostazioni
1. Premi `Win + I` per aprire Impostazioni
2. Vai su `App > App e funzionalità`
3. Clicca su `Funzionalità opzionali` a sinistra
4. Clicca su `Aggiungi una funzionalità`

### Passo 2: Installa OpenSSH Server
1. Cerca "OpenSSH Server" nell'elenco
2. Selezionalo e clicca su `Installa`
   - Potrebbe richiedere qualche secondo

### Passo 3: Avvia il servizio
1. Premi `Win + R`, digita `services.msc` e premi Invio
2. Cerca "OpenSSH SSH Server" nella lista
3. Fai clic destro → `Propiedades`
4. Imposta "Tipo di avvio" su `Automatico`
5. Clicca su `Start` per avviare il servizio
6. Clicca su `OK`

### Passo 4: Permetti attraverso il firewall
1. Premi `Win + S`, digi "Firewall" → "Windows Defender Firewall con sicurezza avanzata"
2. Clicca su "Regole per l'accesso in entrata" a sinistra
3. Clicca su "Regola nuova regola..." a destra
4. Scegli `Porta` → Next
5. Seleziona `TCP` e specifica la porta `22` → Next
6. Scegli `Consenti la connessione` → Next
7. Mantieni tutti i profili selezionati → Next
8. Dai un nome tipo "OpenSSH Server" → Finish

### Passo 5: Trova l'IP del tuo PC
1. Premi `Win + R`, digita `cmd` e premi Invio
2. Digita `ipconfig`
3. Cerca "IPv4 Address" sotto la tua connessione (Wi-Fi o Ethernet)
   - Esempio: 192.168.1.50
   - Questo è l'IP che userai nella PWA

### Passo 6: Connetti via SSH (dal terminale del tuo PC)
```
ssh username@192.168.1.50
```
(password: la tua password Windows o nessuna se configurato per l'accesso senza password)

## Opzione B: Usare WSL2 + OpenSSH (se hai Windows 11 con WSL)

Se hai Windows 11 e WSL2 installato:

1. Apri PowerShell come amministratore
2. Installa OpenSSH Server dentro WSL:
   ```
   wsl --install -d Ubuntu
   sudo apt update
   sudo apt install openssh-server
   sudo service ssh start
   ```
3. Segui le stesse istruzioni del Passo 4 e 5 sopra

## Configurazione opzionale: Accesso senza password (comodo per PWA)

Per non dover inserire la password ogni volta:

1. Sul tuo PC (in terminale): `ssh-keygen -t rsa` (accetta i default)
2. Copia la chiave: `ssh-copy-id username@localhost`
3. Questo configura l'accesso senza password

## Test finale

Da un altro dispositivo sulla stessa rete, prova:
```
ssh localhost
```
Oppure dal telefono (se hai Terminus o similar):
- Host: 192.168.1.50
- Port: 22
- Username: il tuo utente Windows

---

## Nella PWA: cosa inserire

Quando hai l'SSH attivo sul PC, nella PWA:
1. Apri la PWA sul telefono (puoi installarla da GitHub Pages)
2. Inserisci l'IP che hai visto con `ipconfig` (es. 192.168.1.50)
3. Clicca "Connetti SSH"
4. Dovresti vedere il terminale del tuo PC!

⚠️ Nota: La PWA si connette via WebSocket+SSH proxy. Assicurati che il tuo PC sia acceso e connesso alla stessa rete Wi-Fi del telefono.