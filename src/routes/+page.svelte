<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { goto } from '$app/navigation';
	import { savedCards } from '$lib/stores';
	import type { ParsedWord, CharacterDetail, SavedCard } from '$lib/types';

	// History item interface
	interface HistoryItem {
		id: string;
		query: string;
		words: ParsedWord[];
		characters: Record<string, CharacterDetail>;
		timestamp: number;
	}

	// Sample data
	const sampleSentence = "我今天去超市买了一些水果";

	const sampleResult: ParsedWord[] = [
		{ word: "我", pinyin: "wǒ", type: "pronoun", meaning: "I, me" },
		{ word: "今天", pinyin: "jīntiān", type: "noun", meaning: "today" },
		{ word: "去", pinyin: "qù", type: "verb", meaning: "to go" },
		{ word: "超市", pinyin: "chāoshì", type: "noun", meaning: "supermarket" },
		{ word: "买", pinyin: "mǎi", type: "verb", meaning: "to buy" },
		{ word: "了", pinyin: "le", type: "particle", meaning: "completed action marker" },
		{ word: "一些", pinyin: "yīxiē", type: "quantifier", meaning: "some, a few" },
		{ word: "水果", pinyin: "shuǐguǒ", type: "noun", meaning: "fruit" }
	];

	// Sample radical composition data for each character
	const characterDetails: Record<string, CharacterDetail> = {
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
				{ radical: "了", name: "liǎo", meaning: "to complete", contribution: "Pictograph of a child with�arms wrapped, indicating completion or ending" }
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

	// Prompt template for Gemini API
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

	let inputSentence = $state(sampleSentence);
	let parsedWords = $state<ParsedWord[]>(sampleResult);
	let isLoading = $state(false);
	let errorMessage = $state('');

	// Dynamic character details from API
	let apiCharacterDetails = $state<Record<string, CharacterDetail>>({});

	// Modal state
	let modalOpen = $state(false);
	let selectedCharacter = $state<CharacterDetail | null>(null);
	let selectedWord = $state<ParsedWord | null>(null);

	// Settings state
	let settingsOpen = $state(false);
	let apiKey = $state('');
	let nativeLanguage = $state('English');

	// History state
	let historyOpen = $state(false);
	let history = $state<HistoryItem[]>([]);

	const languageOptions = [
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

	// Load settings from localStorage on mount
	onMount(() => {
		const savedKey = localStorage.getItem('gemini-api-key');
		if (savedKey) {
			apiKey = savedKey;
		}
		const savedLanguage = localStorage.getItem('native-language');
		if (savedLanguage) {
			nativeLanguage = savedLanguage;
		}
		// Load history
		const savedHistory = localStorage.getItem('query-history');
		if (savedHistory) {
			try {
				history = JSON.parse(savedHistory);
			} catch (e) {
				console.error('Failed to parse history:', e);
			}
		}
	});

	// Save to history
	function saveToHistory(query: string, words: ParsedWord[], characters: Record<string, CharacterDetail>) {
		const newItem: HistoryItem = {
			id: Date.now().toString(),
			query,
			words,
			characters,
			timestamp: Date.now()
		};
		// Remove duplicate if same query exists
		history = [newItem, ...history.filter(h => h.query !== query)].slice(0, 50); // Keep last 50
		localStorage.setItem('query-history', JSON.stringify(history));
	}

	// Load from history
	function loadFromHistory(item: HistoryItem) {
		inputSentence = item.query;
		parsedWords = item.words;
		apiCharacterDetails = item.characters;
		historyOpen = false;
	}

	// Delete history item
	function deleteHistoryItem(id: string, event: MouseEvent) {
		event.stopPropagation();
		history = history.filter(h => h.id !== id);
		localStorage.setItem('query-history', JSON.stringify(history));
	}

	// Clear all history
	function clearHistory() {
		history = [];
		localStorage.removeItem('query-history');
	}

	// Save settings to localStorage
	function saveSettings() {
		localStorage.setItem('gemini-api-key', apiKey);
		localStorage.setItem('native-language', nativeLanguage);
		settingsOpen = false;
	}

	async function handleParse() {
		if (!apiKey) {
			errorMessage = 'Please set your Gemini API key in settings first.';
			settingsOpen = true;
			return;
		}

		isLoading = true;
		errorMessage = '';

		try {
			const response = await fetch(
				`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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
										text: getGeminiPrompt(nativeLanguage) + inputSentence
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
			parsedWords = parsed.words;
			if (parsed.characters) {
				// Normalize radicals to always be an array
				const normalizedCharacters: Record<string, CharacterDetail> = {};
				for (const [char, detail] of Object.entries(parsed.characters)) {
					const charDetail = detail as CharacterDetail;
					normalizedCharacters[char] = {
						...charDetail,
						radicals: Array.isArray(charDetail.radicals)
							? charDetail.radicals
							: charDetail.radicals ? [charDetail.radicals] : []
					};
				}
				apiCharacterDetails = normalizedCharacters;
			}
			// Save to history
			saveToHistory(inputSentence, parsedWords, apiCharacterDetails);
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to parse sentence';
			console.error('Parse error:', err);
		} finally {
			isLoading = false;
		}
	}

	function getTypeLabel(type: string): string {
		const labels: Record<string, string> = {
			noun: 'Noun',
			verb: 'Verb',
			adjective: 'Adjective',
			adverb: 'Adverb',
			pronoun: 'Pronoun',
			particle: 'Particle',
			preposition: 'Preposition',
			conjunction: 'Conjunction',
			quantifier: 'Quantifier',
			phrase: 'Phrase'
		};
		return labels[type] || type;
	}

	function openCharacterModal(char: string, word: ParsedWord) {
		// First check API-returned details, then fall back to static data
		const detail = apiCharacterDetails[char] || characterDetails[char];
		if (detail) {
			selectedCharacter = detail;
			selectedWord = word;
			modalOpen = true;
		}
	}

	function closeModal() {
		modalOpen = false;
		selectedCharacter = null;
		selectedWord = null;
	}

	// Reactive subscription to savedCards store
	let savedCardsValue = $state<SavedCard[]>([]);
	savedCards.subscribe(value => {
		savedCardsValue = value;
	});

	function isWordSaved(word: ParsedWord): boolean {
		return savedCardsValue.some(c => c.word.word === word.word && c.word.pinyin === word.pinyin);
	}

	function toggleSaveWord(word: ParsedWord) {
		savedCards.update(cards => {
			const exists = cards.some(c => c.word.word === word.word && c.word.pinyin === word.pinyin);
			if (exists) {
				return cards.filter(c => !(c.word.word === word.word && c.word.pinyin === word.pinyin));
			} else {
				// Collect character details for this word
				const charDetails: Record<string, CharacterDetail> = {};
				for (const char of word.word) {
					const detail = apiCharacterDetails[char] || characterDetails[char];
					if (detail) {
						charDetails[char] = detail;
					}
				}
				return [...cards, {
					word,
					characterDetails: charDetails,
					savedAt: Date.now()
				}];
			}
		});
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			if (historyOpen) {
				historyOpen = false;
			} else if (settingsOpen) {
				settingsOpen = false;
			} else if (modalOpen) {
				closeModal();
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="left-buttons">
	<button class="history-button" onclick={() => historyOpen = !historyOpen} title="History">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<circle cx="12" cy="12" r="10"></circle>
			<polyline points="12 6 12 12 16 14"></polyline>
		</svg>
	</button>
	<button class="saved-collection-button" onclick={() => goto('/saved')} title="Saved words">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
		</svg>
	</button>
</div>

<div class="settings-wrapper">
	{#if apiKey}
		<span class="api-status-indicator" title="API key configured"></span>
	{/if}
	<button class="settings-button" onclick={() => settingsOpen = true} title="Settings">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
			<circle cx="12" cy="12" r="3"></circle>
		</svg>
	</button>
</div>

<main>
	<header>
		<h1>Chinese Parser</h1>
		<p class="subtitle">Split sentences into meaningful components</p>
	</header>

	<section class="input-section">
		<textarea
			bind:value={inputSentence}
			placeholder="Paste Chinese sentence here..."
			rows="3"
		></textarea>
		<button onclick={handleParse} disabled={isLoading || !inputSentence.trim()}>
			{isLoading ? 'Parsing...' : 'Parse'}
		</button>
		{#if errorMessage}
			<p class="error-message">{errorMessage}</p>
		{/if}
	</section>

	{#if parsedWords.length > 0}
		<section class="result-section">
			<div class="words-grid">
				{#each parsedWords as word}
					<div class="word-card">
						<span class="type-badge">{getTypeLabel(word.type)}</span>
						<div class="word-chinese">
							{#each word.word.split('') as char}
								<button
									class="char-button"
									onclick={() => openCharacterModal(char, word)}
									title="Click to see radical composition"
								>
									{char}
								</button>
							{/each}
						</div>
						<div class="word-pinyin">{word.pinyin}</div>
						<div class="word-meaning">{word.meaning}</div>
						<button
							class="save-button"
							class:saved={isWordSaved(word)}
							title={isWordSaved(word) ? "Remove from saved" : "Save for review"}
							onclick={() => toggleSaveWord(word)}
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill={isWordSaved(word) ? "currentColor" : "none"} stroke="currentColor" stroke-width="2">
								<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
							</svg>
						</button>
					</div>
				{/each}
			</div>
		</section>

		<section class="sentence-flow">
			<h2>Sentence Structure</h2>
			<div class="flow">
				{#each parsedWords as word, i}
					<span class="flow-item">
						<span class="flow-word">{word.word}</span>
						<span class="flow-type">{getTypeLabel(word.type)}</span>
					</span>
					{#if i < parsedWords.length - 1}
						<span class="flow-arrow">+</span>
					{/if}
				{/each}
			</div>
		</section>
	{/if}
</main>

<!-- Modal -->
{#if modalOpen && selectedCharacter && selectedWord}
	<div class="modal-overlay" onclick={closeModal} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && closeModal()}>
		<div class="modal-card" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
			{#if selectedWord}
				<button
					class="modal-save"
					class:saved={isWordSaved(selectedWord)}
					onclick={() => toggleSaveWord(selectedWord)}
					aria-label={isWordSaved(selectedWord) ? "Remove from saved" : "Save word"}
				>
					<svg width="18" height="18" viewBox="0 0 24 24" fill={isWordSaved(selectedWord) ? "currentColor" : "none"} stroke="currentColor" stroke-width="2">
						<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
					</svg>
				</button>
			{/if}
			<button class="modal-close" onclick={closeModal} aria-label="Close modal">&times;</button>

			<div class="modal-header">
				<div class="modal-character">{selectedCharacter.character}</div>
				<div class="modal-pinyin">{selectedCharacter.pinyin}</div>
				<div class="modal-meaning">{selectedCharacter.meaning}</div>
			</div>

			<div class="modal-section">
				<h3>Radical Composition</h3>
				<div class="radicals-list">
					{#each selectedCharacter.radicals as radical}
						<div class="radical-item">
							<div class="radical-char">{radical.radical}</div>
							<div class="radical-info">
								<div class="radical-name">{radical.name} — {radical.meaning}</div>
								<div class="radical-contribution">{radical.contribution}</div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<div class="modal-section">
				<h3>Role in「{selectedWord.word}」</h3>
				<p class="contribution-text">{selectedCharacter.contribution}</p>
			</div>
		</div>
	</div>
{/if}

<!-- History Sidebar -->
{#if historyOpen}
	<div class="sidebar-overlay" onclick={() => historyOpen = false} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && (historyOpen = false)}></div>
	<aside class="history-sidebar">
		<div class="sidebar-header">
			<h2>History</h2>
			<button class="sidebar-close" onclick={() => historyOpen = false} aria-label="Close history">&times;</button>
		</div>
		<div class="sidebar-content">
			{#if history.length === 0}
				<p class="empty-history">No history yet</p>
			{:else}
				<div class="history-list">
					{#each history as item}
						<div class="history-item" role="button" tabindex="0" onclick={() => loadFromHistory(item)} onkeydown={(e) => e.key === 'Enter' && loadFromHistory(item)}>
							<span class="history-query">{item.query}</span>
							<span class="history-meta">
								<span class="history-date">{new Date(item.timestamp).toLocaleDateString()}</span>
								<button class="history-delete" onclick={(e) => deleteHistoryItem(item.id, e)} title="Delete">
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<line x1="18" y1="6" x2="6" y2="18"></line>
										<line x1="6" y1="6" x2="18" y2="18"></line>
									</svg>
								</button>
							</span>
						</div>
					{/each}
				</div>
				<button class="clear-history-button" onclick={clearHistory}>Clear All</button>
			{/if}
		</div>
	</aside>
{/if}

<!-- Settings Modal -->
{#if settingsOpen}
	<div class="modal-overlay" onclick={() => settingsOpen = false} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Enter' && (settingsOpen = false)}>
		<div class="modal-card settings-modal" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
			<button class="modal-close" onclick={() => settingsOpen = false} aria-label="Close settings">&times;</button>

			<div class="modal-header">
				<h2 class="settings-title">Settings</h2>
			</div>

			<div class="modal-section">
				<h3>Gemini API Key</h3>
				<input
					type="password"
					class="api-input"
					bind:value={apiKey}
					placeholder="Enter your API key"
				/>
				<p class="api-hint">Get your API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a></p>
			</div>

			<div class="modal-section">
				<h3>Native Language</h3>
				<select class="language-select" bind:value={nativeLanguage}>
					{#each languageOptions as lang}
						<option value={lang}>{lang}</option>
					{/each}
				</select>
				<p class="api-hint">Explanations will be shown in this language</p>
			</div>

			<div class="modal-section">
				<button class="save-api-button" onclick={saveSettings}>
					Save
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.left-buttons {
		position: fixed;
		top: 24px;
		left: 24px;
		display: flex;
		align-items: center;
		gap: 4px;
		z-index: 100;
	}

	.history-button {
		all: unset;
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.history-button:hover {
		color: #000;
	}

	.saved-collection-button {
		all: unset;
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.saved-collection-button:hover {
		color: #000;
	}

	.settings-wrapper {
		position: fixed;
		top: 24px;
		right: 24px;
		display: flex;
		align-items: center;
		gap: 8px;
		z-index: 100;
	}

	.api-status-indicator {
		width: 10px;
		height: 10px;
		background: #22c55e;
		border-radius: 50%;
		box-shadow: 0 0 6px rgba(34, 197, 94, 0.5);
	}

	.settings-button {
		all: unset;
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.settings-button:hover {
		color: #000;
	}

	main {
		max-width: 800px;
		margin: 0 auto;
		padding: 80px 24px;
	}

	header {
		margin-bottom: 64px;
	}

	h1 {
		font-size: 48px;
		font-weight: 600;
		letter-spacing: -0.02em;
		margin-bottom: 8px;
	}

	h2 {
		font-size: 14px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		margin-bottom: 24px;
		color: #666;
	}

	h3 {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin-bottom: 16px;
		color: #000;
	}

	.subtitle {
		font-size: 18px;
		color: #666;
	}

	.input-section {
		margin-bottom: 64px;
	}

	.error-message {
		margin-top: 16px;
		padding: 12px 16px;
		background: #fef2f2;
		border: 1px solid #ef4444;
		color: #dc2626;
		font-size: 14px;
	}

	textarea {
		width: 100%;
		padding: 20px;
		font-size: 24px;
		font-family: inherit;
		border: 2px solid #000;
		background: #fff;
		resize: none;
		outline: none;
		transition: box-shadow 0.2s;
	}

	textarea:focus {
		box-shadow: 4px 4px 0 #000;
	}

	textarea::placeholder {
		color: #999;
	}

	button {
		margin-top: 16px;
		padding: 16px 48px;
		font-size: 14px;
		font-weight: 500;
		font-family: inherit;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		background: #000;
		color: #fff;
		border: 2px solid #000;
		cursor: pointer;
		transition: all 0.2s;
	}

	button:hover:not(:disabled) {
		background: #fff;
		color: #000;
	}

	button:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.result-section {
		margin-bottom: 64px;
	}

	.words-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 16px;
	}

	.word-card {
		position: relative;
		padding: 24px 16px 32px;
		border: 2px solid #000;
		background: #fff;
	}

	.type-badge {
		position: absolute;
		top: -1px;
		right: -1px;
		padding: 4px 10px;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.05em;
		background: #000;
		color: #fff;
	}

	.word-chinese {
		font-size: 32px;
		font-weight: 500;
		margin-top: 8px;
		margin-bottom: 4px;
		display: flex;
		gap: 2px;
	}

	.char-button {
		all: unset;
		cursor: pointer;
		padding: 4px 6px;
		margin: -4px -2px;
		border-radius: 4px;
		transition: color 0.15s ease, background-color 0.15s ease;
		display: inline-block;
		font-weight: 500;
	}

	button.char-button:hover {
		color: #0066cc;
		background-color: #dbeafe;
	}

	button.char-button:active {
		background-color: #bfdbfe;
	}

	.word-pinyin {
		font-size: 14px;
		color: #666;
		margin-bottom: 8px;
	}

	.word-meaning {
		font-size: 13px;
		color: #333;
		line-height: 1.4;
	}

	.save-button {
		all: unset;
		position: absolute;
		bottom: 12px;
		right: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #ccc;
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.save-button:hover {
		color: #000;
	}

	.save-button:active svg {
		fill: #000;
	}

	.save-button.saved {
		color: #000;
	}

	.sentence-flow {
		padding-top: 48px;
		border-top: 1px solid #eee;
	}

	.flow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}

	.flow-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}

	.flow-word {
		font-size: 20px;
		font-weight: 500;
	}

	.flow-type {
		font-size: 10px;
		font-weight: 500;
		letter-spacing: 0.05em;
		color: #666;
		padding: 2px 6px;
		border: 1px solid #ddd;
	}

	.flow-arrow {
		color: #ccc;
		font-size: 16px;
	}

	/* Modal Styles */
	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		z-index: 1000;
		animation: fadeIn 0.2s ease;
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	.modal-card {
		background: #fff;
		border: 2px solid #000;
		max-width: 480px;
		width: 100%;
		max-height: 80vh;
		overflow-y: auto;
		position: relative;
		animation: slideUp 0.2s ease;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.modal-close {
		all: unset;
		position: absolute;
		top: 16px;
		right: 16px;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24px;
		cursor: pointer;
		color: #666;
		transition: color 0.15s;
	}

	.modal-close:hover {
		color: #000;
	}

	.modal-save {
		all: unset;
		position: absolute;
		top: 16px;
		left: 16px;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		color: #999;
		transition: color 0.15s;
	}

	.modal-save:hover {
		color: #000;
	}

	.modal-save.saved {
		color: #000;
	}

	.modal-header {
		padding: 40px 32px 32px;
		text-align: center;
		border-bottom: 1px solid #eee;
	}

	.modal-character {
		font-size: 72px;
		font-weight: 500;
		line-height: 1;
		margin-bottom: 8px;
	}

	.modal-pinyin {
		font-size: 18px;
		color: #666;
		margin-bottom: 4px;
	}

	.modal-meaning {
		font-size: 14px;
		color: #333;
	}

	.modal-section {
		padding: 24px 32px;
		border-bottom: 1px solid #eee;
	}

	.modal-section:last-child {
		border-bottom: none;
	}

	.radicals-list {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.radical-item {
		display: flex;
		gap: 16px;
		align-items: flex-start;
	}

	.radical-char {
		font-size: 36px;
		font-weight: 500;
		width: 56px;
		height: 56px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 2px solid #000;
		flex-shrink: 0;
	}

	.radical-info {
		flex: 1;
	}

	.radical-name {
		font-size: 14px;
		font-weight: 500;
		margin-bottom: 4px;
	}

	.radical-contribution {
		font-size: 13px;
		color: #555;
		line-height: 1.5;
	}

	.contribution-text {
		font-size: 14px;
		line-height: 1.6;
		color: #333;
	}

	/* Settings Modal */
	.settings-modal {
		max-width: 400px;
	}

	.settings-title {
		font-size: 24px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: #000;
		text-transform: none;
		margin: 0;
	}

	.api-input {
		width: 100%;
		padding: 14px 16px;
		font-size: 14px;
		font-family: inherit;
		border: 2px solid #000;
		background: #fff;
		outline: none;
		transition: box-shadow 0.2s;
	}

	.api-input:focus {
		box-shadow: 3px 3px 0 #000;
	}

	.api-input::placeholder {
		color: #999;
	}

	.language-select {
		width: 100%;
		padding: 14px 16px;
		font-size: 14px;
		font-family: inherit;
		border: 2px solid #000;
		background: #fff;
		outline: none;
		cursor: pointer;
		transition: box-shadow 0.2s;
		appearance: none;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23000' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 16px center;
	}

	.language-select:focus {
		box-shadow: 3px 3px 0 #000;
	}

	.api-hint {
		margin-top: 12px;
		font-size: 12px;
		color: #666;
	}

	.api-hint a {
		color: #000;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.api-hint a:hover {
		text-decoration: none;
	}

	.save-api-button {
		margin-top: 20px;
		width: 100%;
		padding: 14px 24px;
		font-size: 14px;
		font-weight: 500;
		font-family: inherit;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		background: #000;
		color: #fff;
		border: 2px solid #000;
		cursor: pointer;
		transition: all 0.2s;
	}

	.save-api-button:hover {
		background: #fff;
		color: #000;
	}

	/* History Sidebar */
	.sidebar-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.3);
		z-index: 900;
		animation: fadeIn 0.2s ease;
	}

	.history-sidebar {
		position: fixed;
		top: 0;
		left: 0;
		width: 320px;
		height: 100vh;
		background: #fff;
		border-right: 2px solid #000;
		z-index: 1000;
		display: flex;
		flex-direction: column;
		animation: slideIn 0.2s ease;
	}

	@keyframes slideIn {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(0);
		}
	}

	.sidebar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
		border-bottom: 1px solid #eee;
	}

	.sidebar-header h2 {
		font-size: 18px;
		font-weight: 600;
		margin: 0;
		color: #000;
		text-transform: none;
		letter-spacing: normal;
	}

	.sidebar-close {
		all: unset;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24px;
		cursor: pointer;
		color: #666;
		transition: color 0.15s;
	}

	.sidebar-close:hover {
		color: #000;
	}

	.sidebar-content {
		flex: 1;
		overflow-y: auto;
		padding: 16px;
	}

	.empty-history {
		text-align: center;
		color: #999;
		font-size: 14px;
		padding: 40px 20px;
	}

	.history-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.history-item {
		all: unset;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px 16px;
		border: 1px solid #eee;
		cursor: pointer;
		transition: all 0.15s ease;
		text-align: left;
	}

	.history-item:hover {
		border-color: #000;
		background: #fafafa;
	}

	.history-query {
		font-size: 16px;
		font-weight: 500;
		color: #000;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.history-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.history-date {
		font-size: 12px;
		color: #999;
	}

	.history-delete {
		all: unset;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		color: #ccc;
		cursor: pointer;
		transition: color 0.15s;
	}

	.history-delete:hover {
		color: #ef4444;
	}

	.clear-history-button {
		all: unset;
		box-sizing: border-box;
		display: block;
		width: 100%;
		margin-top: 16px;
		padding: 12px;
		text-align: center;
		font-size: 12px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #999;
		border: 1px solid #eee;
		cursor: pointer;
		transition: all 0.15s;
	}

	.clear-history-button:hover {
		color: #ef4444;
		border-color: #ef4444;
	}
</style>
