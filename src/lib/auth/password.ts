import { hash, verify, type Options } from "@node-rs/argon2";

const argon2Options: Options = {
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
  outputLen: 32,
  algorithm: 2,
};

export function hashPassword(password: string) {
  return hash(password, argon2Options);
}

export function verifyPassword({
  password,
  hash: passwordHash,
}: {
  password: string;
  hash: string;
}) {
  return verify(passwordHash, password, argon2Options);
}
