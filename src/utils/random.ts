export function randomString(alphabet: string[], maxLength: number): string {
  const length = Math.floor(Math.random() * (maxLength + 1))
  let output = ''

  for (let i = 0; i < length; i += 1) {
    output += alphabet[Math.floor(Math.random() * alphabet.length)] ?? ''
  }

  return output
}
