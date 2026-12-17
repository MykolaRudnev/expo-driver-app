# RouteMate — aplikacja dla kierowcy

Prototyp mobilny w stylu marki [RouteMate](https://pl.routemate.com): ekran główny serwisu z perspektywy kierowcy. Od razu widać, czy z autem jest coś nie tak, kiedy następny serwis i co nadchodzi. Dane są lokalne (`src/data/*.json`), bez backendu i logowania. Na dole stoi szuflada „Notatka mechanika”: losowa porada (nigdy ta sama dwa razy z rzędu), rysunek auta i wykres przejechanych kilometrów z wnioskiem, kiedy wypada serwis.

## Jak to wygląda

Zrzuty z emulatora Androida. Kierowca ma w garażu trzy auta i przełącza je zakładkami u góry albo przesuwając palcem w bok.

| 1. Wszystko pod kontrolą | 2. Serwis po terminie |
|---|---|
| <img src="docs/screens/1-ekran-glowny.png" width="260" alt="Ekran główny: Octavia, następny serwis za 2340 km"> | <img src="docs/screens/2-po-terminie.png" width="260" alt="Yaris: czerwona naklejka, serwis po terminie"> |
| Pierwsza linijka odpowiada na pytanie „czy coś jest nie tak?”. Duża naklejka mówi, kiedy następny serwis: za tyle kilometrów albo do tej daty, co nastąpi wcześniej. Niżej lista tego, co nadchodzi. | Gdy termin minął, naklejka i ikony robią się czerwone, a lista zaczyna się od najpilniejszej rzeczy. Status jest też opisany słowem i ikoną, nie tylko kolorem. |
| **3. Notatka mechanika** | **4. Nowe auto, brak historii** |
| <img src="docs/screens/3-notatka-mechanika.png" width="260" alt="Szuflada: porada, rysunek auta i wykres kilometrów"> | <img src="docs/screens/4-brak-historii.png" width="260" alt="Fabia: pusty stan bez historii serwisowej"> |
| Pomarańczowy pasek na dole wysuwa się w górę. W środku jest nowa porada przy każdym otwarciu, rysunek auta i wykres: ile jeździsz miesięcznie i za ile miesięcy wypada serwis. Telefon delikatnie wibruje przy otwarciu i zamknięciu. | Gdy auto nie ma jeszcze żadnego serwisu, ekran nie jest pusty, tylko mówi, co się stanie: pierwsza wizyta ustawi przypomnienie. |

### UI i detale

| Ekran główny (PL) | Przejście między autami | Ustawienia języka |
|---|---|---|
| <img src="docs/rev3-home-pl.png" width="260" alt="Ekran główny po rebrandzie RouteMate"> | <img src="docs/rev3-tab-transition.png" width="260" alt="Animacja przełączania zakładek"> | <img src="docs/rev3-settings.png" width="260" alt="Wybór języka polski lub angielski"> |

| Garaż trzech aut | Etap dopracowania UI |
|---|---|
| <img src="docs/rev3-cars.png" width="260" alt="Zakładki Octavia, Yaris, Fabia"> | <img src="docs/stage4.png" width="260" alt="Podsumowanie warstwy wizualnej i ruchu"> |

Stos: Expo + React Native + TypeScript, Reanimated, Gesture Handler, @gorhom/bottom-sheet, expo-haptics, react-native-svg. Szczegóły projektu wizualnego: [docs/DESIGN.md](docs/DESIGN.md), architektura: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Uruchomienie (emulator Androida)

Wymagania: Node.js 20+, Android Studio z emulatorem (testowane na `Pixel_8_API_35`).

```bash
npm install
npx expo start
```

Przy uruchomionym emulatorze naciśnij `a`: Expo zainstaluje Expo Go i otworzy aplikację.
Jeśli port 8081 jest zajęty, użyj `npx expo start --port 8082`.

## Testy

```bash
npm run typecheck   # tsc --noEmit
npm test            # testy jednostkowe: jest-expo + Testing Library (116)
npm run test:e2e    # Playwright na buildzie web (9), wymaga zainstalowanego Google Chrome
```

E2E sprawdza główny przepływ w przeglądarce: ekran z danymi, zmianę auta (tap i swipe), otwieranie i zamykanie szuflady z poradą, rysunkiem i wykresem oraz zmianę języka. Natywne gesty i haptykę sprawdzałem ręcznie na emulatorze Androida.

## Decyzje

- **Szuflada inline z peekiem zamiast modala.** BottomSheet jest stale widoczny jako pasek (peek → połowa → prawie cały ekran), więc nie zasłania ekranu głównego i nie trzeba go „zamykać”.
- **Swipe między autami na treści, nie od krawędzi.** Krawędzie ekranu należą do systemowego gestu wstecz na Androidzie, więc gest startuje dopiero 24 pt od brzegu i działa tylko poziomo, żeby nie gryzł się z przewijaniem i szufladą.
- **Haptyka na zmianie snap pointu.** Lekki impuls, gdy szuflada rusza w górę z peeka, miękki przy powrocie, a przy zmianie auta selekcja (lub ostrzeżenie dla auta po terminie). Wszystkie zdarzenia są w jednej mapie (`src/logic/haptics.ts`).
- **Lepiej mniej, a dopracowane.** Jeden ekran, jedna szuflada, jedna interakcja. Zamiast dokładać funkcje dopracowałem stany (pusty, wkrótce, po terminie), dostępność i tryb ograniczonego ruchu.

## Workflow z AI

- **Opus planuje i decyduje:** projekt, architektura, ruch i haptyka, przegląd kodu. Praca szła etapami (projekt → logika → szkielet → UI), z moją akceptacją po każdym i sprawdzeniem na emulatorze.
- **Subagenci Sonnet** robili lżejszą pracę: `test-writer` (testy jednostkowe), `e2e-runner` (Playwright), `quick-fixer` (drobne poprawki), reviewerzy React i TypeScript. Opus przeglądał ich wynik przed każdym commitem.
- **Audyt i review Ponytail** na końcu. Znalazły realny błąd: wykres obiecywał serwis „za ~2 mies.” przy naklejce „po terminie”. Poprawka ma testy jednostkowe i E2E.

## Co dalej

- Duże czcionki systemowe: układ nie był testowany przy maksymalnym skalowaniu tekstu.
- Granica błędów (error boundary) dla pustego garażu: dziś pusty `garage.json` zatrzymuje aplikację wyjątkiem.
- Spójny styl rysunków aut: trzy rysunki CC0 mają trzy różne style (szkic, ilustracja, kontur).
- Pozostałe punkty pominięte w review:
  - zapamiętywanie wybranego języka;
  - odświeżanie „dzisiejszej” daty po powrocie aplikacji z tła;
  - E2E dla swipe'a od krawędzi i szybkiego rzutu;
  - na webie tap w pasek otwiera szufladę wyżej niż do połowy.