# documenso-cachet-digicert

Image Docker de [Documenso](https://github.com/documenso/documenso) `v2.21.1`
avec **une seule modification** : un mode « horodatage seul »
(`patch-scellement.mjs`).

## Ce que ça change

Par défaut, Documenso scelle le PDF final avec le certificat de l'installation.
Si ce certificat n'est pas reconnu par Adobe, Acrobat affiche « Une signature au
moins présente un problème ».

Avec `NEXT_PRIVATE_SIGNING_MODE=timestamp-only`, le PDF final reçoit seulement un
horodatage de document (`/DocTimeStamp`, PAdES) de l'autorité définie dans
`NEXT_PRIVATE_SIGNING_TIMESTAMP_AUTHORITY`, par exemple
`http://timestamp.digicert.com`. Les racines DigiCert font partie de la liste de
confiance d'Adobe (AATL) : Acrobat affiche alors « Signé au moyen de signatures
valables ». La page d'historique de Documenso et la preuve d'intégrité du PDF
sont conservées.

Sans la variable, Documenso garde son comportement d'origine.

## Construire

```bash
docker build -t documenso-cachet-digicert .
```

Le build échoue volontairement si le code de scellement de Documenso a changé
(nouvelle version) : il faut alors revoir `patch-scellement.mjs`.

## Licence

Documenso est distribué sous licence AGPL v3 ; cette modification l'est aussi
(voir `LICENSE`).
