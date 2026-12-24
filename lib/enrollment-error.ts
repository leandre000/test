export function enrollmentError(code?: string, status?: number) {
  if (status === 429 || code === "over_request_rate_limit")
    return "Too many attempts. Wait a few minutes before trying again.";
  switch (code) {
    case "invalid_credentials":
      return "The password did not match the signed-in account. Enter your RCIL password.";
    case "mfa_verification_failed":
    case "mfa_challenge_expired":
      return "Enter a fresh six-digit code from the RCIL entry in your authenticator.";
    case "mfa_totp_enroll_not_enabled":
      return "Authenticator enrollment is disabled in Supabase. Contact RCIL support.";
    case "mfa_factor_not_found":
      return "This setup has expired. Reload the workspace to start again.";
    case "mfa_factor_name_conflict":
    case "mfa_max_factors_exceeded":
      return "Authenticator setup is already pending. Reload your workspace and try again.";
    default:
      return "Could not reach or complete authenticator setup. Try again in a moment.";
  }
}
