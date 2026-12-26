FROM maven:3.9.11-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17.0.21.1_2-jre
WORKDIR /app
COPY --from=build /app/target/portfolio-api.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod
# Do not rely on JAVA_TOOL_OPTIONS — Render env can override Dockerfile ENV with the old 60% heap.
# Clear it and pin a hard heap so free-tier 512Mi survives Spring Boot startup.
EXPOSE 10000
ENTRYPOINT ["sh", "-c", "unset JAVA_TOOL_OPTIONS; exec java -XX:+UseContainerSupport -Xmx192m -Xms32m -XX:MaxMetaspaceSize=96m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Djava.net.preferIPv4Stack=true -jar app.jar"]
