/**
 * Privacy Policy · Terms of Use · FAQ — shown natively in the app (no web view).
 * Keep in sync with the web copies (holy365-front src/lib/legal-content.ts) used for App Store Connect URLs.
 */
export const LEGAL_UPDATED = "2026-11-28";
const OPERATOR = "artinfo";

export interface LegalDoc {
  title: string;
  updated: string;
  intro: string;
  sections: { title: string; body: string[] }[];
}

export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  updated: `Last updated ${LEGAL_UPDATED}`,
  intro: `This policy explains what HOLY365 (the iOS app and holy365 website, operated by ${OPERATOR}) collects, why, and how you can delete it. We do not sell your data, show ads, or track you across other apps or websites.`,
  sections: [
    {
      title: "1. What we collect",
      body: [
        "Account: when you sign in with Apple or Google we receive a user ID from that service and, if you allow it, your name, email address and profile photo. With Sign in with Apple you can hide your email.",
        "Your copying records: which verses you copied, how many times, the date and the time spent. These power your progress, streaks and the leaderboard.",
        "Display name: the name shown in the app and on the leaderboard. You can change it in Settings.",
        "Inquiries: the message, category, app version and (optional) email you send through Contact us.",
        "Technical logs: our servers keep standard request logs (IP address, time, error details) for security and troubleshooting.",
      ],
    },
    {
      title: "2. How we use it",
      body: [
        "To sign you in and keep your progress across devices.",
        "To show your statistics, streaks and your rank. The leaderboard shows your display name and verse count to other users.",
        "To answer your inquiries and fix problems.",
        "We do not use your data for advertising or profiling.",
      ],
    },
    {
      title: "3. Who processes it",
      body: [
        "Apple and Google, only to verify your sign-in.",
        "Our infrastructure providers, which store data on our behalf: Amazon Web Services (servers, file storage), Supabase (database) and Vercel (website hosting).",
        "We share data with others only when the law requires it.",
      ],
    },
    {
      title: "4. How long we keep it",
      body: [
        "Account and copying records are kept until you delete your account.",
        "When you delete your account, your profile and copying records are deleted immediately. Server logs are removed within 90 days. Inquiries are kept for up to 3 years to handle disputes, then deleted.",
      ],
    },
    {
      title: "5. Your choices",
      body: [
        "Delete your account any time in the app: Settings → Delete account. If you signed in with Apple, we also revoke the app’s access to your Apple ID.",
        "Change your display name in Settings.",
        "Ask us to access, correct or delete your data through Contact us.",
      ],
    },
    {
      title: "6. Children",
      body: [
        "HOLY365 is not directed to children under 13 and we do not knowingly collect their data. If you believe a child has given us data, contact us and we will delete it.",
      ],
    },
    {
      title: "7. Security",
      body: [
        "Data is sent over HTTPS. Sign-in tokens are stored in the iOS Keychain. Access to our systems is limited to people who need it to run the service.",
      ],
    },
    {
      title: "8. Changes",
      body: [
        "If this policy changes, we will update the date above and, for important changes, tell you in the app.",
      ],
    },
    {
      title: "9. Contact",
      body: [
        `Operator: ${OPERATOR}. Contact us in the app (Settings → Help → Contact us).`,
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: "Terms of Use",
  updated: `Last updated ${LEGAL_UPDATED}`,
  intro: `These terms apply to the HOLY365 iOS app and website, operated by ${OPERATOR}. By creating an account or using HOLY365 you agree to them.`,
  sections: [
    {
      title: "1. The service",
      body: [
        "HOLY365 lets you copy the Bible verse by verse, track your progress and compare verse counts on a leaderboard. The King James Version text is in the public domain.",
      ],
    },
    {
      title: "2. Your account",
      body: [
        "You sign in with Apple or Google. Keep your device secure; activity under your account is your responsibility. You must be at least 13 years old to use HOLY365.",
      ],
    },
    {
      title: "3. Acceptable use",
      body: [
        "Your display name is visible to other users. Do not use names that are offensive, hateful, sexual, impersonate someone, or infringe others’ rights.",
        "Do not try to manipulate the leaderboard with scripts or automation, attack the service, or access other people’s data.",
        "You can report a name on the leaderboard, and block a user so you no longer see them. We review reports within 24 hours and may rename or remove content, or suspend accounts that break these rules.",
      ],
    },
    {
      title: "4. Paid features",
      body: [
        "If HOLY365 offers subscriptions, they are sold through the App Store. Payment is charged to your Apple ID at confirmation of purchase. Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period, and can be managed or cancelled in your Apple ID account settings. Any unused part of a free trial is forfeited when you buy a subscription.",
      ],
    },
    {
      title: "5. Ending your use",
      body: [
        "You can delete your account at any time in Settings. We may suspend or end access for serious or repeated violations of these terms.",
      ],
    },
    {
      title: "6. Disclaimer",
      body: [
        "HOLY365 is provided “as is”. We work to keep it available and your records safe, but we cannot guarantee uninterrupted service. To the extent the law allows, we are not liable for indirect damages.",
      ],
    },
    {
      title: "7. Changes and law",
      body: [
        "We may update these terms and will change the date above. These terms are governed by the laws of the Republic of Korea.",
      ],
    },
    {
      title: "8. Contact",
      body: [
        "Questions? Use Contact us in the app (Settings → Help → Contact us).",
      ],
    },
  ],
};

export const FAQ: [string, string][] = [
  [
    "How does copying work?",
    "Open a chapter and type the verse shown. Letters turn blue when they match. When the whole verse matches it is saved and the next verse opens.",
  ],
  [
    "How do I delete my account?",
    "Go to Settings → Delete account. Your profile and copying records are deleted right away.",
  ],
  [
    "I can’t sign in.",
    "Check your connection and try again. If you used Apple before, choose Apple again; Google and Apple create separate accounts.",
  ],
];
