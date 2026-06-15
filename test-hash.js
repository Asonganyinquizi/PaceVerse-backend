const bcrypt = require('bcrypt');
const hash = '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW';
const passwords = ['password', 'password123', '123456', '12345678', 'admin', 'mentor', 'tutor', 'student', 'pass', 'parseverse', 'mashamasoma'];
for (const p of passwords) {
  if (bcrypt.compareSync(p, hash)) {
    console.log('MATCH FOUND:', p);
    process.exit(0);
  }
}
console.log('NO MATCH FOUND');
