FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY Siedro.Api/Siedro.Api.csproj Siedro.Api/
COPY Siedro.Core/Siedro.Core.csproj Siedro.Core/

RUN dotnet restore ./Siedro.Api/Siedro.Api.csproj

COPY Siedro.Api/ ./Siedro.Api/
COPY Siedro.Core/ ./Siedro.Core/

WORKDIR /src

WORKDIR /src/Siedro.Api
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app

COPY --from=build /app .

EXPOSE 5064
ENV ASPNETCORE_URLS=http://0.0.0.0:5064
ENTRYPOINT ["dotnet", "Siedro.Api.dll"]