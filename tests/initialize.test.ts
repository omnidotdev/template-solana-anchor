import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import * as anchor from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

// `anchor test` starts a local validator, deploys the program, and points
// ANCHOR_PROVIDER_URL and ANCHOR_WALLET at them before running this suite
const provider = anchor.AnchorProvider.env();

const idl = JSON.parse(
  readFileSync("./target/idl/{{program-name}}.json", "utf-8"),
);
const program = new anchor.Program(idl, provider);

// A program only becomes invocable from the slot after the one it was deployed
// in, so let the validator move past the deploy before sending transactions
beforeAll(async () => {
  const deploySlot = await provider.connection.getSlot();
  while ((await provider.connection.getSlot()) <= deploySlot + 1) {
    await Bun.sleep(100);
  }
});

describe("initialize", () => {
  test("stores the authority and bump in the config PDA", async () => {
    const authority = provider.wallet.publicKey;
    const [configPda, bump] = PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      program.programId,
    );

    await program.methods
      .initialize()
      .accounts({ config: configPda, authority })
      .rpc();

    const info = await provider.connection.getAccountInfo(configPda);
    if (!info) throw new Error("config account was not created");
    const config = program.coder.accounts.decode<{
      authority: PublicKey;
      bump: number;
    }>("config", info.data);

    expect(config.authority.toBase58()).toBe(authority.toBase58());
    expect(config.bump).toBe(bump);
  });
});
