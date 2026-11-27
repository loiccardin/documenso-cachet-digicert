# Documenso officiel + une seule modification : le mode « cachet DigiCert seul »
# (voir patch-scellement.mjs et README.md).
FROM documenso/documenso:v2.21.1

COPY patch-scellement.mjs /tmp/patch-scellement.mjs
RUN node /tmp/patch-scellement.mjs
