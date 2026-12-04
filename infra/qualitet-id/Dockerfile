FROM quay.io/keycloak/keycloak:26.4.7 AS builder
ENV KC_DB=postgres KC_HEALTH_ENABLED=true
RUN /opt/keycloak/bin/kc.sh build
FROM quay.io/keycloak/keycloak:26.4.7
COPY --from=builder /opt/keycloak/ /opt/keycloak/
COPY --chown=1000:0 realm.json /opt/keycloak/data/import/qualitet-realm.json
ENV KC_DB=postgres KC_HEALTH_ENABLED=true KC_HTTP_ENABLED=true KC_HTTP_PORT=8080 KC_PROXY_HEADERS=xforwarded
EXPOSE 8080
ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]
CMD ["start","--optimized","--import-realm"]
