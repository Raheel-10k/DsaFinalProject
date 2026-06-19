const { readDB, writeDB } = require('../db/index');
const { v4: uuidv4 } = require('uuid');

class User {
  static create(username, password, role) {
    const db = readDB();
    if (db.users.find(u => u.username === username)) {
      throw new Error('Username already exists');
    }
    const newUser = { id: uuidv4(), username, password, role };
    db.users.push(newUser);
    writeDB(db);
    return newUser;
  }

  static findByUsername(username) {
    const db = readDB();
    return db.users.find(u => u.username === username);
  }

  static findById(id) {
    const db = readDB();
    return db.users.find(u => u.id === id);
  }
}

module.exports = User;
