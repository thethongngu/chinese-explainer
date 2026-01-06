import type { ParsedWord, CharacterDetail } from './types';

export const sampleSentence = "我今天去超市买了一些水果";

export const sampleResult: ParsedWord[] = [
	{ word: "我", pinyin: "wǒ", type: "pronoun", meaning: "I, me" },
	{ word: "今天", pinyin: "jīntiān", type: "noun", meaning: "today" },
	{ word: "去", pinyin: "qù", type: "verb", meaning: "to go" },
	{ word: "超市", pinyin: "chāoshì", type: "noun", meaning: "supermarket" },
	{ word: "买", pinyin: "mǎi", type: "verb", meaning: "to buy" },
	{ word: "了", pinyin: "le", type: "particle", meaning: "completed action marker" },
	{ word: "一些", pinyin: "yīxiē", type: "quantifier", meaning: "some, a few" },
	{ word: "水果", pinyin: "shuǐguǒ", type: "noun", meaning: "fruit" }
];

export const characterDetails: Record<string, CharacterDetail> = {
	"我": {
		character: "我",
		pinyin: "wǒ",
		meaning: "I, me, self",
		radicals: [
			{ radical: "戈", name: "gē", meaning: "halberd, weapon", contribution: "Provides the phonetic element and original meaning related to weapons; the character evolved to mean 'self' as the one who holds the weapon" }
		],
		contribution: "As a single-character word, 我 directly means 'I' or 'me', the first-person pronoun"
	},
	"今": {
		character: "今",
		pinyin: "jīn",
		meaning: "now, present, current",
		radicals: [
			{ radical: "人", name: "rén", meaning: "person", contribution: "The top part resembles a person, suggesting the present moment as it relates to people" },
			{ radical: "一", name: "yī", meaning: "one", contribution: "Represents a single point in time - the present" }
		],
		contribution: "Provides the meaning of 'present/current' in 今天, indicating the current day"
	},
	"天": {
		character: "天",
		pinyin: "tiān",
		meaning: "sky, day, heaven",
		radicals: [
			{ radical: "一", name: "yī", meaning: "one", contribution: "Represents the sky above" },
			{ radical: "大", name: "dà", meaning: "big, large", contribution: "A person with arms stretched wide, with a line above representing the sky/heaven above humans" }
		],
		contribution: "Provides the meaning of 'day' in 今天, combining with 今 to mean 'this day' = today"
	},
	"去": {
		character: "去",
		pinyin: "qù",
		meaning: "to go, to leave",
		radicals: [
			{ radical: "土", name: "tǔ", meaning: "earth, ground", contribution: "Represents the ground one walks on when going somewhere" },
			{ radical: "厶", name: "sī", meaning: "private, secret", contribution: "Originally depicted a person leaving, going away from a place" }
		],
		contribution: "As a single-character word, 去 means 'to go' - the main verb indicating movement toward the supermarket"
	},
	"超": {
		character: "超",
		pinyin: "chāo",
		meaning: "to exceed, super-, to surpass",
		radicals: [
			{ radical: "走", name: "zǒu", meaning: "to walk, to run", contribution: "Semantic component indicating movement or going beyond" },
			{ radical: "召", name: "zhào", meaning: "to summon", contribution: "Phonetic component providing the 'chao' sound" }
		],
		contribution: "Provides 'super-' meaning in 超市, indicating a large-scale market that surpasses regular stores"
	},
	"市": {
		character: "市",
		pinyin: "shì",
		meaning: "market, city",
		radicals: [
			{ radical: "亠", name: "tóu", meaning: "lid, head", contribution: "Top cover representing a marketplace shelter or stall roof" },
			{ radical: "巾", name: "jīn", meaning: "cloth, towel", contribution: "Originally depicted goods (cloth) displayed for sale at a market" }
		],
		contribution: "Provides 'market' meaning in 超市, combining with 超 to mean 'supermarket'"
	},
	"买": {
		character: "买",
		pinyin: "mǎi",
		meaning: "to buy, to purchase",
		radicals: [
			{ radical: "乛", name: "yǐ", meaning: "hook", contribution: "Simplified from 貝 (shell/money), indicating exchange of money" },
			{ radical: "头", name: "tóu", meaning: "head", contribution: "Simplified form; originally showed cowrie shells (ancient currency) being exchanged" }
		],
		contribution: "As a single-character word, 买 is the main action verb meaning 'to buy'"
	},
	"了": {
		character: "了",
		pinyin: "le",
		meaning: "completed action particle; to finish",
		radicals: [
			{ radical: "了", name: "liǎo", meaning: "to complete", contribution: "Pictograph of a child with arms wrapped, indicating completion or ending" }
		],
		contribution: "Grammar particle indicating the action 买 (buying) has been completed - past tense marker"
	},
	"一": {
		character: "一",
		pinyin: "yī",
		meaning: "one, a, single",
		radicals: [
			{ radical: "一", name: "yī", meaning: "one", contribution: "A single horizontal stroke representing the number one - the most basic numeral" }
		],
		contribution: "Provides the 'one' or 'a' meaning in 一些, forming the quantifier 'some'"
	},
	"些": {
		character: "些",
		pinyin: "xiē",
		meaning: "some, a few, several",
		radicals: [
			{ radical: "止", name: "zhǐ", meaning: "to stop, foot", contribution: "Suggests a stopping point or limited quantity" },
			{ radical: "二", name: "èr", meaning: "two", contribution: "Indicates more than one but a small, indefinite number" }
		],
		contribution: "Combines with 一 to form 一些 meaning 'some' or 'a few', indicating an unspecified small quantity of fruit"
	},
	"水": {
		character: "水",
		pinyin: "shuǐ",
		meaning: "water",
		radicals: [
			{ radical: "水", name: "shuǐ", meaning: "water", contribution: "Pictograph of flowing water - depicts streams flowing with a central current" }
		],
		contribution: "Provides the 'water/liquid' association in 水果, historically referring to the juicy nature of fruits"
	},
	"果": {
		character: "果",
		pinyin: "guǒ",
		meaning: "fruit, result",
		radicals: [
			{ radical: "木", name: "mù", meaning: "tree, wood", contribution: "The bottom part represents a tree" },
			{ radical: "田", name: "tián", meaning: "field", contribution: "The top part represents fruit hanging on a tree (originally depicted round fruits)" }
		],
		contribution: "Provides the core meaning 'fruit' in 水果, with 水 specifying the juicy/fresh nature"
	}
};

export const languageOptions = [
	'English',
	'Vietnamese',
	'Spanish',
	'French',
	'German',
	'Japanese',
	'Korean',
	'Portuguese',
	'Russian',
	'Italian',
	'Thai',
	'Indonesian',
	'Hindi',
	'Arabic'
];
