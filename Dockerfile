# 1. Etapa de Construcción (Build Stage)
# Usa una imagen base con Node.js y las herramientas necesarias para la construcción.
FROM node:18-alpine AS builder

# Establece el directorio de trabajo dentro del contenedor.
WORKDIR /app

# Copia los archivos de configuración del proyecto (package.json y package-lock.json).
# Esto permite que Docker use el cache de la capa para 'npm install' si estos archivos no cambian.
COPY package.json package-lock.json ./

# Instala las dependencias del proyecto.
RUN npm ci

# Copia el resto de los archivos del proyecto al contenedor.
COPY . .

# Construye la aplicación Next.js para producción.
# El comando 'next build' generará los archivos estáticos y el servidor de producción.
RUN npm run build

# 2. Etapa de Producción (Production Stage)
# Usa una imagen base más ligera para la aplicación final.
# La imagen 'node:18-alpine' es una excelente opción.
FROM node:18-alpine AS runner

# Establece el directorio de trabajo para la aplicación final.
WORKDIR /app

# Establece la variable de entorno para que Next.js funcione en modo standalone.
ENV NEXT_TELEMETRY_DISABLED 1

# Copia únicamente los archivos necesarios de la etapa de construcción.
# Esto reduce significativamente el tamaño de la imagen final.
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Exponer el puerto en el que la aplicación escuchará.
EXPOSE 3000

# El comando a ejecutar cuando el contenedor se inicie.
# 'node server.js' es el comando para iniciar el servidor de Next.js en modo standalone.
CMD ["node", "server.js"]