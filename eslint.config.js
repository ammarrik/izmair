//  @ts-check

import { tanstackConfig } from "@tanstack/eslint-config"
import simpleImportSort from "eslint-plugin-simple-import-sort"

export default [
    ...tanstackConfig,
    {
        rules: {
            "no-shadow": "off",
            "import/no-cycle": "off",
            "import/order": "off",
            "sort-imports": "off",
            "@typescript-eslint/array-type": "off",
            "@typescript-eslint/require-await": "off",
            "pnpm/json-enforce-catalog": "off",
        },
    },
    {
        ignores: ["eslint.config.js", "prettier.config.js"],
    },
    {
        settings: {
            react: {
                version: "19.2",
            },
            "import/resolver": {
                typescript: {
                    project: "./tsconfig.json",
                },
            },
        },
        plugins: {
            "simple-import-sort": simpleImportSort,
        },
        rules: {
            "react/no-unescaped-entities": "off",
            "sort-imports": "off",
            "import/order": "off",
            "simple-import-sort/imports": [
                "error",
                {
                    groups: [
                        ["^\\u0000"],
                        ["^.+\\u0000$"],
                        ["^node:", "^cloudflare:", "^react", "^@tanstack/"],
                        ["^@?\\w"],
                        ["^@/lib", "^"],
                        ["^\\.\\.(?!/?$)", "^\\.\\./?$"],
                        ["^\\./(?=.*/)(?!/?$)", "^\\.(?!/?$)", "^\\./?$"],
                    ],
                },
            ],
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    args: "all",
                    argsIgnorePattern: "^_",
                    caughtErrors: "all",
                    caughtErrorsIgnorePattern: "^_",
                    destructuredArrayIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    ignoreRestSiblings: true,
                },
            ],
        },
    },
]
