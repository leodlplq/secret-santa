import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";

import bcrypt from "bcryptjs";

async function main() {
  let password = process.argv[2];

  if (!password) {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    password = await rl.question("Mot de passe administrateur : ");
    rl.close();
  }

  if (!password || password.length < 8) {
    console.error("Le mot de passe doit contenir au moins 8 caractères.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);

  console.log("\nADMIN_PASSWORD_HASH — à coller tel quel dans Coolify :");
  console.log(hash);
  console.log(
    "\nVersion échappée — pour un fichier .env / .env.local (les $ doivent être échappés) :"
  );
  console.log(hash.replace(/\$/g, "\\$"));
  console.log("\nSESSION_SECRET suggéré :");
  console.log(randomBytes(32).toString("base64url"));
  console.log(
    "\nCopie ces valeurs dans tes variables d'environnement (Coolify ou .env.local).",
  );
}

main();
