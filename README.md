# A "Lit" Password Generator

A password generator that generates two alliterative (adjective+noun) word pairs to create strong memorable passwords.
You can lock words you like, include words you want know you want to use, and optionally add capitalization and custom characters in memorable spots.

## Example Output
- `brownbearscaryscorion`
- `!BrownBear-ScaryScorpion00`

## Requirements
- Python
- Node.js + npm

## User Guide (Local Setup)
```bash
git clone https://github.com/Cole-Linke/alliteration-password-generator.git
cd alliteration-password-generator
start.bat
```

## How to Use
1. Click Generate to create a new set of words.
2. Click a word to lock it (it turns green).
3. Click Generate again to replace only the unlocked words.
4. Right-click a word to edit it manually.
5. Open Customize to:
	- Enable capitalization
	- Add a custom character before / middle / after
6. Your password is built from the locked words and appears in the password field.
7. Click the copy button to copy the password to your clipboard.
8. Click Clear to reset words, locks, and options.

## Notes
- The start.bat file will install dependencies (first run) and start both the backend API and the React dev server<br>
- The app opens at: http://localhost:5173/
