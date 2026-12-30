# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source

COPY OpenFleet.sln .
COPY src/OpenFleet.Domain/OpenFleet.Domain.csproj src/OpenFleet.Domain/
COPY src/OpenFleet.Application/OpenFleet.Application.csproj src/OpenFleet.Application/
COPY src/OpenFleet.Infrastructure/OpenFleet.Infrastructure.csproj src/OpenFleet.Infrastructure/
COPY src/OpenFleet.Api/OpenFleet.Api.csproj src/OpenFleet.Api/
COPY tests/OpenFleet.Tests/OpenFleet.Tests.csproj tests/OpenFleet.Tests/

RUN dotnet restore

COPY . .

RUN dotnet publish src/OpenFleet.Api/OpenFleet.Api.csproj -c Release -o /app/publish --no-restore

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

USER $APP_UID

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "OpenFleet.Api.dll"]
