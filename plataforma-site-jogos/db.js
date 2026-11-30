const Database = require('better-sqlite3');
const path = require('path');

// Abre o arquivo do banco de dados local já populado
const db = new Database(path.join(__dirname, 'jogosdolem.db'));

// Garante que as tabelas existam caso o arquivo seja movido ou recriado
db.exec(`
  CREATE TABLE IF NOT EXISTS combinar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    descricao TEXT,
    autor TEXT,
    perguntas TEXT
  );

  CREATE TABLE IF NOT EXISTS nonogram (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT
  );

  CREATE TABLE IF NOT EXISTS pontuacao (
    usuarioId INTEGER NOT NULL,
    jogoId INTEGER NOT NULL,
    pontuacao TEXT NOT NULL,
    total TEXT,
    tempo TEXT,
    erros INTEGER,
    jogoNome TEXT
  );

  CREATE TABLE IF NOT EXISTS questionarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_questionario TEXT,
    descricao TEXT,
    autor TEXT,
    perguntas TEXT
  );

  CREATE TABLE IF NOT EXISTS quizes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pergunta TEXT,
    resposta1 TEXT,
    resposta2 TEXT,
    resposta3 TEXT,
    resposta4 TEXT,
    resposta_certa TEXT,
    imagem TEXT
  );

  CREATE TABLE IF NOT EXISTS tabuada (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    desafio TEXT
  );

  CREATE TABLE IF NOT EXISTS usuario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    email TEXT,
    senha TEXT,
    permissao TEXT
  );
`);

// Adaptador compatível com conexao.query() do MySQL
const conexao = {
  connect(callback) {
    console.log('Banco de Dados Local Conectado (Sem XAMPP)');
    if (callback) callback(null);
  },

  query(sql, params, callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    params = params || [];

    try {
      let sqliteSql = sql
        .replace(/`/g, '"')
        .replace(/NOW\(\)/gi, "datetime('now', 'localtime')");

      const isSelect = /^\s*(SELECT|PRAGMA)/i.test(sqliteSql);

      if (isSelect) {
        const rows = db.prepare(sqliteSql).all(...params);
        if (callback) callback(null, rows);
        return rows;
      } else {
        const info = db.prepare(sqliteSql).run(...params);
        const result = {
          insertId: Number(info.lastInsertRowid),
          affectedRows: info.changes
        };
        if (callback) callback(null, result);
        return result;
      }
    } catch (err) {
      console.error('Erro na query SQLite:', sql, '\nDetalhes:', err.message);
      if (callback) callback(err, null);
      else throw err;
    }
  }
};

module.exports = conexao;