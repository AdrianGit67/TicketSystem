
# Absolutne Kino – system rezerwacji biletów

- **API:** ASP.NET Core (.NET 10), MediatR, Dapper
- **Baza danych:** PostgreSQL z migracjami DbUp
- **Logowanie:** Keycloak (realm `kino`, role `admin` i `client`)
- **Aplikacja:** Expo / React Native: strona WWW (nginx) i aplikacja mobilna (Expo Go)

https://github.com/user-attachments/assets/33877e34-c0e4-4c3f-ad8b-b6cdce9bcaac


## Usługi

| Usługa | Opis | Port |
|---|---|---|
| `web` | nginx: strona (HTTPS), proxy `/api` do API, proxy Keycloaka | 80, 443, 8443 |
| `api` | REST API | 5000 |
| `keycloak` | serwer logowania | 8080 |
| `expo` | serwer Metro dla Expo Go | 8081 |
| `kino-db`, `keycloak-db` | bazy PostgreSQL | – |
| `migrator` | tworzy tabele w `kino-db` i kończy działanie | – |
| `duckdns` | aktualizuje IP domeny (opcjonalny, profil `duckdns`) | – |

## Wymagania

- Linux z Dockerem i Docker Compose v2 (testowane na Rocky Linux 9)
- `openssl` i `git`
- Zalecane minimum 4 GB RAM i 2 rdzenie CPU, bo build aplikacji Expo jest pamięciożerny
- Do aplikacji mobilnej: telefon z **Expo Go** w tej samej sieci i konto na [expo.dev](https://expo.dev)

## Uruchomienie (adres IP maszyny)

**1. Pobierz repo:**
```bash
git clone https://github.com/AdrianGit67/TicketSystem.git
cd TicketSystem
```

**2. Uruchom skrypt konfiguracyjny:**
```bash
sh setup.sh
```
Skrypt robi trzy rzeczy:
- tworzy `.env` z `.env.example` (jeśli jeszcze go nie ma),
- wpisuje IP maszyny do `APP_HOST`,
- generuje certyfikat self-signed w `certs/`.

Sprawdź wypisany adres `APP_HOST=...`: musi to być IP widoczne w Twojej sieci lokalnej.

**3. Uzupełnij `.env`:**
```bash
nano .env
```
- Zamień wszystkie `zmien_mnie` na własne hasła.
- `EXPO_TOKEN`: wygeneruj go na expo.dev → Account settings → Access tokens. Jest potrzebny tylko do aplikacji mobilnej.

**4. Otwórz porty** (jeśli działa firewalld):
```bash
for p in 80 443 8443 8080 5000 8081; do sudo firewall-cmd --permanent --add-port=$p/tcp; done
sudo firewall-cmd --reload
```

**5. Zbuduj i uruchom:**
```bash
docker compose up -d --build
docker compose ps
```
Pierwszy build trwa 5–15 minut (pobieranie obrazów, `npm ci`, `dotnet publish`). Kolejne uruchomienia trwają około minuty. Gotowe, gdy wszystkie usługi mają status `Up` (a te z healthcheckiem `healthy`), a `migrator` zakończył się z kodem 0.

**6. Zaakceptuj certyfikat:** certyfikat jest self-signed, więc w każdej przeglądarce trzeba go zaakceptować **dwa razy**:
1. wejdź na `https://<IP>:8443` i zaakceptuj ostrzeżenie (to Keycloak),
2. wejdź na `https://<IP>` i zaakceptuj ostrzeżenie (to strona).

## Adresy

| Co | Adres |
|---|---|
| Strona | `https://<APP_HOST>` |
| Panel administracyjny Keycloaka | `https://<APP_HOST>:8443/admin` (login z `KC_ADMIN_USER` / `KC_ADMIN_PASSWORD`) |
| Aplikacja mobilna (Expo Go) | `exp://<APP_HOST>:8081` |
| API | `http://<APP_HOST>:5000` |

## Konta testowe

Realm `kino` importuje się automatycznie przy pierwszym starcie Keycloaka:

| Login | Hasło | Rola |
|---|---|---|
| `admin1` | `Admin123!` | admin: zarządzanie salami, filmami i seansami |
| `klient1` | `Klient123!` | client: kupowanie i anulowanie biletów |

Przy pierwszym uruchomieniu migrator wstawia przykładowe dane: 2 sale, 4 filmy i seanse na 3 kolejne dni (od dnia uruchomienia). Można od razu kupić bilet jako `klient1` albo jako `admin1` edytować, usuwać i dodawać seanse.

## Scenariusz testowy

**Bez logowania:**
1. Na stronie głównej (repertuar) przełączaj dni i otwórz film: widać plakat, opis, czas trwania, ograniczenie wiekowe i listę seansów.

**Klient (`klient1`):**
1. Zaloguj się, wybierz seans i zaznacz kilka miejsc na mapie sali. Zobaczysz podsumowanie z ceną; kup bilety.
2. Wróć do tego samego seansu: kupione miejsca są oznaczone jako zajęte i nie da się ich wybrać.
3. W „Moje bilety” zobaczysz kupione bilety. Anuluj jeden: miejsce znów będzie wolne.
4. Panel admina nie jest dostępny dla klienta.

**Admin (`admin1`):**
1. Zaloguj się i otwórz „Panel admina”.
2. **Sale:** dodaj nową salę, potem ją usuń.
3. **Filmy:** dodaj film. Formularz sprawdza dane (plakat musi być adresem `http(s)://`, opis może mieć do 1000 znaków). Potem edytuj film.
4. **Seanse:** dodaj seans. Formularz pokazuje godzinę zakończenia (film plus 15 min sprzątania).
5. Spróbuj dodać seans w tej samej sali, w czasie nakładającym się na inny: API go odrzuci.
6. Edytuj albo usuń seans bez biletów.
7. Seans, na który klient kupił bilet (krok 1 klienta), pokazuje „Sprzedane bilety”: nie można go edytować ani usunąć.

Po wylogowaniu znikają „Moje bilety” i panel admina.

## Aplikacja mobilna (Expo Go)

1. Zaloguj się w Expo Go na **to samo konto Expo**, do którego należy `EXPO_TOKEN`. Bez tego iPhone nie otworzy projektu.
2. W aparacie albo Safari otwórz `exp://<APP_HOST>:8081`.
3. Pierwsze otwarcie trwa 30–90 s, bo Metro buduje bundle. Kolejne są szybkie.

## Wariant z domeną DuckDNS

Zamiast IP można użyć darmowej domeny z [duckdns.org](https://www.duckdns.org). Adres strony się wtedy nie zmienia, nawet gdy zmieni się IP maszyny, bo kontener `duckdns` co 5 minut aktualizuje rekord domeny.

W `.env` zakomentuj linię `APP_HOST=<IP>` i ustaw:
```env
COMPOSE_PROFILES=duckdns
DUCKDNS_DOMAIN=twoja-domena
DUCKDNS_TOKEN=token-z-duckdns.org
APP_HOST=${DUCKDNS_DOMAIN}.duckdns.org
```
`APP_HOST` musi stać **pod** `DUCKDNS_DOMAIN`.

W tym trybie `setup.sh` nie zmienia `.env` i nie generuje certyfikatu. Wygeneruj go ręcznie, dla domeny:
```bash
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout certs/kino.key -out certs/kino.crt \
  -subj "/CN=twoja-domena.duckdns.org" \
  -addext "subjectAltName=DNS:twoja-domena.duckdns.org"
```

Jedna domena może wskazywać tylko na jedną maszynę naraz. Nie uruchamiaj profilu `duckdns` na dwóch maszynach jednocześnie, bo będą sobie nawzajem przestawiać IP.

## Zmiana IP maszyny (wariant z IP)

```bash
sh setup.sh
docker compose up -d --build
```
Przebudowa jest konieczna, bo adresy API i Keycloaka są wbudowywane w stronę podczas builda. Po zmianie trzeba też ponownie zaakceptować certyfikat w przeglądarce.

Keycloak zapisuje adresy przekierowań (`redirectUris`) tylko przy **pierwszym** imporcie realmu. Jeśli Keycloak był już uruchomiony pod starym adresem, dopisz nowe adresy w panelu (Clients → `kino-app`) albo usuń jego wolumen i uruchom ponownie:
```bash
docker compose down
docker volume ls | grep keycloak     # odczytaj nazwę wolumenu
docker volume rm <nazwa_wolumenu_keycloaka>
docker compose up -d
```
To usuwa tylko dane Keycloaka (zmiany z panelu). Filmy, seanse i bilety zostają w `kino-db`.

## Rozwiązywanie problemów

| Problem | Co sprawdzić |
|---|---|
| Przycisk „Zaloguj” nic nie robi | Zaakceptuj certyfikat na `https://<APP_HOST>:8443`. Sprawdź, czy Keycloak już wstał: `docker compose logs keycloak \| grep -i listening`. |
| `Invalid parameter: redirect_uri` | Realm ma zapisany stary adres. Zobacz sekcję „Zmiana IP maszyny”. |
| Strona działa tylko na maszynie z Dockerem | Firewall (krok 4). W VirtualBox karta sieciowa VM musi być w trybie **Bridged**. |
| Strona bez filmów / błąd API | `docker compose logs --tail 30 api` oraz `docker compose ps migrator` (kod wyjścia 0). |
| Build trwa bardzo długo | Pierwszy build jest wolny. Sprawdź `free -h`; przy braku RAM dodaj pamięci VM albo buduj po jednej usłudze: `docker compose build web`. |
| Expo Go każe się zalogować do Expo CLI | Sprawdź `EXPO_TOKEN` w `.env` i to, czy Expo Go jest zalogowane na to samo konto. |

Przydatne komendy:
```bash
docker compose ps                       # stan usług
docker compose logs -f <usługa>         # logi na żywo
docker compose restart <usługa>
docker compose down                     # zatrzymanie (dane zostają w wolumenach)
```

`docker compose down -v` usuwa **wszystkie dane**: filmy, bilety i konfigurację Keycloaka.

## Rozwój lokalny (bez Dockera)

```powershell
dotnet build TicketSystem.Api/TicketSystem.Api.slnx
dotnet test  TicketSystem.Api/TicketSystem.Api.slnx
dotnet run --project TicketSystem.Migrator
dotnet run --project TicketSystem.Api --launch-profile http   # Scalar UI: /scalar
```
Aplikacja: `cd TicketSystem.App && npm install && npx expo start`.
