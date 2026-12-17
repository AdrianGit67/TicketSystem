FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY TicketSystem.Api/TicketSystem.Api.csproj TicketSystem.Api/
COPY TicketSystem.Application/TicketSystem.Application.csproj TicketSystem.Application/
COPY TicketSystem.Infrastructure/TicketSystem.Infrastructure.csproj TicketSystem.Infrastructure/
RUN dotnet restore TicketSystem.Api/TicketSystem.Api.csproj

COPY TicketSystem.Api/ TicketSystem.Api/
COPY TicketSystem.Application/ TicketSystem.Application/
COPY TicketSystem.Infrastructure/ TicketSystem.Infrastructure/
RUN dotnet publish TicketSystem.Api/TicketSystem.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish ./
EXPOSE 8080
LABEL org.opencontainers.image.title="ticket-api" \
      org.opencontainers.image.description="API systemu rezerwacji biletow kinowych" \
      org.opencontainers.image.version="1.0.0" \ 
      org.opencontainers.image.authors="Adrian Cydejko <cydej2005@gmail.com>" \
      org.opencontainers.image.source="https://github.com/AdrianGit67/TicketSystem" 
USER $APP_UID
CMD ["dotnet", "TicketSystem.Api.dll"]