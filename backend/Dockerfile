FROM maven:3.9.11-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17.0.16_8-jre
WORKDIR /app
COPY --from=build /app/target/portfolio-api.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod
# Render free tier is 512Mi. Keep heap + metaspace under the hard limit during Spring startup.
ENV JAVA_TOOL_OPTIONS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=45.0 -XX:MaxMetaspaceSize=128m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Djava.net.preferIPv4Stack=true"
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "app.jar"]
