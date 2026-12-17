/**
 * npm run admin:hash
 *
 * Asks for a new admin password (twice, hidden) and prints the value to put in
 * ADMIN_PASSWORD_HASH. The password itself is never stored or logged.
 * The output is a base64-encoded bcrypt hash: raw bcrypt hashes contain `$`
 * characters that .env loaders try to expand.
 */
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { encodeHashForEnv, hashPassword, passwordProblem } from "../src/lib/auth/password";

function ask(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    // Piped input: read the first line, e.g. for scripted setups.
    return new Promise((resolve) => {
      const rl = createInterface({ input: process.stdin });
      rl.once("line", (line) => {
        resolve(line); // resolve before close(): close() fires the "close" handler synchronously
        rl.close();
      });
      rl.once("close", () => resolve(""));
    });
  }
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, callback) {
      if (!muted) process.stdout.write(chunk);
      callback();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    process.stdout.write(question);
    muted = true;
    rl.question("", (answer) => {
      muted = false;
      process.stdout.write("\n");
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  const password = await ask("New admin password: ");
  const problem = passwordProblem(password);
  if (problem) {
    console.error(`Password rejected: ${problem}`);
    process.exit(1);
  }
  if (process.stdin.isTTY) {
    const again = await ask("Repeat password: ");
    if (again !== password) {
      console.error("The passwords do not match.");
      process.exit(1);
    }
  }
  const hash = await hashPassword(password);
  console.log("\nAdd this line to .env (and to your Vercel environment variables):\n");
  console.log(`ADMIN_PASSWORD_HASH=${encodeHashForEnv(hash)}`);
  console.log("\nRestart the server or redeploy afterwards. Existing admin sessions are signed out automatically.");
}

main();
