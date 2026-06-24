import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';

const DB_PATH = new URL('../applications.db', import.meta.url).pathname;

let _SQL = null;
async function getSQL() {
  if (!_SQL) _SQL = await initSqlJs();
  return _SQL;
}

export async function open() {
  const SQL = await getSQL();
  let db;
  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }
  db._dirty = false;

  const save = () => {
    const data = db.export();
    writeFileSync(DB_PATH, Buffer.from(data));
    db._dirty = false;
  };

  return {
    exec(sql) {
      db.run(sql);
      db._dirty = true;
    },

    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        run(...params) {
          if (params.length > 0) stmt.bind(params);
          stmt.step();
          stmt.reset();
          db._dirty = true;
        },
        get(...params) {
          if (params.length > 0) stmt.bind(params);
          if (stmt.step()) {
            const row = stmt.getAsObject();
            stmt.reset();
            return row;
          }
          stmt.reset();
          return undefined;
        },
        all(...params) {
          if (params.length > 0) stmt.bind(params);
          const rows = [];
          while (stmt.step()) rows.push(stmt.getAsObject());
          stmt.reset();
          return rows;
        },
      };
    },

    close() {
      if (db._dirty) save();
      db.close();
    },

    save,
  };
}
