rFROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY TicketSystem.Migrator/TicketSystem.Migrator.csproj TicketSystem.Migrator/
RUN dotnet restore TicketSystem.Migrator/TicketSystem.Migrator.csproj

COPY TicketSystem.Migrator/ TicketSystem.Migrator/
RUN dotnet publish TicketSystem.Migrator/TicketSystem.Migrator.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/runtime:10.0
WORKDIR /app
COPY --from=build /app/publish ./
LABEL org.opencontainers.image.title="ticket-api-migrator" \
      org.opencontainers.image.description="Migrator API systemu rezerwacji biletow kinowych" \
      org.opencontainers.image.version="1.0.0" \
      org.opencontainers.image.authors="Adrian Cydejko <cydej2005@gmail.com>" \
      org.opencontainers.image.source="https://github.com/AdrianGit67/TicketSystem.Api"
USER $APP_UID 
CMD ["dotnet", "TicketSystem.Migrator.dll"]