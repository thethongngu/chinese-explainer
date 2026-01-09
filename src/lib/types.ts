export interface ParsedWord {
	word: string;
	pinyin: string;
	type: 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'particle' | 'preposition' | 'conjunction' | 'quantifier' | 'phrase';
	meaning: string;
}

export interface CharacterDetail {
	character: string;
	pinyin: string;
	meaning: string;
	radicals: {
		radical: string;
		name: string;
		meaning: string;
		contribution: string;
	}[];
	contribution: string;
}

export interface SavedCard {
	word: ParsedWord;
	characterDetails: Record<string, CharacterDetail>;
	savedAt: number;
}

export interface LyricLine {
	startTime: number; // in seconds
	endTime: number; // in seconds
	text: string; // the Chinese lyric line
}
