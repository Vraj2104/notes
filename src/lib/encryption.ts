// Simple XOR encryption for demo purposes
// In production, use a proper encryption library

export const encryptText = (text: string, password: string): string => {
  let encrypted = "";
  for (let i = 0; i < text.length; i++) {
    encrypted += String.fromCharCode(
      text.charCodeAt(i) ^ password.charCodeAt(i % password.length)
    );
  }
  return btoa(encrypted);
};

export const decryptText = (encrypted: string, password: string): string | null => {
  try {
    const decoded = atob(encrypted);
    let decrypted = "";
    for (let i = 0; i < decoded.length; i++) {
      decrypted += String.fromCharCode(
        decoded.charCodeAt(i) ^ password.charCodeAt(i % password.length)
      );
    }
    return decrypted;
  } catch {
    return null;
  }
};
