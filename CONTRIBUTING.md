# Contributing

Everyone is welcome, and you do not need to code. Be kind, and remember that many people here rely on tools like this every day.

* **Testers:** open an issue with your score for each direction, device, browser, light and glasses or no glasses. No photos or health details.
* **Translators:** see [TRANSLATING.md](TRANSLATING.md).
* **Developers:** keep it a plain web page with no build step, no tracking, and no outside servers except an AI the person chooses to connect. Everything basic must work without an AI. Every control must work by eye. Run all twelve tests before a pull request:

      python3 tests/check_languages.py
      python3 tests/simulated_eyes.py
      python3 tests/hard_setup.py
      python3 tests/full_app.py
      python3 tests/speak_button.py
      python3 tests/looking_around.py
      python3 tests/home_screen.py
      python3 tests/screen_sizes.py
      python3 tests/keys_and_taps.py
      node tests/sentences.js
      python3 tests/portuguese.py
      node tests/sentences-pt.js

**How changes go live:** open a pull request. Nothing is published until Cris approves it. The app can hold a person's own AI key on their device, so changes to `ai.js`, new scripts, and anything that sends data somewhere new are checked with extra care. Never put a key or password in the code, an issue or a comment.

The simulated test proves the page works. It does not prove it reads real eyes, so say who and what you tested with.

By contributing you agree that your work is shared under the project's licence, AGPL 3.0.
