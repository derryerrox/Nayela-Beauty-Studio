# Nayela Beauty Studio

Local preview on Windows with Node 24+ and Python 3. Run npm ci, npm run lint, npm run build, then npm start. Open http://127.0.0.1:4317/ and run node qa.mjs with Edge installed and an empty source directory available for screenshots. Run node test-edge.mjs for isolated mock tests. The public preview never calls a booking service. Real enquiries use phone and email links.

Original logo, menu, toolkit and reference remain under ignored source/. Only the supplied logo and menu plus the six credited Pexels photos and silent Mixkit gallery film with poster are public. Check public/credits.txt. Do not publish source/ or local secrets.

## Staging only

1. Verify ownership and project ref of a separate Nayela staging project. Review and apply supabase/migrations/202612250001_nayela.sql there only. RLS blocks public access. Keep JWT verification enabled on nayela-request. Deploy the function to the same verified project only. Use the platform service role and URL exclusively inside the function.
2. Configure NAYELA_TEST_PROJECT as that ref and NAYELA_TEST_TOKEN as a private random server secret. Resend is a proposed provider. Verify sending domain and sender first. Set RESEND_API_KEY and NAYELA_VERIFIED_FROM privately. Only enable ENABLE_NAYELA_TEST_MAIL=yes after authorization and verification. Never put these values in Pages or git.
3. From a trusted test client POST to the function with a valid staging authorization JWT and x-test-token. Use only {"reference":"213257ae-850e-45b9-8c84-ebcdc827038d","service":0,"preference":"sample-am"}. Reuse the UUID for retries. Check one pending row and one fictional alert at sales.nayelastudio@gmail.com. Accepted means provider acceptance only. Check inbox and provider logs. For failed or stuck sending states, check delivery before manually requeuing. Disable test mail afterward.
4. Production requires a separate reviewed intake schema, consent and retention policy, abuse protection, live validation and receptionist workflow. Keep pending review until explicitly changed. No availability or payment handling exists.

## Pages

Verify the correct owner and dedicated unused Nayela repo, licensing, git file list, secret scan and contact links first. The workflow sets NEXT_PUBLIC_BROCHURE=1 to omit the fictional appointment route and send visitors to Contact. Database and inbox checks are required before enabling any future booking flow. Enable GitHub Actions for Pages there for derryerrox/Nayela-Beauty-Studio. Push main from VS Code or run Nayela Pages manually. Only out/ ships. Verify the final project URL, assets and direct links on mobile and desktop. No automatic publishing on push.


