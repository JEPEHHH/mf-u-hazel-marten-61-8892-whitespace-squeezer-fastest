// main.ts - Whitespace Squeezer for make.fun competition
// Reads /input/<id>.in, writes /output/<id>.out
// Byte-level processing for speed

const fs = require('fs');
const path = require('path');

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';

// Lookup table for blank check - faster than function call
const blankLookup = new Uint8Array(256);
blankLookup[0x20] = 1; // space
blankLookup[0x09] = 1; // tab
const isBlank = (b: number): boolean => blankLookup[b] === 1;

function normalize(input: Buffer): Buffer {
  const len = input.length;
  if (len === 0) return Buffer.alloc(0);
  
  // Output buffer - worst case same size as input
  const out = Buffer.alloc(len);
  let o = 0; // output position
  let i = 0; // input position
  
  while (i < len) {
    const b = input[i];
    
    if (b === 0x0A) {
      // Newline - pass through directly
      out[o++] = 0x0A;
      i++;
      continue;
    }
    
    if (isBlank(b)) {
      // Start of a blank run - find its extent
      let runStart = i;
      let runIsAtLineStart = (runStart === 0);
      
      // Check if there was a newline immediately before (making this a line start)
      if (!runIsAtLineStart && input[runStart - 1] === 0x0A) {
        runIsAtLineStart = true;
      }
      
      // Find end of blank run
      let j = i;
      while (j < len && isBlank(input[j])) {
        j++;
      }
      
      const runEnd = j;
      const runLen = runEnd - runStart;
      
      // Check if this run is at end of line (followed by newline or EOF)
      const runAtLineEnd = (runEnd === len) || (input[runEnd] === 0x0A);
      
      if (runIsAtLineStart && runAtLineEnd) {
        // Entire line is blanks - line stays, just skip the blanks
        // (line structure preserved, blanks removed)
      } else if (runIsAtLineStart) {
        // Run at start of line - remove entirely
      } else if (runAtLineEnd) {
        // Run at end of line - remove entirely
      } else {
        // Run between characters - collapse to single space
        out[o++] = 0x20;
      }
      
      i = runEnd;
      continue;
    }
    
    // Regular character - pass through
    out[o++] = b;
    i++;
  }
  
  // Trim output to actual size
  return out.slice(0, o);
}

function main() {
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  // List input directory to find the test file
  const entries = fs.readdirSync(INPUT_DIR);
  const inputFile = entries.find(f => f.endsWith('.in'));
  
  if (!inputFile) {
    // No input file - write empty output
    process.exit(0);
  }
  
  const inputPath = path.join(INPUT_DIR, inputFile);
  const outputPath = path.join(OUTPUT_DIR, inputFile.replace('.in', '.out'));
  
  const input = fs.readFileSync(inputPath);
  const result = normalize(input);
  fs.writeFileSync(outputPath, result);
  process.exit(0);
}

main();
