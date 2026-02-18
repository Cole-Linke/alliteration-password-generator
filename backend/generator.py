import random
import string
from pathlib import Path

#---------------------------------------------------------------
# File Loading 
#---------------------------------------------------------------

def load_word_list(file_path: Path) -> list[str]:
    return [line.strip() for line in file_path.read_text(encoding="utf-8").splitlines() if line.strip()]

#---------------------------------------------------------------
# Letter Selection
#---------------------------------------------------------------

def select_random_letter() -> str:
    return random.choice(string.ascii_lowercase)

#---------------------------------------------------------------
# Word Filtering 
#---------------------------------------------------------------

def filter_words_by_letter(words: list[str], letter: str) -> list[str]:
    letter = letter.lower()
    return [word for word in words if word.lower().startswith(letter)]

#---------------------------------------------------------------
# Word Pools 
#---------------------------------------------------------------

def get_word_pools(descriptors: list[str], nouns: list[str], pairs: int) -> tuple[str, list[str], list[str]]:
    while True:
        letter = select_random_letter()

        filtered_desc = filter_words_by_letter(descriptors, letter)
        filtered_nouns = filter_words_by_letter(nouns, letter)

        if len(filtered_desc) >= pairs and len(filtered_nouns) >= pairs:
            return letter, filtered_desc, filtered_nouns
        
#---------------------------------------------------------------
# Selecting Pairs
#---------------------------------------------------------------

def select_word_pairs(filtered_desc: list[str], filtered_nouns: list[str], pairs: int) -> list[str]:
    chosen_desc = random.sample(filtered_desc, pairs)
    chosen_nouns = random.sample(filtered_nouns, pairs)

    words: list[str] = []
    for i in range(pairs):
        words.append(chosen_desc[i])
        words.append(chosen_nouns[i])

    return words

#---------------------------------------------------------------
# Main Generation Function
#---------------------------------------------------------------

def generate_alliterative_pairs(slots: list[str | None], descriptors: list[str], nouns: list[str]) -> list[str]:
    result = slots[:]

    pairs = [(0,1),(2,3)]

    for desc_idx, noun_idx in pairs:
        locked_desc = result[desc_idx]
        locked_noun = result[noun_idx]

        if locked_desc is not None and locked_noun is not None:
            continue

        if locked_desc is not None:
            letter = locked_desc[0].lower()
        elif locked_noun is not None:
            letter = locked_noun[0].lower()
        else:
            letter, _, _ = get_word_pools(descriptors, nouns, 1)

        desc_pool = filter_words_by_letter(descriptors, letter)
        noun_pool = filter_words_by_letter(nouns, letter)

        if locked_desc is None:
            result[desc_idx] = random.choice(desc_pool)
        if locked_noun is None:
            result[noun_idx] = random.choice(noun_pool)

    return result
    