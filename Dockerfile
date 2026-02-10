# Użyj oficjalnego obrazu Node.js z LTS
FROM node:20

# Ustaw katalog roboczy w kontenerze
WORKDIR /app

# Skopiuj pliki aplikacji do katalogu roboczego
COPY package*.json ./
COPY . .

# Zainstaluj zależności
RUN npm install

# Ustaw zmienną środowiskową PORT
ENV PORT=8080

# Otwórz port 8080
EXPOSE 8080

# Uruchom aplikację
CMD ["npm", "start"]
