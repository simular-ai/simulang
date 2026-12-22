// The `--verifier…` flags of `simulang run`. simulang-js reads its verifier
// settings from the environment, so the flags become variables of the script.

const FLAGS = {
  '--verifier': 'SIMULANG_VERIFIER',
  '--verifier-task': 'SIMULANG_VERIFIER_TASK',
  '--verifier-model': 'SIMULANG_VERIFIER_MODEL',
  '--verifier-threshold': 'SIMULANG_VERIFIER_THRESHOLD',
} as const

type Flag = keyof typeof FLAGS
export type VerifierFlags = Partial<Record<Flag, string>>

/** `null` when `arg` is another flag. */
export function parseVerifierFlag(arg: string): { flags: VerifierFlags } | { error: string } | null {
  const [name = '', ...rest] = arg.split('=')
  if (!Object.hasOwn(FLAGS, name)) return null
  const value = rest.join('=')
  if (!value) return { error: `${name} requires a value (use ${name}=<value>).` }
  if (name === '--verifier' && value !== 'enforce' && value !== 'shadow') {
    return { error: `--verifier must be enforce or shadow, not ${value}.` }
  }
  return { flags: { [name]: value } }
}

/** What is wrong with the flags together, or `null`. */
export function verifierFlagsError(
  flags: VerifierFlags,
  { command, env = process.env }: { command: string; env?: NodeJS.ProcessEnv },
): string | null {
  const [first] = Object.keys(flags)
  if (!first) return null
  if (command !== 'run') return `\`simulang ${command}\` does not accept ${first}.`
  const mode = flags['--verifier'] ?? env.SIMULANG_VERIFIER
  if (!mode || mode === 'off') return `${first} needs --verifier=enforce or --verifier=shadow.`
  if (!flags['--verifier-task'] && !env.SIMULANG_VERIFIER_TASK) {
    return '--verifier needs --verifier-task=<what the script is meant to do>.'
  }
  return null
}

export function verifierEnv(flags: VerifierFlags): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(flags).map(([flag, value]) => [FLAGS[flag as Flag], value]))
}
