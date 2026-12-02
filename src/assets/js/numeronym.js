const rxSymbol = /[^a-zA-Z0-9]/;
const rxSymbolNotWorkaround = /[^a-zA-Z0-9:,\-]/;
const rxWord = /^[a-zA-Z0-9]+$/;
const rxWorkaround = /[:\-\,]/;
const workaround = [':', '-', ','];

/**
 * Encode the text from the input field into numeronyms.
 */
function encode() {
  const text = document.getElementById('to-encode').value;
  const options = {
    symbols: {
      contain: document.getElementById('option-symbols-contain').checked,
      strip: document.getElementById('option-symbols-strip').checked,
      surround: document.getElementById('option-symbols-surround').checked,
      workaround: document.getElementById('option-symbols-workaround').checked,
    },
    zeros: document.getElementById('option-zeros').checked,
  };

  // Encode each line.
  const encoded = text.split('\n').map(encodeLine.bind(undefined, options)).join('\n');

  document.getElementById('encoded').value = encoded;
}

/**
 * Encodes a single line into numeronyms, considering the specified options.
 */
function encodeLine(options, line) {
  // Encode each word.
  return line.split(' ').map(encodeWord.bind(undefined, options)).join(' ');
}

/**
 * Encodes a single word into a numeronym, considering the specified options.
 */
function encodeWord(options, word) {
  let prefix = '';
  let suffix = '';

  if (options.symbols.strip) {
    // The user wants to strip some symbols, so remove those symbols from the word.
    word = word.replace(/'/g, '');
  }

  if (word.length <= 1) {
    // The word is only a single character, so there is nothing to encode.
    return word;
  }

  while (options.symbols.surround && rxSymbol.test(word[0])) {
    // The user wants to ignore symbols at the beginning of the word, so move them to a prefix.
    prefix += word[0];
    word = word.slice(1);
  }
  while (options.symbols.surround && rxSymbol.test(word[word.length - 1])) {
    // The user wants to ignore symbols at the end of the word, so move them to a suffix.
    suffix = word[word.length - 1] + suffix;
    word = word.slice(0, -1);
  }

  if (word.length === 2) {
    // The word has only two characters, so the numeronym is the same as the original word, unless the user wants to use zeros.
    return options.zeros ? `${word[0]}0${word[1]}` : word;
  } else {
    if (options.symbols.workaround && rxWorkaround.test(word)) {
      // The user wants to encode words around some symbols, so split the word by those symbols and encode each part separately.
      workaround.forEach(symbol => {
        if (word.includes(symbol)) {
          const toEncode = word.split(symbol);
          word = toEncode.map(part => encodeWord(options, part)).join(symbol);
        }
      });
    }

    if (options.symbols.contain) {
      // The user wants to ignore words that contain symbols, so return the word as-is.
      // We've already encoded around any workaround symbols.
      if (rxSymbol.test(word)) {
        return `${prefix}${word}${suffix}`;
      }
    } else {
      if (options.symbols.workaround && rxWorkaround.test(word) && !rxSymbolNotWorkaround.test(word)) {
        // The user wants to encode words with symbols _and_ encode around workaround symbols
        // The word only contains workaround symbols, which have already been processed, so just return the word as-is.
        return `${prefix}${word}${suffix}`;
      }
    }

    // Encode the word into a numeronym.
    return `${prefix}${word[0]}${word.length - 2}${word[word.length - 1]}${suffix}`;
  }
}

/**
 * Resets the form to its default state.
 */
function resetForm() {
  document.getElementById('to-encode').value = '';
  document.getElementById('option-zeros').checked = true;
  document.getElementById('option-symbols-contain').checked = true;
  document.getElementById('option-symbols-strip').checked = true;
  document.getElementById('option-symbols-surround').checked = true;
  document.getElementById('option-symbols-workaround').checked = true;
  document.getElementById('encoded').value = '';
}
