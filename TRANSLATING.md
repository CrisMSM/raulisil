# Correct or add a language

## Correct the Portuguese

* `languages/full-pt.js`: the full app's buttons and messages. Change only the right hand side.
* `languages/sentences-pt.js`: how short words become sentences. This one needs some coding.
* `languages/pt.json`: Raulisil Eyes. Change only the text on the right of each colon.

If you do not use GitHub files, [open an issue](https://github.com/CrisMSM/raulisil/issues) in Portuguese or English and say what sounds wrong.

## Add a new language

This covers `eyes.html`, which is ready for any language. The full app, `index.html`, is in English and European Portuguese. To correct its Portuguese, change the right hand side in `languages/full-pt.js`, and the sentences in `languages/sentences-pt.js`. Another language there needs both files, because each language has its own sentence rules. That is a very welcome contribution, but it takes some coding.

1. Copy `languages/en.json` and name it with your language's two letter code, such as `fr.json`.
2. Translate the text on the **right** of each colon under `text`. Leave the names on the left, and anything in curly brackets such as `{n}`, as they are.
3. Set `speech` to the voice code, such as `fr-FR`, and `direction` to `rtl` for languages written right to left.
4. Under `words`, choose words people really need in your language. You do not have to match the English list. Each word has exactly three sentences. `{p}` is replaced by the phrase the person picked, so write the phrase with the right article and grammar.
5. Add your language's code and name to `languages/index.json`.
6. Ask a second native speaker to read it, then open a pull request saying who checked it.

If JSON is unfamiliar, open an issue and paste your translations there. Someone will add them.
