#!/usr/bin/env node
const { execSync } = require("child_process");

function run(cmd) {
  execSync(cmd, { stdio: "inherit" });
}

try {
  run("npx prisma migrate deploy");
} catch {
  console.log("migrate deploy failed — attempting baseline...");

  // Cria a tabela de histórico do Prisma e marca todas as migrations como aplicadas
  run(`npx prisma migrate resolve --applied 20251110193306`);

  // Tenta de novo
  run("npx prisma migrate deploy");
}
