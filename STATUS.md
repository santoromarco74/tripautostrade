# STATUS.md — Stato del progetto e ripartenza

> Documento di handoff per la prossima sessione di sviluppo.
> Ultimo aggiornamento: 18 dicembre 2026. Leggere insieme a `CLAUDE.md` (regole tecniche).

---

## 0. Ripartenza rapida (agg. 24 ottobre 2026)

### 📍 Dove siamo: closed testing avviato, fermo a 4 tester su 12

Lo stato verificato oggi direttamente su Supabase e Play:

| Cosa | Stato |
|---|---|
| Progetto Supabase `gkyahazhuvtiqersqlmh` | ✅ **Riattivato il 18/12** dopo la pausa del 02/12. Il keep-alive ogni 3 giorni non bastava (in pausa il 19/11 e il 02/12, 3-4 giorni dopo un ping riuscito): dal 18/12 fa 3 query ogni 6 ore, primo run manuale verde |
| Aree di servizio | **2720** (conferma definitiva: "oltre 2.700" in `listing.md` è corretto) |
| Recensioni nel DB | ⚠️ **2** visibili al 18/12 (erano 0 al 24/10): ancora poche per revisore e screenshot |
| Profili | 3 (invariati al 18/12), tutti con `full_name` valorizzato |
| Tester closed testing | ⚠️ **4 su 12 richiesti** |

### 🔴 I due problemi che bloccano il lancio

**1. Mancano 8 tester.** Il requisito Google (account personali) è 12 tester iscritti per 14 giorni
consecutivi, e il conteggio non parte finché non si arriva a 12.

La causa del blocco a 4 era un **imbuto rotto sulla landing**: il bottone "Entra nel programma
tester" puntava dritto al link di opt-in di Play, che però **funziona solo per chi è già abilitato**.
Chiunque altro riceveva un errore. Risolto il 24/10: la landing ora presenta i due passaggi nella
sequenza corretta (prima il gruppo Google, poi l'opt-in), e `invito-tester.md` è allineato.

⚠️ **Da verificare in Google Groups**: il gruppo `tripautostrade-testers` deve avere *Chi può
iscriversi* impostato su "Chiunque può iscriversi" (o "chiedere di iscriversi"). Se resta su "Solo
utenti invitati", il bottone sulla landing continua a non servire a nulla.

**2. Il database è quasi vuoto di contenuti.** Al 18/12 ci sono **2 recensioni** (al 24/10 erano
zero), scritte dagli account già esistenti: i profili sono ancora 3. È un inizio, ma con 2
recensioni su 2720 aree il revisore Google quasi certamente aprirebbe aree senza nulla da leggere, e
lo scatto della lista recensioni previsto in `screenshot-guide.md` resta debole. Convincere i
tester a scrivere qualche recensione vera, magari concentrata su poche aree molto frequentate,
risolve questo problema indipendentemente da quota 12.

### 📦 Sessione 29 luglio — l'app è navigabile senza account
Cambio architetturale: prima `App.tsx` mostrava **solo** `LoginScreen` senza sessione (mappa, recensioni, tutto invisibile finché non si accedeva). Ora si naviga liberamente — mappa, schede area, recensioni, classifica sono pubbliche lato RLS (`security_rls.sql`, mai cambiata: il blocco era solo client-side). Login resta necessario solo per le azioni che scrivono dati: scrivere recensione, like, preferito, segnala/blocca, profilo. Ognuna di queste, se tentata senza sessione, ora reindirizza a Login invece di fallire in silenzio o restare nascosta (`hooks/useRequireAuth.ts`).

**Perché ora**: nessun rollout era ancora partito (AAB solo caricato in bozza su Play, nessun tester invitato) — la finestra più pulita possibile per un cambio di questa portata, prima che qualcuno formasse una prima impressione dell'app.

**Scoperta importante durante l'implementazione**: il fix "campo Nome in registrazione" della sessione del 25/07 aveva toccato `screens/RegisterScreen.tsx`, che risultava **codice morto — mai collegato a nessun navigator**. Il flusso di registrazione vero passa da `LoginScreen.tsx` (toggle interno) → `AuthContext.signUp`, che non inviava il nome. **Il fix del 25/07 non era mai stato attivo in produzione.** Corretto ora sul flusso reale (`LoginScreen.tsx` + `AuthContext.tsx`), `RegisterScreen.tsx` e il tipo `AuthStackParamList` (mai usati altrove) sono stati rimossi. Se hai già creato l'account revisore Play o fatto backfill prima di questa correzione, va bene lo stesso — il campo nome ora funziona per davvero dal form di Login.

**File toccati**: `App.tsx` (RootNavigator ristrutturato, Login è ora una screen pushata come le altre), `context/AuthContext.tsx`, `screens/LoginScreen.tsx` (campo Nome + `navigation.goBack()` dopo login), `screens/OnboardingScreen.tsx` (porta a `Main`, non più a `Login`), `screens/ServiceAreaScreen.tsx` e `screens/ReviewsScreen.tsx` (bookmark/segnala/FAB/like sempre visibili, redirect a Login su tap se non loggato), `screens/ProfileScreen.tsx` (vista dedicata "Accedi al tuo profilo" quando `!user`), `screens/ActivityScreen.tsx` (empty state Preferiti differenziato), `types/navigation.ts` (`ProfileScreenProps` nuovo, `AuthStackParamList` rimosso), `hooks/useRequireAuth.ts` (nuovo).

⚠️ **Serve una build nuova prima di qualunque rollout**: sono modifiche pure JS (nessun modulo nativo), ma se avevi già caricato un AAB su Play prima di questa sessione non contiene questi cambi né il nome app `TripAutostrade` né il fix vero del campo Nome. `eas build --profile production --platform android` e sostituisci l'AAB prima di avviare test interno o chiuso — vedi `play-checklist.md` punto 3.

### 📦 Sessione 25 luglio — preparazione Google Play passo 3
Tutta la documentazione per la console è pronta in `assets/store/`, compilata da un **audit del codice** (non a memoria):

| File | Contenuto |
|---|---|
| `play-checklist.md` | **Da leggere per primo** — sequenza account → closed testing → produzione, con i 3 errori che bloccano la pubblicazione |
| `data-safety.md` | Modulo Sicurezza dei dati voce per voce, con il file che giustifica ogni risposta |
| `content-rating.md` | Questionario IARC completo, con la dichiarazione UGC |
| `screenshot-guide.md` | Shot list di 6 screenshot, requisiti tecnici, checklist anti-figuraccia |
| `listing.md` | Aggiornato: conteggi ri-misurati + correzione del numero di aree |

**Tre problemi reali trovati e risolti nel codice:**
1. **Campo Nome mancante in registrazione** — vedi però la correzione importante nella sessione del 29/07 sopra: il fix qui descritto non era mai attivo in produzione.
2. **Pagina di eliminazione account assente** — Play la esige come URL pubblico per le app con registrazione. Creata `docs/elimina-account.html`, collegata da landing e privacy.
3. **`app.json` → `name` era `tripautostrade`** minuscolo: è l'etichetta sotto l'icona nel launcher. Corretto in `TripAutostrade` (⚠️ proprietà nativa, richiede una build, non passa da `eas update`).

**Il listing dichiarava "~637 aree"** contro le ~2809 reali: corretto in "oltre 2.800", ma **da confermare** con `select count(*) from service_areas;` prima di pubblicare.

### 🔴 I blocchi da non dimenticare per Play (dettagli in `play-checklist.md`)
1. **Credenziali di test comunque necessarie**: l'app si naviga senza login, ma scrivere recensioni/like/preferiti/profilo richiede un account → creare `playreview@…` e compilare *Accesso all'app* con le istruzioni aggiornate (non più "tutte le funzioni richiedono login").
2. **SHA-1 di Play App Signing sulla chiave Maps**: Google ri-firma l'AAB; se la chiave resta limitata al solo SHA-1 del keystore Expo, **in produzione la mappa è grigia per tutti**.
3. **Build nuova prima del rollout**: vedi sopra.

### 🧭 Decisione presa: routing per "Dove mi fermo?"
Approccio scelto (25/07): **astrazione del provider + OSRM adesso, innesto Google pronto ma non attivo**. Si scrive un'interfaccia `RouteProvider`, si implementa OSRM pubblico (gratuito, nessuna chiave, nessun billing) per validare la feature, e il passaggio a Google Directions resta una riga il giorno in cui servono traffico reale e SLA. **Non ancora implementato** — è il prossimo lavoro di codice.
> ⚠️ Quando si implementa: partenza e destinazione escono dal dispositivo verso un server terzo, quindi la risposta "Posizione → non raccolta" del modulo Sicurezza dei dati **cambia**. Rileggere `assets/store/data-safety.md` prima di pubblicare quella feature.

### ✅ TUTTO IL CODICE È IN MAIN (via PR #35, #40, #41, #42, #43, #44 + la PR di questa sessione)
- **Google Play passi 1-2-5**: privacy (`docs/privacy.html`), eliminazione account (`delete-account`), store listing (`assets/store/`), materiali tester (`assets/store/invito-tester.md`) + sezione "Diventa tester" sulla landing
- **Bug risolti**: like, notifiche push (FCM V1), scelta navigatore Maps/Waze
- **Sicurezza — pentest 11/11** (`scripts/security_pentest.mjs`): RLS ovunque, `points` non scrivibile, `push_token` non leggibile, storage upload solo autenticati; `notify-like` protetto con secret
- **Moderazione UGC completa**: segnalazioni + auto-nascondi a 3 segnalatori + notifica admin (`notify-report`) + **blocco/sblocco utenti** (Play E App Store ok)
- **Pagelle aree** (🚻☕💶🧼🍽️, `constants/pagelle.ts`), **Area della settimana** (`scripts/editorial.sql` + banner Home), **Tip jar Ko-fi** attivo
- **Deduplica aree**: 3024 → ~2809 (1° passaggio); 2° passaggio "Area di" in `service_areas_dedup.sql` (regex estesa, soglia 1 km)
- **Dominio**: `docs/CNAME` = tripautostrade.it; link in-app aggiornati

### ⚠️ DA ESEGUIRE / VERIFICARE (dashboard, DNS — fuori dal repo)
Gli script SQL sono nel repo ma vanno **eseguiti in Supabase SQL Editor** se non già fatto. Stato noto:
- ✅ eseguiti e verificati: `review_moderation.sql`, `blocked_users.sql`, dedup 1° passaggio
- ❓ **da confermare/eseguire**: `supabase_advisor_fixes.sql`, `review_pagelle.sql`, `editorial.sql`, `service_areas_dedup.sql` (2° passaggio "Area di"), `security_rls.sql`/`storage_security.sql` (dovrebbero essere già fatti dai test sicurezza)
- **`notify-report`**: deploy Edge Function + secrets `ADMIN_USER_ID` (id profilo Marco) + `NOTIFY_REPORT_SECRET` + webhook su `review_reports` con header `x-webhook-secret`
- **Dominio tripautostrade.it** — 3 passi manuali: (1) DNS 4 record A apex → 185.199.108/109/110/111.153; (2) GitHub → Settings → Pages → custom domain + Enforce HTTPS; (3) **Supabase → Auth → Redirect URLs**: aggiungi `https://tripautostrade.it/reset-password.html` (senza questo il reset password si rompe)
- **`eas update --channel preview --platform android`** per distribuire tutto il JS (UI, pagelle, moderazione, blocco, area settimana, link dominio) agli utenti
- Impostare la prima "Area della settimana" (istruzioni in `scripts/editorial.sql`)

### 🧱 Limiti noti
- **"Leaked password protection"**: richiede piano Supabase **Pro** (warning Advisor accettato su free)
- **Su Play**: aggiungere il SHA-1 di **Play App Signing** alle restrizioni chiave Maps (Google ri-firma l'AAB)
- **~1900 aree** con nome generico "Area di servizio" (limite OSM)
- **Supabase free**: va in pausa dopo 7 giorni di bassa attività. Il workflow `.github/workflows/supabase-keepalive.yml` fa 3 query reali (service_areas, reviews, profiles) ogni 6 ore. La prima versione (07/11, una query ogni 3 giorni) non è bastata: progetto in pausa il 19/11 e il 02/12 nonostante ping riusciti 3-4 giorni prima. Supabase non pubblica la soglia ("qualche richiesta al giorno", senza garanzie): **l'unica garanzia è il piano Pro**, o traffico reale degli utenti dopo il lancio. Il job **previene** la pausa ma non la annulla: se è già in pausa il job diventa rosso (email da GitHub) e il progetto va riattivato dalla dashboard. ⚠️ GitHub disattiva i workflow programmati dei repo pubblici dopo 60 giorni senza commit (manda prima un'email): in quel caso basta riattivarlo dalla tab Actions

### 🎯 Prossimi passi
1. **Google Play passo 3** — ✅ documentazione pronta, ora è lavoro in console: seguire `assets/store/play-checklist.md` dall'inizio. Il collo di bottiglia è la **verifica identità** (2-7 giorni), da avviare subito; poi 12+ tester per 14 giorni. Gli **screenshot** sono l'unico asset che deve venire dal telefono (`screenshot-guide.md`)
2. **Differenziazione**: ✅ pagelle + area della settimana fatte; da fare: **"Dove mi fermo?"** (soste migliori lungo una tratta) — ✅ **routing deciso** (astrazione + OSRM ora, Google pronto; vedi §0), resta da implementare
3. **Monetizzazione**: tip jar Ko-fi attivo. A scala: ads (AdMob), premium "Plus" (route planner + no-ads via Play Billing/RevenueCat), partnership brand/EV, dati B2B
4. **iOS** (fattibile, rimandato): `app.json` ha già il blocco iOS; serve profilo iOS in `eas.json`, Apple Maps vs Google, APNs, account Apple 99$/anno, TestFlight. Il "blocca utente" (requisito Apple 1.2) è già fatto

---

## 1. Dove siamo: v1.1.0 beta pubblica, live e funzionante

L'app è **distribuita e operativa** su dispositivi reali. Tutta la filiera è verificata end-to-end:

- **App su Google Play**: accettata (28/12/2026) → https://play.google.com/store/apps/details?id=com.santoromarco74.tripautostrade
- **Landing page**: rifatta da zero il 28/12, sorgente in `web/`, caricata su **vhosting** (cPanel, cartella `tripautostrade.it`). Anteprima: https://tripautostrade.it.algorastudio.it/
  - ⚠️ **Passaggio dominio da fare**: la zona DNS nel cPanel è già corretta (A → `185.116.60.18`, `www`, posta), ma il dominio usa i nameserver `dns1-5.vhosting-it.com`, che servono un'altra zona con i record di GitHub. Vanno impostati i nameserver degli altri domini dell'account: `andromeda.vhosting-it.com` e `sdns1-4.vhosting-it.com`. Nessun record da modificare
  - Dopo il cambio dei nameserver: avviare AutoSSL e verificare HTTPS su tutte le pagine; solo allora rimuovere `docs/` e spegnere GitHub Pages
  - `privacy.html`, `elimina-account.html` e `reset-password.html` sono in `web/` agli stessi indirizzi: li usano Google Play e l'app, non vanno spostati
- **Download**: bottone e QR puntano a `releases/latest/download/tripautostrade.apk` — le release future con quel nome file aggiornano la landing da sole
- **Release corrente**: `v1.1.0` su GitHub Releases (APK preview EAS)
- **Aggiornamenti OTA**: EAS Update attivo, canale `preview` — i fix JS/asset si distribuiscono con `eas update --channel preview --platform android --message "..."` (gli utenti li ricevono al secondo riavvio). Build nuova solo per moduli nativi
- **Notifiche push**: funzionanti (like → push all'autore). Catena: `lib/pushNotifications.ts` → `profiles.push_token` → Database Webhook su `review_likes` → Edge Function `notify-like` → Expo Push/FCM
- **Crash reporting**: Sentry attivo (DSN in `lib/sentry.ts`); upload sourcemap disattivato via `SENTRY_DISABLE_AUTO_UPLOAD` in `eas.json` (stack trace non simbolizzati — accettato per ora)
- **Reset password**: link in LoginScreen → email Supabase → `docs/reset-password.html` (redirect URL configurato in Supabase Auth)
- **Database**: **2809 aree di servizio** (deduplicate il 14/07, da 3024; seed OpenStreetMap `scripts/seed_service_areas.sql`, idempotente anche per prossimità). ~1900 hanno ancora nome generico "Area di servizio" (OSM non ne ha uno migliore — vedi §4)

### Feature dell'app oggi
**Navigabile senza account** (dal 29/07): mappa, schede area, recensioni e classifica visibili a chiunque; login richiesto solo per scrivere/interagire. Mappa con pin e cluster **come immagini PNG native** (mai view custom nei Marker — vedi CLAUDE.md §4, bug snapshot Android), filtri brand/servizi, ricerca con autocomplete, "Vicino a te" (FAB + bottom sheet per distanza), recensioni con foto compresse, like con optimistic update (React Query), preferiti, segnalazioni, gamification punti/livelli via trigger SQL, **classifica top 20** (tab in Attività), modalità offline (banner globale + cache), onboarding, **scelta navigatore (Google Maps / Waze) al tocco di "Naviga"**.

## 2. Infrastruttura e credenziali (già configurate)

| Servizio | Stato |
|---|---|
| Supabase | progetto `gkyahazhuvtiqersqlmh` — ⚠️ piano free: va in pausa dopo ~1 settimana di inattività (→ `Network request failed`); riattivare dal dashboard |
| EAS | projectId in `app.json`, profili dev/preview/production con canali OTA; keystore Android custodita da Expo |
| Google Maps | API key Android in `app.json` (`android.config.googleMaps.apiKey`) |
| Firebase/FCM | `google-services.json` nel repo + service account key caricata su EAS (per le push) |
| Sentry | progetto attivo, DSN nel codice |
| CI | GitHub Actions: typecheck su push/PR (`npm ci` + `tsc --noEmit`) |
| Agenti Claude | `.claude/agents/`: `marketing`, `web-dev`, `social-content` (contesto progetto incorporato) |

## 3. Prossimo obiettivo: Google Play (piano già discusso)

Percorso concordato, in ordine:

1. ✅ **Privacy policy** — fatta: `docs/privacy.html` collegata dal footer della landing e da ProfileScreen. URL per la console Play: https://tripautostrade.it/privacy.html (live dopo il merge su main)
2. ✅ **Eliminazione account** — bottone in ProfileScreen con doppia conferma + Edge Function `delete-account` (verifica JWT, poi con service role elimina foto storage, segnalazioni fatte/ricevute, like dati/ricevuti, recensioni, preferiti, profilo, utente auth; poi signOut locale). **Deployata** su Supabase e verificata.
3. **Account sviluppatore Play** (25 $, verifica identità) — ⚠️ account personali: serve **closed testing con 12+ tester per 14 giorni** prima della produzione; reclutare dai beta tester della landing
4. **Build AAB**: `eas build --profile production --platform android` (profilo già pronto, autoIncrement attivo)
5. ✅ **Store listing** — testi pronti in `assets/store/listing.md` (titolo 29/30, breve 72/80, lunga 2215/4000, keyword, categoria Travel & Local); feature graphic 1024×500 in `assets/store/feature-graphic.png` (rigenerabile con `scripts/gen_feature_graphic.py`); icona 512 da `assets/icon.png`. **Mancano solo gli screenshot dal telefono** — shot list e requisiti in `assets/store/screenshot-guide.md`
6. ✅ **Data safety form + content rating** — risposte pronte in `assets/store/data-safety.md` e `content-rating.md`, da ricopiare in console. Eventuale `eas submit -p android` con service account Play
7. ✅ **Eliminazione dati via web** — `docs/elimina-account.html` (URL richiesto da Play): `https://tripautostrade.it/elimina-account.html`

### Checklist sicurezza pre-Play
- ✅ **`scripts/security_rls.sql` ESEGUITO** (14/07): RLS attivata su `reviews` (era disattivata — chiunque poteva forgiare/modificare recensioni); `points` non più scrivibile dal client (`update_user_points` SECURITY DEFINER, revoke UPDATE su `profiles`, grant solo `push_token`). Verificato.
- ⚠️ **Ristringere la chiave Google Maps** (`AIza…` in `app.json`) su Google Cloud Console: Application restrictions → Android (package `com.santoromarco74.tripautostrade` + SHA-1 keystore) + API restrictions → solo "Maps SDK for Android" — **ancora da fare**
- ⚠️ Verificare policy Storage bucket `review-photos`: upload solo autenticati, lettura pubblica ok
- ⚠️ Supabase Auth: attivare "Leaked password protection" + lunghezza minima password ≥8
- ✅ già ok: nessun segreto nel repo, `service_role` solo lato Edge Functions, `delete-account` verifica JWT, Sentry `sendDefaultPii:false`, posizione solo on-device
- Design (non bug): `service_areas` è modificabile da qualsiasi autenticato (crowdsourcing servizi via ServiceAreaScreen) — nessuna moderazione. Se si apre l'editing di nome/posizione/nuove aree agli utenti, farlo **solo con moderazione** (tabella proposte + approvazione), altrimenti si ricreano duplicati/vandalismo

## 4. Rifiniture note (non bloccanti)

- **Zoom iniziale mappa**: a livello nazione i pin appaiono solo zoomando (clustering). Tuning possibile: `minPoints` sul MapView, o cluster più aggressivi solo sopra certe soglie. L'utente lo considera un dettaglio
- Stack trace Sentry non simbolizzati (servono org/project slug + SENTRY_AUTH_TOKEN come secret EAS, poi togliere `SENTRY_DISABLE_AUTO_UPLOAD`)
- Filtro per autostrada: richiede prima la colonna `highway` popolata in `service_areas` (il seed OSM non la include)
- Avatar utente (upload foto profilo), post social "giorno 2" (l'agente `social-content` ha già consegnato il post di lancio)
- **Nomi generici aree (~1900)**: sono generici perché OSM (la fonte del seed) non ha un nome migliore — quella fonte è esaurita. Vie realistiche: crowdsourcing con editing moderato (feature post-lancio), una lista ufficiale ADS se reperibile, oppure lasciarli. Non bloccante

## 5. Workflow con l'utente (Marco) — promemoria operativi

- Claude lavora su branch `claude/*` e apre PR; Marco mergia e lancia build/update dal suo Mac (Claude non ha credenziali Expo/Play; per farle lanciare a Claude servirebbe `EXPO_TOKEN` come env dell'ambiente)
- **Dopo ogni `git pull`, se `package.json` è cambiato: `npm install`** (due incidenti già causati da questo)
- Mergiare le PR **prima** di buildare, così main e branch restano allineati
- Le PR mergiate non si riaprono: lavoro successivo = branch riallineato da main + PR nuova
- Verificare sempre con `npx tsc --noEmit` (e idealmente `npx expo-doctor`) prima di committare
