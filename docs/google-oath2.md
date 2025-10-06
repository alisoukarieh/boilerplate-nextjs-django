## Google OAuth 2.0 Credentials Setup

This guide walks you through creating Google OAuth 2.0 credentials (Client ID & Client Secret) for integrating authentication (e.g., with a Next.js + Django stack). The process is free and only requires a Google account.

---
## 1. Overview
You will:
1. Create or select a Google Cloud project
2. Enable required APIs
3. Configure the OAuth consent screen
4. Create OAuth 2.0 credentials (Client ID & Secret)
5. Store and use them securely

---
## 2. Prerequisites
- A Google account
- Intended app origins (e.g., `http://localhost:3000`)
- Planned redirect URI(s) (e.g., `http://localhost:3000/api/auth/callback/google`)

---
## 3. Create or Select a Google Cloud Project
1. Go to: https://console.cloud.google.com/
2. Sign in (if needed).
3. Use the Project Selector (top bar) → New Project (or choose an existing one).
4. Name it clearly (e.g., `timeview-dev`) → Create.

---
## 4. Enable Required APIs
1. In the left menu: APIs & Services → Library.
2. Enable:
	- Google Identity Services (core for OAuth)
	- (Optional) Google People API (if you need profile details beyond basic scope)
3. Repeat for any other APIs your app will call.

---
## 5. Configure OAuth Consent Screen
1. APIs & Services → OAuth consent screen.
2. User Type:
	- External (most public web apps)
	- Internal (only if using a Google Workspace org and limiting access)
3. Fill in required fields:
	- App name
	- User support email
	- Developer contact email
	- (Optional) App logo & domain info
4. Scopes:
	- Add the minimal scopes you need (common: `openid`, `email`, `profile`).
5. Test users (if still in testing phase under External mode).
6. Save & Continue through remaining steps until done.

Note: Production use with sensitive/restricted scopes may trigger a verification process.

---
## 6. Create OAuth 2.0 Credentials
1. Go to: APIs & Services → Credentials.
2. Click: Create credentials → OAuth client ID.
3. Application type: Web application (for Next.js frontend).
4. Name it (e.g., `timeview-frontend-local`).
5. Authorized JavaScript origins:
	- `http://localhost:3000` (dev)
	- Add production origin(s) later (e.g., `https://app.example.com`).
6. Authorized redirect URIs:
	- `http://localhost:3000/api/auth/callback/google` (adjust to your auth route)
7. Click Create.

You’ll now see the Client ID and Client Secret.

---
## 7. Retrieve & Store Credentials Securely
You can always revisit: APIs & Services → Credentials → (Your OAuth Client)

Environment variable examples:

```bash
# Backend (.env / environment)
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here

# Frontend (Next.js) – only expose the ID if truly needed
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id_here
```

Security rules:
- Never commit secrets to version control.
- Only expose the Client ID publicly (never the secret) and only if required in client-side flows.

---
## 8. Rotating / Resetting the Secret (Optional)
1. Open the credential entry.
2. Click “Reset secret”.
3. Update all relevant environment variables.
4. Redeploy services if needed.

---
## 9. Best Practices
- Use separate credentials per environment: `dev`, `staging`, `prod`.
- Restrict origins & redirect URIs to exactly what you need.
- Keep scope usage minimal (principle of least privilege).
- Monitor for accidental exposure (e.g., via secret scanning tools).
- Plan ahead for Google verification if requesting sensitive scopes.

---
## 10. Troubleshooting
| Issue                   | Likely Cause                                 | Fix                                                 |
| ----------------------- | -------------------------------------------- | --------------------------------------------------- |
| redirect_uri_mismatch   | Redirect URI not exactly registered          | Copy the exact URI from error & add to allowed list |
| invalid_client          | Wrong Client ID/Secret or deleted credential | Re-check credentials / recreate OAuth client        |
| access_denied           | User canceled or denied consent              | Prompt user again / explain why scopes needed       |
| origin_mismatch         | JavaScript origin missing                    | Add site origin under Authorized JS origins         |
| 403 verification needed | Sensitive scopes unverified                  | Reduce scopes or complete verification              |

---
## 11. Quick Reference
- Console: https://console.cloud.google.com/
- Path: APIs & Services → Credentials
- Typical scopes: `openid email profile`
- Local redirect example: `http://localhost:3000/api/auth/callback/google`

---
## 12. Next Steps (Integration Hints)
- Frontend: Use Google Identity Services or a library (e.g., NextAuth.js) configured with the Client ID.
- Backend: Validate ID tokens (if using implicit/hybrid) or exchange auth code for tokens at Google’s token endpoint.
- Store user sessions server-side (e.g., Django session or JWT issuance after Google verification).

---
## 13. Verification & Production Launch Checklist
- [ ] All production origins & redirect URIs added
- [ ] Only required scopes in use
- [ ] Secrets stored in secure vault / env provider
- [ ] Test users removed (if moving to public External mode)
- [ ] Monitoring/logging configured for auth errors

---
Need a follow-up example (Next.js integration or Django token validation)? Just ask and we can append one.