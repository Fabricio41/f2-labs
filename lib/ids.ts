export function idValido(id: string) {
  return /^[1-9]\d{0,18}$/.test(id) &&
    BigInt(id) <= BigInt("9223372036854775807");
}
