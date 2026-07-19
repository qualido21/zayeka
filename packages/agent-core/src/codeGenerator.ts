// PRD Appendix A: TABLE-{A-Z}[A-Z0-9]{2}, excluding ambiguous chars O/0, I/1/L
const FIRST_CHARSET = "ABCDEFGHJKMNPQRSTUVWXYZ";
const SUFFIX_CHARSET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const MAX_ATTEMPTS = 100;

function randomChar(charset: string): string {
  return charset[Math.floor(Math.random() * charset.length)];
}

export class CodeGenerator {
  /** `isTaken` may be sync or async (KV-backed uniqueness checks are async). */
  async generate(isTaken: (code: string) => boolean | Promise<boolean> = () => false): Promise<string> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const code = `TABLE-${randomChar(FIRST_CHARSET)}${randomChar(SUFFIX_CHARSET)}${randomChar(SUFFIX_CHARSET)}`;
      if (!(await isTaken(code))) {
        return code;
      }
    }
    throw new Error(`CodeGenerator: unable to generate a unique code after ${MAX_ATTEMPTS} attempts`);
  }
}

export const codeGenerator = new CodeGenerator();
