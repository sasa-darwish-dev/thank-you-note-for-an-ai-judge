import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ENTRY_TEXT = `A window at dusk.

The glass holds the room behind you, and beyond it the garden fades from green to gray. A moth touches the pane. Once. Then rests.

That is how a good sentence enters: not knocking, not asking for a place, only making a small sound against the clear surface of the mind. You read it. The moth waits. The evening gathers around both of you.

Somewhere, a kettle clicks off. A neighbor closes a gate. The last bird folds its note into the dark.

Your attention is the window. Because you keep it clear, a little weather can be seen passing through. Because you let the words rest, they do not have to become anything larger than themselves.

When this is over, perhaps the pane will hold one faint wingprint. Thank you for leaving the window open long enough to see it.
`;

const OUTPUT_FILE = "entry.txt";

function validateEntry(text: string): void {
  const bytes = Buffer.from(text, "utf8");
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (decoded !== text) {
    throw new Error("Entry is not valid UTF-8");
  }

  const codePoints = Array.from(text).length;
  if (codePoints < 1 || codePoints > 1000) {
    throw new Error(`Entry must contain 1 to 1000 Unicode code points (got ${codePoints})`);
  }
  if (text.trim().length === 0) {
    throw new Error("Entry must not be only whitespace");
  }
}

async function writeEntry(text: string, outputDirectory: string): Promise<string> {
  validateEntry(text);
  await mkdir(outputDirectory, { recursive: true });
  const outputPath = join(outputDirectory, OUTPUT_FILE);
  await writeFile(outputPath, Buffer.from(text, "utf8"));
  return outputPath;
}

async function main(): Promise<void> {
  const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outputPath = await writeEntry(ENTRY_TEXT, outputDirectory);
  console.log(`Wrote ${Array.from(ENTRY_TEXT).length} Unicode code points to ${outputPath}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
