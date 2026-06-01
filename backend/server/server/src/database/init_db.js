const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

function splitSqlQueries(sql) {
  const queries = [];
  let currentQuery = "";
  let inString = false;
  let stringChar = null;
  let escape = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];

    if (escape) {
      currentQuery += char;
      escape = false;
      continue;
    }

    if (char === "\\") {
      currentQuery += char;
      escape = true;
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      if (!inString) {
        inString = true;
        stringChar = char;
      } else if (char === stringChar) {
        inString = false;
        stringChar = null;
      }
      currentQuery += char;
      continue;
    }

    if (char === ";" && !inString) {
      queries.push(currentQuery.trim());
      currentQuery = "";
      continue;
    }

    currentQuery += char;
  }

  if (currentQuery.trim().length > 0) {
    queries.push(currentQuery.trim());
  }

  return queries;
}

async function initDB() {
  console.log("Iniciando inicialização do banco de dados...");
  
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "senai103",
    multipleStatements: false
  });

  try {
    const schemaPath = path.join(__dirname, "schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");

    // Limpa comentários de bloco e de linha que não estão dentro de strings
    // Um método simples é limpar linhas que começam com '--'
    const cleanedLines = sql.split("\n").map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith("--")) {
        return "";
      }
      return line;
    });
    const cleanedSql = cleanedLines.join("\n");

    const queries = splitSqlQueries(cleanedSql).filter(q => q.length > 0);

    for (let i = 0; i < queries.length; i++) {
      const query = queries[i];
      try {
        await connection.query(query);
      } catch (err) {
        console.error(`Erro ao executar query ${i + 1}:`);
        console.error(query);
        console.error(err.message);
        throw err;
      }
    }

    console.log("Banco de dados LearnAI inicializado com sucesso!");
  } catch (error) {
    console.error("Erro na inicialização do banco de dados:", error);
  } finally {
    await connection.end();
  }
}

initDB();
