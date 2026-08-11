import * as Crypto from 'expo-crypto';

function randomToken() {
  return `${Crypto.randomUUID()}${Crypto.randomUUID()}`.replaceAll('-', '');
}

export async function createMobileLoginRequest() {
  const state = randomToken();
  const codeVerifier = randomToken();
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    codeVerifier,
    { encoding: Crypto.CryptoEncoding.BASE64 },
  );
  const codeChallenge = digest.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  return { state, codeVerifier, codeChallenge };
}
