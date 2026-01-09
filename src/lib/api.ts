import type { ParsedWord, CharacterDetail, LyricLine } from './types';

function getGeminiPrompt(language: string) {
	return `You are a Chinese language expert. Parse the following Chinese sentence into its component words and phrases.

IMPORTANT: All meanings, explanations, and contributions must be written in ${language}.

For each word/phrase, provide:
1. The Chinese characters
2. Pinyin with tone marks
3. Part of speech (noun, verb, adjective, adverb, pronoun, particle, preposition, conjunction, quantifier, or phrase)
4. Meaning in ${language}

Additionally, for EACH unique character in the sentence, provide detailed information:
1. The character itself
2. Pinyin with tone marks
3. Meaning of the individual character in ${language}
4. Radical composition: list each radical with its name (pinyin), meaning in ${language}, and how it contributes to the character
5. How the character contributes to the word it appears in (explain in ${language})

Rules:
- Split the sentence into meaningful units that reflect proper Chinese grammar
- Keep compound words together (e.g., 超市, 今天)
- Identify grammatical particles (了, 的, 地, 得, etc.)
- For phrases, explain their grammatical function
- Provide character details for every unique character
- All explanations must be in ${language}

Respond in JSON format:
{
  "words": [
    {
      "word": "Chinese characters",
      "pinyin": "pinyin with tones",
      "type": "part of speech",
      "meaning": "meaning in ${language}"
    }
  ],
  "characters": {
    "字": {
      "character": "字",
      "pinyin": "pinyin with tones",
      "meaning": "character meaning in ${language}",
      "radicals": [
        {
          "radical": "radical character",
          "name": "radical pinyin",
          "meaning": "radical meaning in ${language}",
          "contribution": "how this radical contributes to the character (in ${language})"
        }
      ],
      "contribution": "how this character contributes to the word (in ${language})"
    }
  }
}

Chinese sentence to parse:
`;
}

export interface ParseResult {
	words: ParsedWord[];
	characters: Record<string, CharacterDetail>;
}

export async function parseSentence(
	sentence: string,
	apiKey: string,
	nativeLanguage: string,
	model: string = 'gemini-2.5-flash'
): Promise<ParseResult> {
	const response = await fetch(
		`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
		{
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				contents: [
					{
						parts: [
							{
								text: getGeminiPrompt(nativeLanguage) + sentence
							}
						]
					}
				],
				generationConfig: {
					responseMimeType: 'application/json'
				}
			})
		}
	);

	if (!response.ok) {
		const errorData = await response.json();
		throw new Error(errorData.error?.message || 'API request failed');
	}

	const data = await response.json();
	const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

	if (!textContent) {
		throw new Error('No response from API');
	}

	const parsed = JSON.parse(textContent);

	// Normalize radicals to always be an array
	const normalizedCharacters: Record<string, CharacterDetail> = {};
	if (parsed.characters) {
		for (const [char, detail] of Object.entries(parsed.characters)) {
			const charDetail = detail as CharacterDetail;
			let radicals: CharacterDetail['radicals'] = [];

			if (Array.isArray(charDetail.radicals)) {
				radicals = charDetail.radicals;
			} else if (charDetail.radicals && typeof charDetail.radicals === 'object') {
				radicals = Object.values(charDetail.radicals);
			} else if (charDetail.radicals) {
				radicals = [charDetail.radicals];
			}

			normalizedCharacters[char] = {
				...charDetail,
				radicals
			};
		}
	}

	return {
		words: parsed.words,
		characters: normalizedCharacters
	};
}

function getLyricsPrompt() {
	return `You are an expert at transcribing Chinese song lyrics from videos.

Watch this video carefully and extract ALL the Chinese lyrics/text that is sung or spoken.

For each line of lyrics, provide:
1. The exact start time (in seconds) when that line begins
2. The exact end time (in seconds) when that line ends
3. The complete Chinese text of that line

Rules:
- Extract the complete Chinese lyrics as they are sung/spoken
- Keep each natural sentence or phrase together as one line
- Be precise with timestamps (to the nearest 0.1 second if possible)
- Include ALL lyrics from the beginning to the end of the video
- If there are repeated sections, include them with their correct timestamps

Respond in JSON format:
{
  "lyrics": [
    {
      "startTime": 0.0,
      "endTime": 3.5,
      "text": "Chinese lyrics line here"
    }
  ]
}

Important: Only output valid JSON, no additional text.`;
}

export interface LyricsResult {
	lyrics: LyricLine[];
}

export async function extractLyrics(
	videoUrl: string,
	apiKey: string,
	model: string = 'gemini-2.5-flash'
): Promise<LyricsResult> {
	const response = await fetch(
		`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
		{
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				contents: [
					{
						parts: [
							{
								fileData: {
									mimeType: 'video/mp4',
									fileUri: videoUrl
								}
							},
							{
								text: getLyricsPrompt()
							}
						]
					}
				],
				generationConfig: {
					responseMimeType: 'application/json'
				}
			})
		}
	);

	if (!response.ok) {
		const errorData = await response.json();
		throw new Error(errorData.error?.message || 'API request failed');
	}

	const data = await response.json();
	const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

	if (!textContent) {
		throw new Error('No response from API');
	}

	const parsed = JSON.parse(textContent);

	return {
		lyrics: parsed.lyrics || []
	};
}
