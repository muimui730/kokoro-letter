declare module 'kuromoji/build/kuromoji.js' {
  export interface KuromojiToken {
    surface_form: string;
    pos: string;
    pos_detail_1: string;
    word_position: number;
  }

  export interface KuromojiTokenizer {
    tokenize(text: string): KuromojiToken[];
  }

  export function builder(options: { dicPath: string }): {
    build(callback: (err: Error | null, tokenizer: KuromojiTokenizer) => void): void;
  };
}
