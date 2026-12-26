import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
const OPT = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };
/** @returns {Promise<Buffer>} */
const derive = (/** @type {string} */ pw, /** @type {Buffer} */ salt) =>
  new Promise((ok, no) => scrypt(pw, salt, 32, OPT, (e, k) => (e ? no(e) : ok(k))));

export async function hashPassword(/** @type {string} */ pw) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await derive(pw, salt)).toString('hex')}`;
}
export async function checkPassword(/** @type {string} */ pw, /** @type {string} */ stored) {
  const [salt, key] = stored.split(':');
  return timingSafeEqual(await derive(pw, Buffer.from(salt, 'hex')), Buffer.from(key, 'hex'));
}
