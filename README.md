# IssueTrack

Aplikacja webowa służąca do organizowania pracy zespołowej nad projektami i zgłoszeniami technicznymi. Narzędzie pozwala dzielić pracę na osobne projekty z określonym limitem godzinowym, rejestrować pojedyncze zadania wraz z szacowaną pracochłonnością, zawężać widok zgłoszeń do wybranego projektu oraz kontrolować postęp prac za pomocą statusów realizacji.

## Jak uruchomić

### Wariant 1: Kontenery Docker (zalecane)

Skopiuj przykładową konfigurację zmiennych środowiskowych i zbuduj środowisko:

```bash
cp .env.example .env
docker compose up --build
```

Po starcie usług poszczególne moduły są dostępne pod adresami:

- **Interfejs webowy:** http://localhost:5173
- **Serwer REST API:** http://localhost:3000
- **Dokumentacja endpointów (Swagger):** http://localhost:3000/api/docs

Wyłączenie środowiska:

```bash
docker compose down
```

### Wariant 2: Uruchomienie bezpośrednio w systemie

Wymaga lokalnie działającej instancji PostgreSQL oraz skonfigurowanego połączenia w pliku `.env`:

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev

# Frontend (w osobnym oknie terminala)
cd frontend
npm install
npm run dev
```

## Aktualne możliwości systemu

- **Zarządzanie projektami:** dodawanie nowych projektów (nazwa, unikalny skrót/kod, maksymalny budżet godzinowy), przeglądanie zestawienia z bieżącym podliczeniem godzin ze wszystkich przypisanych zadań oraz usuwanie projektów.
- **Obsługa zgłoszeń (ticketów):** tworzenie zadań przypisanych do wybranego projektu (tytuł, opis, szacowany czas wykonania w godzinach), aktualizacja statusu realizacji (`OPEN`, `IN_PROGRESS`, `DONE`) bezpośrednio z poziomu listy oraz usuwanie wpisów.
- **Filtrowanie oraz stronicowanie:** wyświetlanie zgłoszeń przypisanych wyłącznie do wskazanego projektu (`GET /projects/:id/tickets`) oraz porcjowanie pełnej listy zadań z wykorzystaniem parametrów `limit` i `offset`.
- **Walidacja i dokumentacja API:** weryfikacja danych wejściowych po stronie serwera oraz interaktywna specyfikacja OpenAPI dostępna pod `/api/docs`.

## Układ katalogów

```text
├── backend         Serwer NestJS, schemat bazy danych oraz migracje Prisma
├── compose.yml     Definicja usług Docker Compose: db (:5432), backend (:3000)
└── frontend        Aplikacja kliencka w React + TypeScript (widoki, klient HTTP, typy)
```