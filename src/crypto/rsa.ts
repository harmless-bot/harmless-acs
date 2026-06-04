// Basic educational RSA math using BigInt where necessary

export const gcd = (a: number, b: number): number => {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
};

// Extended Euclidean Algorithm
export const modInverse = (a: number, m: number): number | null => {
  let m0 = m;
  let y = 0, x = 1;

  if (m === 1) return 0;

  while (a > 1) {
    if (m0 === 0) return null; // No inverse
    const q = Math.floor(a / m0);
    let t = m0;
    
    m0 = a % m0;
    a = t;
    t = y;
    
    y = x - q * y;
    x = t;
  }

  if (x < 0) {
    x += m;
  }
  return x;
};

// Modular exponentiation: (base^exp) % mod
export const modPow = (base: bigint, exp: bigint, mod: bigint): bigint => {
  let res = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) {
      res = (res * base) % mod;
    }
    exp = exp / 2n;
    base = (base * base) % mod;
  }
  return res;
};

// Simple prime check for educational purposes
export const isPrime = (num: number): boolean => {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
};

// Generate list of small primes (up to max)
export const generateSmallPrimes = (max: number): number[] => {
  const primes = [];
  for (let i = 2; i <= max; i++) {
    if (isPrime(i)) primes.push(i);
  }
  return primes;
};

// Convert string to BigInt
export const textToBigInt = (text: string): bigint => {
  let hex = '';
  for (let i = 0; i < text.length; i++) {
    hex += text.charCodeAt(i).toString(16).padStart(2, '0');
  }
  return BigInt('0x' + hex);
};

// Convert BigInt to string
export const bigIntToText = (num: bigint): string => {
  let hex = num.toString(16);
  if (hex.length % 2 !== 0) hex = '0' + hex;
  let text = '';
  for (let i = 0; i < hex.length; i += 2) {
    text += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
  }
  return text;
};

// Factoring n (naive approach for demonstration)
export const naiveFactorize = (n: number): { p: number, q: number } | null => {
  if (n % 2 === 0) return { p: 2, q: n / 2 };
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) {
      return { p: i, q: n / i };
    }
  }
  return null;
};
