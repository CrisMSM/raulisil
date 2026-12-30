# Raulisil

**[Em português](#em-português)** · **[In English](#in-english)**

## Em português

A Raulisil é grátis e de código aberto. Ajuda quem tem dificuldade em falar ou em escrever frases compridas. Funciona no telemóvel, no tablet e no computador, sem instalar nada e sem criar conta.

| Página | O que faz |
|---|---|
| [Raulisil](https://crismsm.github.io/raulisil/?lang=pt) | A aplicação completa. Poucas palavras passam a uma frase dita em voz alta. “qr aga pf” dá “Quero água, por favor.” |
| [Raulisil Eyes](https://crismsm.github.io/raulisil/eyes.html?lang=pt) | Falar só com os olhos, com a câmara normal. |
| [Como usar](https://crismsm.github.io/raulisil/guide.html?lang=pt) | O guia das duas aplicações. |

**Precisamos de quem fale português.** Esta é uma primeira versão, em português de Portugal, e ainda não foi revista por outras pessoas. Quem quiser corrigir só precisa de mudar o texto nestes ficheiros:

| Ficheiro | O que tem |
|---|---|
| [`languages/full-pt.js`](languages/full-pt.js) | Os botões e as mensagens da aplicação completa |
| [`languages/sentences-pt.js`](languages/sentences-pt.js) | Como poucas palavras passam a frases (é preciso saber um pouco de programação) |
| [`languages/pt.json`](languages/pt.json) | As palavras e as frases da Raulisil Eyes |

Quem não souber usar o GitHub pode [escrever aqui o que soa mal](https://github.com/CrisMSM/raulisil/issues), em português. Uma versão em português do Brasil também é muito bem-vinda.

**Queres falar comigo em privado?** Usa o [formulário da Raulisil](https://crismorgado.com/raulisil?lang=pt#contact).

> **Isto não é um dispositivo médico.** Não foi testado com doentes. Nunca dependas dele numa emergência nem como única forma de pedir ajuda.

## In English

A free, open source way to say things with very few words, for people who find speaking or typing hard. Type, tap, use one switch, or use only your eyes with the ordinary camera on a phone or laptop. No account and no special hardware.

| Page | What it does |
|---|---|
| [Raulisil](https://crismsm.github.io/raulisil/), `index.html` | The full app. A few words become a sentence to speak. Every way of using it, including eyes. English and Portuguese. |
| [Raulisil Eyes](https://crismsm.github.io/raulisil/eyes.html), `eyes.html` | Eyes only, with a fixed set of words. English and Portuguese. |

This project is called Raulisil and holds both apps. Both work with no AI. On its own, Raulisil makes sentences from everyday English or Portuguese words, can read many common words with the vowels left out (a few thousand in English, a few hundred in Portuguese), and speaks anything else as typed. It can also connect to an AI of your choice for fuller sentences, next words, other languages and answers. Press **Add your own AI key** in the app, choose ChatGPT, Claude, Gemini, Mistral, Groq, OpenRouter or your own computer, and paste a key.

**[Try Raulisil](https://crismsm.github.io/raulisil/)**, the full app, or **[try Raulisil Eyes](https://crismsm.github.io/raulisil/eyes.html)**, eyes only.

New here? Read **[how to use both apps](https://crismsm.github.io/raulisil/guide.html)**.

Want to write privately? Use the **[Raulisil message form](https://crismorgado.com/raulisil?lang=en#contact)**.

## What it is for

Raulisil exists for **accessibility first**: people who find speaking, typing or using their hands difficult. When a choice has to be made, their needs come first.

Anyone may also use it to **work faster with fewer words**, at home or in their job. That is welcome, as long as it never makes the tool worse for the people it was made for.

### Who it may help

None of this has been tested with these groups yet. It is where we hope to be useful, and where we need advice.

| Person | Where to start | What may get in the way |
|---|---|---|
| After a stroke | Tap words, one switch or eyes | Aphasia can make words themselves hard, and pictures are not included yet. Some people lose part of their vision. |
| Cerebral palsy | One switch, or eyes if movements are steady | Head movement and involuntary eye movement can confuse the camera |
| Temporary loss of speech or hand use, such as after surgery or an injury | Whichever way is easiest that day | Tiredness, medicines, lying flat |
| Older people | Tap words, with large buttons | Glasses, drooping eyelids, small phone screens |
| Blind people | Full app: one switch with choices read aloud | Eye control is not suitable, because you need to see the choices |
| Deaf people | Raulisil: type or tap a few words, and it speaks the sentence to people who do not sign. Raulisil Eyes if using their hands is hard. | It cannot tell them what the other person says back. Choices made by eye also flash the screen. It does not translate sign language. |

It is a gift, not a product. **Please do not sell it.** The licence does not ban business use, because open source licences cannot. It does require anyone who shares or hosts a changed version to publish their code under the same terms, so improvements stay free for everyone.

**Status: beta, and now yours.** I was just the spark. I hope the community takes Raulisil over and makes it as good as it can be. You do not need my permission to improve it, translate it or start your own version. See [CONTRIBUTING.md](CONTRIBUTING.md).

**Why changes are checked.** People may rely on this app to speak, and it can hold their AI key, so every change to this version is reviewed first. You're free to run your own version without asking.

**Looking for new maintainers.** If you would like to look after Raulisil, open an [issue](https://github.com/CrisMSM/raulisil/issues) titled "I would like to help run this" and say a little about yourself.

So far three people have tried earlier versions. It missed or mixed up looks for two of them, and the dots, blinks and head turns were added because of that. We do not yet know how well this version works for them. The Portuguese has not been checked by a native speaker. We need testers, translators and people who use communication aids every day.

> **This is not a medical device.** It has not been clinically tested or approved for use in hospitals or care homes. Never rely on it in an emergency or as the only way to call for help. Read [SAFETY.md](SAFETY.md) before trying it with anyone else.

## Why it exists

Raulisil joins the names of two cousins who were very dear to me. They were deaf. We talked with gestures they taught us, based on Portuguese Sign Language (Língua Gestual Portuguesa). People who did not know those gestures could not understand them. I grew up aware of what that costs a person, and later worked on web accessibility. This is my way of giving something back. If it helps one person, it was worth making.

Cris Morgado

Neither app translates or replaces sign language. Eye control never relies on sound alone: every choice also flashes the screen, and vibrates on phones that allow it.

## How it works

| Do this | What happens |
|---|---|
| Look at the dot on the left, top or right card until it fills | Chooses that word or sentence. Turning your head a little counts too |
| Close your eyes until it speaks or flashes | More words, then the menu, then settings |
| Close your eyes for 3 seconds | Goes straight to the menu. Settings and Pause are there too |
| “Is that right?” | Asked after every choice made by eye. Blink slowly once for yes, or twice for no. Waiting about 6 seconds also means yes, and keeping your eyes closed means no |
| Look at your next word | Counts after at least 3 seconds to read, longer for sentences. No need to look at the middle first |

One tap is needed to start and to allow the camera. After that everything can be done by eye, including the accuracy test.

## Privacy

Video is read on the device. It is never recorded or sent anywhere. The pages contact no other server than the one hosting them, unless you connect an AI. Then your words and saved notes go to that AI, never the video. If you press Speak in the full app, your browser may send the sound to the company that makes it, such as Apple or Google, to turn it into words.

## Run it

It is a plain web page with no build step. From this folder:

    python3 -m http.server

Then open http://localhost:8000. To use it on a phone it must be hosted on an https address, because browsers only allow the camera there. Any static host works.

## What it runs on

Any phone, tablet or laptop with a camera and an up to date browser. It should work on Android, iPhone and iPad (iOS 16.4 or later), Windows, Mac and Linux. Layouts are checked at seven screen sizes in Chromium only. Real devices still need testers, above all iPads, Android phones and Firefox. Smart TVs, very old devices and browsers inside other apps may not allow the camera.

## Correct or add a language

You can correct the wording without coding. Change the text in these files, or open an [issue](https://github.com/CrisMSM/raulisil/issues) and say what sounds wrong.

| File | What it holds |
|---|---|
| `languages/en.json` and `languages/pt.json` | Raulisil Eyes: buttons, messages, words and sentences, in English and Portuguese |
| `languages/full-pt.js` | The full app's buttons and messages in Portuguese |
| `languages/sentences-pt.js` | How a few Portuguese words become sentences in the full app. This one needs some coding |

To add a new language, see [TRANSLATING.md](TRANSLATING.md). The Portuguese is European Portuguese and still needs checking by native speakers.

## Help improve it

See [CONTRIBUTING.md](CONTRIBUTING.md). The most useful things right now:

1. Your accuracy result, with your device, light, and whether you wear glasses.
2. Better left and right detection.
3. Advice from speech and language therapists, occupational therapists and people who use eye control.

## Support

Everything here is free and always will be, whether or not anyone donates. Donations are optional and unlock nothing. The app itself never asks the people using it for money.

## Licence

GNU Affero General Public License v3.0 only, see [LICENSE](LICENSE). In plain words: anyone may use, change and share this, but anyone who passes on a changed version, or runs one as an online service, must share their source code under the same licence. Improvements stay free for everyone.

You are welcome to use the name Raulisil for your own version, or choose another. If you change it, please say that it is a changed version, so people know which one they are using.

Eye tracking uses Google MediaPipe under Apache 2.0, see [NOTICE](NOTICE).
