# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Cinema ticket system: ASP.NET Core minimal API on .NET 10, PostgreSQL, Keycloak for auth. University project for a "Wirtualizacja i konteneryzacja" course. `wymagania.txt` is the user's own rough checklist, not a spec from the lecturer, so don't treat it as requirements; lecture slides with the expected Docker/Compose conventions are in `wykładyDocker/`. Code, messages and comments are in Polish.

The user is learning. Default mode: show one simplest complete example in chat (where it goes + line-by-line explanation), then for the remaining pieces describe only what they must do/check and let the user write the logic. Give more code only when they ask for help. Edit files directly only when they ask.

## Commands

The solution file is `TicketSystem.Api/TicketSystem.Api.slnx` (not in the repo root).

```powershell
dotnet build TicketSystem.Api/TicketSystem.Api.slnx
dotnet test  TicketSystem.Api/TicketSystem.Api.slnx
dotnet test  TicketSystem.Api/TicketSystem.Api.slnx --filter "FullyQualifiedName~ReserveSeatsCommandHandlerTests.Handle_ShouldReturnFail_WhenSeatIsAleadyTaken"
dotnet run --project TicketSystem.Api --launch-profile http   # http://localhost:5120, Scalar UI at /scalar in Development
dotnet run --project TicketSystem.Migrator                    # applies SQL migrations (DbUp)
```

On Windows PowerShell 5.1 use `curl.exe`, not `curl` (alias of Invoke-WebRequest). A Postman collection (folders Publiczne/Admin/Klient, OAuth2 per folder) lives in `postman/`.

## Architecture

Layering: `Api` → `Application` → `Infrastructure` (Api never references Infrastructure types directly except DI registration in `Program.cs`).

- **Api** (`TicketSystem.Api`): `Program.cs` wires DI, NLog, JWT and policies; all routes are in `EndpointExtensions.cs` (`MapMovieEndpoints`, `MapShowtimeEndpoints`, …). Every endpoint sends a MediatR request and passes the result through `ResultCheck`, which maps any `Result.Fail` to **400** (including "not found" and empty lists).
- **Application**: one file per use case containing the `record` command/query *and* its handler (e.g. `Showtimes/ReserveSeatsCommandHandler.cs` also defines `ReserveSeatsRequest` used as the HTTP body). Input validation lives inside handlers and returns `Result<T>.Fail(message, errors)`; there is no FluentValidation. `Behaviors/LoggingBehavior` is a MediatR pipeline behavior logging every request.
- **Infrastructure**: repository interfaces + Dapper repositories with raw SQL (lowercase PostgreSQL columns), and all DTOs in `Models/` (these double as domain models). `IDbConnection` is a scoped `NpgsqlConnection`.
- **Migrator**: console app using DbUp; SQL scripts in `TicketSystem.Migrator/SQL/NNN_*.sql` are embedded resources and run once each, so add new numbered scripts instead of editing applied ones.

Business rules worth knowing: showtimes get `EndTime = start + duration + 15 min` cleaning buffer and are rejected if they overlap another showtime in the same hall; seat double-booking is prevented by a UNIQUE constraint on `(showtimeid, rownumber, seatnumber)`, and `ReserveSeatsCommandHandler` turns the 23505 violation into a friendly failure. All times are UTC (`DateTime.UtcNow`, `timestamptz` columns).

## Auth (Keycloak)

- Keycloak runs on a Rocky Linux VM (Docker) from the root `compose.yaml`; realm `kino`, public client `kino-cli` (direct access grants), realm roles `admin` / `client`.
- Client mappers add `aud: ticket-api` and a flat `roles` claim (in addition to Keycloak's nested `realm_access.roles`). The API relies on the flat claim: `RoleClaimType = "roles"`, `MapInboundClaims = false`.
- `appsettings.json` → `Keycloak:Authority` must equal the token's `iss` exactly (`http://<VM_IP>:8080/realms/kino`; HTTP, so `RequireHttpsMetadata = false`).
- Policies `Admin` and `Client` are applied with `.RequireAuthorization("…")`; GET catalogue endpoints are public. The user id for tickets always comes from the token's `sub` claim, never from the URL or body (`/users/me/tickets`).

## Compose conventions

Follow the lecture style already used in `compose.yaml`: Compose V2 without a `version` key, document markers `---` / `...`, pinned image tags read from `.env`, named volumes, an explicit bridge network (`kino_net`) so services resolve each other by name, `depends_on` with `condition: service_healthy` backed by a `healthcheck`. `.env` is git-ignored; `.env.example` is the committed template. On the VM SELinux is enforcing, so bind mounts need `:Z`.

## Tests

`TicketSystem.Application.Tests`: xUnit + Moq + FluentAssertions. Handlers are tested in isolation with mocked repositories; assertions check `Result.Success`/`Message` and that repositories were (not) called.
