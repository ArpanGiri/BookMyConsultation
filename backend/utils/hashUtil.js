/**
 * Password hashing helpers (bcryptjs - pure JavaScript, no native build needed).
 * - generateSalt: create a random salt
 * - hashPassword: salt + hash a plain text password
 * - comparePasswords: verify a plain text password against a stored hash
 */
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

const generateSalt = () => bcrypt.genSalt(SALT_ROUNDS);

/**
 * @param {string} plainPassword
 * @param {string} [salt] optional pre-generated salt
 * @returns {Promise<{hash: string, salt: string}>}
 */
const hashPassword = async (plainPassword, salt) => {
  const usedSalt = salt || (await generateSalt());
  const hash = await bcrypt.hash(plainPassword, usedSalt);
  return { hash, salt: usedSalt };
};

const comparePasswords = (plainPassword, hashedPassword) =>
  bcrypt.compare(plainPassword, hashedPassword);

module.exports = { generateSalt, hashPassword, comparePasswords };
