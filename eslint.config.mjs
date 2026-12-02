import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,
  { ignores: [".next/**", "next-env.d.ts", "out/**", "build/**"] },
  {
    files: [
      "src/components/admin/AdminQuoteWizard.tsx",
      "src/components/admin/AdminAmendFlow.tsx",
    ],
    rules: {
      // These effects intentionally hydrate local form drafts and manage object URLs.
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default eslintConfig;
