// Ajoute à Documenso le mode NEXT_PRIVATE_SIGNING_MODE=timestamp-only.
//
// Dans ce mode, le PDF final n'est plus scellé avec notre certificat maison
// (inconnu d'Adobe : bandeau « Une signature au moins présente un problème »).
// Il reçoit seulement un horodatage de document (/DocTimeStamp) de l'autorité
// NEXT_PRIVATE_SIGNING_TIMESTAMP_AUTHORITY (DigiCert), reconnue par Adobe :
// bandeau « Signé au moyen de signatures valables ». La page d'historique de
// Documenso et la preuve d'intégrité du PDF sont conservées.
//
// Sans la variable, le comportement d'origine de Documenso est inchangé.
// Le build échoue si le code attendu n'est plus trouvé (nouvelle version de
// Documenso) : il faut alors revoir ce correctif avant de changer d'image.
import fs from 'node:fs';
import path from 'node:path';

const RACINE = '/app/apps/remix/build/server';
const ANCRE = 'const signPdf = async ({\n  pdf\n}) => {\n';
const AJOUT = `  if (process.env.NEXT_PRIVATE_SIGNING_MODE === "timestamp-only") {
    const tsaSeule = getTimestampAuthority();
    if (!tsaSeule) {
      throw new Error("NEXT_PRIVATE_SIGNING_MODE=timestamp-only : NEXT_PRIVATE_SIGNING_TIMESTAMP_AUTHORITY manquante");
    }
    const { bytes: octetsHorodates } = await pdf.addTimestamp({
      timestampAuthority: tsaSeule,
      longTermValidation: true,
      estimatedSize: 32768
    });
    return octetsHorodates;
  }
`;

const fichiers = [];
const parcourir = (dossier) => {
  for (const nom of fs.readdirSync(dossier)) {
    const chemin = path.join(dossier, nom);
    if (fs.statSync(chemin).isDirectory()) parcourir(chemin);
    else if (nom.endsWith('.js')) fichiers.push(chemin);
  }
};
parcourir(RACINE);

let modifies = 0;
for (const chemin of fichiers) {
  const texte = fs.readFileSync(chemin, 'utf8');
  if (!texte.includes('const signPdf = async')) continue;
  const n = texte.split(ANCRE).length - 1;
  if (n !== 1 || !texte.includes('getTimestampAuthority()') || !texte.includes('pdf.sign(')) {
    throw new Error(`Code inattendu dans ${chemin} (ancre trouvée ${n} fois) : correctif à revoir`);
  }
  fs.writeFileSync(chemin, texte.replace(ANCRE, ANCRE + AJOUT));
  modifies += 1;
  console.log('modifié :', path.relative(RACINE, chemin));
}

if (modifies < 2) {
  throw new Error(`Seulement ${modifies} fichier(s) modifié(s), 2 attendus : correctif à revoir`);
}
console.log(`Correctif cachet DigiCert seul appliqué (${modifies} fichiers).`);
