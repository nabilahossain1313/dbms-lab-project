const messages = {
  'auth/configuration-not-found': 'Firebase rejected this app configuration. Check the Web API key, enable the sign-in provider, and authorize this host under Authentication > Settings > Authorized domains.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/user-not-found': 'No account was found for this email.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/popup-closed-by-user': 'The Google sign-in window was closed.',
  'auth/popup-blocked': 'Your browser blocked the Google sign-in window. Allow pop-ups and try again.',
  'auth/account-exists-with-different-credential': 'This email uses another sign-in method.',
};

export function friendlyAuthError(error) {
  return messages[error?.code] || error?.message || 'Authentication failed. Please try again.';
}
