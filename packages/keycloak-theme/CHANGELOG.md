# @negaresh/keycloak-theme

## 1.1.0

### Minor Changes

- Aligned Keycloak 26+ login theme (`theme.css`, `layers.css`, `AuthShell`, and `vite.config.ts`) with self-hosted **Abar Pro 2.2** typography and FontIran private licensing rules.
- Standardized Persian brand naming to «نگرش» / «نگرش برتر سپاهان» in `messages/fa.ts` and documentation.

## 1.0.0

### Major Changes

- Initial v1.0.0 frozen public release of the unified Keycloak 26+ login theme built with Keycloakify (`11.16.4`) on top of `@negaresh/theme-company` and `@negaresh/react`.
- Includes `AuthShell`, `PhoneSignIn` (6-digit SMS OTP, 60-s resend, 2-min expiry, rate-limit, CAPTCHA slot), `PasswordSignIn`, `ForgotPassword`, `Register`, `VerifyMobile`, `TwoFactorSetup` (QR + LTR base32 manual key + TOTP), `ErrorScreen`, `InfoScreen`, and `KcPage`.
- Packages `dist_keycloak/negaresh-keycloak-theme.jar` via `build:jar` for Keycloak 26+ deployment.
