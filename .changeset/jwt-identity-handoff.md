---
"@resolvena/messenger": minor
"@resolvena/react": minor
"@resolvena/vue": minor
"@resolvena/nuxt": minor
---

JWT (HS256) identity handoff: `userToken` on `load()` and the wrapper options, written on the loader tag as `data-user-token`, and `logout()` to end a verified session. `user.token` is also accepted. Legacy HMAC `user.id` + `user.hash` still works; a JWT takes precedence when both are given. Sign the token on your server — never put the signing key in the browser.
